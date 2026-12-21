"""Downloads the maps you have replays of but no longer installed (Progress page -> Missing maps).

1. Lookup: beatmap MD5 (from the replay) -> beatmap set ID. The official osu! API when a client ID/secret
   is set up, else Hinamizawa's public MD5 index (no key needed). Results are cached in DATA/map_lookup.json.
   A map that was updated after you played it has a new MD5 online - those can't be found by anyone.
2. Download: one set at a time, no video, from the public mirrors (the same ones Map Suggestions uses).
3. osu!stable: the set is unpacked straight into your Songs folder ("<set id> <artist> - <title>"),
   so osu!review finds the maps right away and osu! adds them on its next start or with F5 in song select.
   No osu!stable: the .osz files go into Downloads/osu!review maps - drop them on osu!lazer to import.
"""
import io
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
import zipfile

UA = "osu-review/{ver} (+https://github.com/katsenmann/osu-review)"
LOOKUP = "https://mirror.hinamizawa.ai/api/md5/{md5}/set"
MIRRORS = ["https://catboy.best/d/{sid}n", "https://api.nerinyan.moe/d/{sid}?nv=1",
           "https://osu.direct/api/d/{sid}?noVideo=1", "https://mirror.hinamizawa.ai/api/v1/hinai/d/{sid}n"]
if os.environ.get("OSU_REVIEW_TEST_MIRROR"):          # tests only: a local fake mirror
    _b = os.environ["OSU_REVIEW_TEST_MIRROR"].rstrip("/")
    LOOKUP, MIRRORS = _b + "/md5/{md5}", [_b + "/broken/{sid}", _b + "/d/{sid}"]

MAX_SET = 250 << 20          # bytes: no beatmap set without video is that big
NOT_FOUND_RETRY = 7 * 86400  # a map not found is asked again after a week


def _sid_from(d):
    """Set ID from whatever shape the lookup returned (a beatmap, a set, or a list of them)."""
    if isinstance(d, list):
        for x in d:
            s = _sid_from(x)
            if s:
                return s
        return None
    if not isinstance(d, dict):
        return None
    for k in ("SetID", "beatmapset_id", "set_id", "BeatmapsetID", "ParentSetID"):
        v = d.get(k)
        if isinstance(v, int) and v > 0:
            return v
        if isinstance(v, str) and v.isdigit() and int(v) > 0:
            return int(v)
    if isinstance(d.get("beatmaps"), list) and isinstance(d.get("id"), int) and d["id"] > 0:
        return d["id"]                    # a beatmap set object
    for k in ("beatmap", "beatmapset", "set", "data", "result"):
        if k in d:
            s = _sid_from(d[k])
            if s:
                return s
    return None


def _safe(name, n=90):
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", name or "").strip().rstrip(". ")
    return name[:n].rstrip(". ") or "map"


class MapFetcher:
    def __init__(self, data_dir, log=print, api=None, version="dev"):
        self.cache_file = os.path.join(data_dir, "map_lookup.json")
        self.log = log
        self.api = api
        self.ua = UA.format(ver=version)
        self.lock = threading.Lock()
        self.cancel_flag = threading.Event()
        self.thread = None
        self.st = {"phase": "idle"}
        self.on_done = None
        try:
            self.cache = json.load(open(self.cache_file, encoding="utf-8"))
            if not isinstance(self.cache, dict):
                self.cache = {}
        except Exception:
            self.cache = {}

    # ------------------------------------------------------------------ state
    def busy(self):
        return bool(self.thread and self.thread.is_alive())

    def status(self):
        with self.lock:
            s = dict(self.st)
        if s.get("phase") == "download" and s.get("dl_started") and s.get("sets_done"):
            el = time.time() - s["dl_started"]
            left = s.get("sets", 0) - s["sets_done"]
            s["eta"] = round(el / s["sets_done"] * left) if left > 0 else 0
        if s.get("phase") == "lookup" and s.get("looked") and s.get("started"):
            el = time.time() - s["started"]
            s["eta"] = round(el / s["looked"] * (s.get("maps", 0) - s["looked"]))
        return s

    def _set(self, **kw):
        with self.lock:
            self.st.update(kw)

    def _add(self, k, n=1):
        with self.lock:
            self.st[k] = self.st.get(k, 0) + n

    def cancel(self):
        self.cancel_flag.set()

    def _save_cache(self):
        tmp = self.cache_file + ".tmp"
        try:
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(self.cache, f)
            os.replace(tmp, self.cache_file)
        except OSError:
            pass

    # ------------------------------------------------------------------ http
    def _get(self, url, timeout=30, accept="application/json"):
        req = urllib.request.Request(url, headers={"User-Agent": self.ua, "Accept": accept})
        return urllib.request.urlopen(req, timeout=timeout)

    def _wait(self, secs):
        end = time.time() + secs
        while time.time() < end and not self.cancel_flag.is_set():
            time.sleep(0.2)

    # ------------------------------------------------------------------ lookup
    def _lookup(self, md5):
        """-> set id, 0 (not found anywhere) or None (couldn't ask - try again later)"""
        c = self.cache.get(md5)
        if isinstance(c, int) and c > 0:
            return c
        if isinstance(c, list) and c and c[0] == 0 and time.time() - c[1] < NOT_FOUND_RETRY:
            return 0
        sid, asked = None, False
        if self.api is not None and getattr(self.api, "ready", False):
            try:
                b = self.api.get("/beatmaps/lookup", checksum=md5)
                asked = True
                sid = _sid_from(b) if b else 0
            except Exception as e:
                self.log(f"maps: osu! API lookup failed ({e}) - using the mirror index")
        if not sid:
            for attempt in range(3):
                try:
                    with self._get(LOOKUP.format(md5=md5), timeout=20) as r:
                        sid = _sid_from(json.loads(r.read() or b"null")) or 0
                    asked = True
                    break
                except urllib.error.HTTPError as e:
                    if e.code == 404:
                        sid, asked = 0, True
                        break
                    if e.code in (429, 503):
                        self._wait(min(30, int(e.headers.get("Retry-After") or 5)))
                        continue
                    break
                except Exception:
                    self._wait(2)
        if sid:
            self.cache[md5] = sid
        elif asked:
            self.cache[md5] = [0, round(time.time())]
            return 0
        return sid or None

    # ------------------------------------------------------------------ download
    def _have_set(self, sid, songs_dir, out_dir):
        if songs_dir:
            pre = f"{sid} "
            try:
                return any(n.startswith(pre) or n == str(sid) for n in os.listdir(songs_dir))
            except OSError:
                return False
        return os.path.isfile(os.path.join(out_dir, f"{sid}.osz"))

    def _download(self, sid):
        err = None
        for tpl in MIRRORS:
            if self.cancel_flag.is_set():
                return None, "stopped"
            url = tpl.format(sid=sid)
            host = url.split("/")[2]
            for attempt in range(2):
                try:
                    with self._get(url, timeout=60, accept="application/octet-stream,*/*") as r:
                        ctype = (r.headers.get("Content-Type") or "").lower()
                        if "json" in ctype or "html" in ctype:
                            raise RuntimeError("mirror doesn't have it")
                        buf, got = io.BytesIO(), 0
                        while True:
                            chunk = r.read(1 << 16)
                            if not chunk:
                                break
                            got += len(chunk)
                            if got > MAX_SET:
                                raise RuntimeError("too big")
                            buf.write(chunk)
                            with self.lock:
                                self.st["cur_bytes"] = got
                            if self.cancel_flag.is_set():
                                return None, "stopped"
                    data = buf.getvalue()
                    if len(data) < 1000 or data[:2] != b"PK":
                        raise RuntimeError("not a beatmap file")
                    return data, host
                except urllib.error.HTTPError as e:
                    err = f"{host}: HTTP {e.code}"
                    if e.code in (429, 503) and attempt == 0:
                        self._wait(min(20, int(e.headers.get("Retry-After") or 5)))
                        continue
                    break
                except Exception as e:
                    err = f"{host}: {e}"
                    break
        return None, err or "no mirror had it"

    def _unpack(self, sid, data, songs_dir):
        """Unpacks an .osz into Songs/<sid> <artist> - <title>; only files that stay inside that folder."""
        z = zipfile.ZipFile(io.BytesIO(data))
        names = [i for i in z.infolist() if not i.is_dir()]
        if sum(i.file_size for i in names) > 2 * MAX_SET:
            raise RuntimeError("set too big when unpacked")
        artist = title = ""
        for i in names:
            if i.filename.lower().endswith(".osu"):
                txt = z.read(i).decode("utf-8", "replace")
                m = re.search(r"^Artist:(.*)$", txt, re.M)
                t = re.search(r"^Title:(.*)$", txt, re.M)
                artist, title = (m.group(1).strip() if m else ""), (t.group(1).strip() if t else "")
                break
        else:
            raise RuntimeError("no .osu file in the set")
        final = os.path.join(songs_dir, f"{sid} {_safe(artist, 40)} - {_safe(title, 60)}")
        tmp = os.path.join(songs_dir, f".osu-review-{sid}.part")
        base = os.path.realpath(tmp)
        os.makedirs(tmp, exist_ok=True)
        try:
            for i in names:
                rel = i.filename.replace("\\", "/").lstrip("/")
                dst = os.path.realpath(os.path.join(base, *[p for p in rel.split("/") if p not in ("", ".")]))
                if os.path.commonpath([base, dst]) != base or dst == base:
                    continue                      # ../ or absolute paths: never written
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                with z.open(i) as src, open(dst, "wb") as out:
                    out.write(src.read())
            if os.path.exists(final):
                final = final + f" ({sid})"
            os.replace(tmp, final)
        except Exception:
            import shutil
            shutil.rmtree(tmp, ignore_errors=True)
            raise
        return final

    # ------------------------------------------------------------------ run
    def start(self, md5s, songs_dir="", out_dir=""):
        if self.busy() or not md5s:
            return False
        self.cancel_flag.clear()
        self.st = {"phase": "lookup", "maps": len(md5s), "looked": 0, "found": 0, "notfound": 0, "lookup_failed": 0,
                   "sets": 0, "sets_done": 0, "downloaded": 0, "skipped": 0, "failed": 0, "bytes": 0,
                   "target": "songs" if songs_dir else "folder", "folder": songs_dir or out_dir,
                   "started": time.time(), "failures": []}
        self.thread = threading.Thread(target=self._run, args=(list(md5s), songs_dir, out_dir), daemon=True, name="map-fetch")
        self.thread.start()
        return True

    def _run(self, md5s, songs_dir, out_dir):
        sets = []
        try:
            for md5 in md5s:
                if self.cancel_flag.is_set():
                    break
                cached = isinstance(self.cache.get(md5), int)
                sid = self._lookup(md5)
                self._add("looked")
                if sid:
                    self._add("found")
                    if sid not in sets:
                        sets.append(sid)
                elif sid == 0:
                    self._add("notfound")
                else:
                    self._add("lookup_failed")
                if self.st["looked"] % 25 == 0:
                    self._save_cache()
                if not cached:
                    time.sleep(0.15)               # be gentle with the lookup service
            self._save_cache()
            if not songs_dir:
                os.makedirs(out_dir, exist_ok=True)
            self._set(phase="download", sets=len(sets), dl_started=time.time())
            for sid in sets:
                if self.cancel_flag.is_set():
                    break
                self._set(current=sid, cur_bytes=0)
                if self._have_set(sid, songs_dir, out_dir):
                    self._add("skipped")
                else:
                    data, info = self._download(sid)
                    if data:
                        try:
                            if songs_dir:
                                self._unpack(sid, data, songs_dir)
                            else:
                                with open(os.path.join(out_dir, f"{sid}.osz"), "wb") as f:
                                    f.write(data)
                            self._add("downloaded")
                            self._add("bytes", len(data))
                        except Exception as e:
                            self._add("failed")
                            info = str(e)
                            data = None
                    elif info != "stopped":
                        self._add("failed")
                    if not data and info != "stopped":
                        with self.lock:
                            self.st["failures"] = (self.st["failures"] + [[sid, str(info)[:120]]])[-50:]
                        self.log(f"maps: set {sid} failed - {info}")
                    time.sleep(0.3)
                self._add("sets_done")
        except Exception as e:
            self.log(f"maps: {type(e).__name__}: {e}")
            self._set(error=str(e))
        finally:
            self._save_cache()
            phase = "cancelled" if self.cancel_flag.is_set() else ("error" if self.st.get("error") else "done")
            self._set(phase=phase, current=None, secs=round(time.time() - self.st["started"]))
            s = self.st
            self.log(f"maps: {s['downloaded']} sets downloaded ({s['bytes'] >> 20} MB), {s['skipped']} already there, "
                     f"{s['failed']} failed, {s['notfound']} maps not found online")
            if self.on_done and s["downloaded"] + s["skipped"] > 0:
                try:
                    self.on_done()
                except Exception as e:
                    self.log(f"maps: after download: {e}")
