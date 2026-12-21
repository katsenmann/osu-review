"""Replay history: every play you ever made, as one small row - for your progress over months and years.

The score list keeps the full analysis (~1 MB per play) of the last `keep_plays` plays only.
The history keeps ~1 KB per play and never prunes: when it was played, the map, mods, the numbers
from the replay header and the numbers of our analysis (UR, hit offset, miss reasons, aim).

It is filled by
  - every new play (process_replay adds its row),
  - a bulk import of old replay folders: osu!stable's Data/r and Replays, osu!lazer's file store,
    or any folder with .osr files. A scan reads only the first few KB of each file (who played,
    which mode, when), you pick which player names are you, then the import analyses each replay
    in the background.

Stored in DATA/history.json: {"v": 1, "players": [names that are you], "rows": {play key: row}}.
"""
import datetime
import json
import os
import threading
import time
import traceback

from .osr import parse_osr, looks_like_osr, _w_string
import struct

HISTORY_VERSION = 1
SCAN_HEAD = 4096          # bytes read per replay while scanning (the header is far smaller)
SAVE_EVERY = 25           # rows between saves while importing


def _played_at(rep, fallback=None):
    ts = rep.get("timestamp")
    if ts:
        try:
            v = datetime.datetime.fromisoformat(ts).timestamp()
            if v > 1.2e9:                      # osu! was not around before 2007
                return round(v)
        except (TypeError, ValueError):
            pass
    return round(fallback) if fallback else None


def make_row(key, rep, src, beatmap=None, analysis=None, passed=None, played=None):
    """The small history row of one play. beatmap/analysis are None when the map wasn't found."""
    row = {
        "k": key, "src": src, "t": played or _played_at(rep),
        "player": rep.get("player") or "", "md5": rep.get("beatmap_md5"),
        "mods": list(rep.get("mods_str") or []), "lz": bool(rep.get("is_lazer")),
        "acc": rep.get("accuracy"), "n300": rep.get("n300"), "n100": rep.get("n100"),
        "n50": rep.get("n50"), "miss": rep.get("nmiss"), "combo": rep.get("max_combo"),
        "score": rep.get("score"), "passed": passed,
    }
    if beatmap:
        row.update({"title": beatmap.get("title"), "artist": beatmap.get("artist"), "version": beatmap.get("version"),
                    "cs": beatmap.get("cs"), "od": beatmap.get("od"), "ar": beatmap.get("ar"),
                    "n": beatmap.get("total"), "len": beatmap.get("length")})
    a = analysis or {}
    if a:
        st, aim, cnt = a.get("stats") or {}, a.get("aim") or {}, a.get("counts_sim") or {}
        r = a.get("radius") or 0
        row.update({
            "ur": st.get("ur"), "urr": st.get("ur_real"), "mean": st.get("mean"), "early": st.get("early_pct"),
            "sb": cnt.get("sb"), "rs": a.get("reasons") or {}, "rate": a.get("rate"),
            # aim spread in circle radii, so small and big circles compare
            "spread": round(aim["spread"] / r, 3) if aim.get("spread") is not None and r else None,
            "over": aim.get("over_pct"), "rot": aim.get("rot_deg"),
            "exact": bool(a.get("exact")), "relax": bool(a.get("relax")),
        })
    if row.get("len"):
        rate = a.get("rate") or (1.5 if "DT" in row["mods"] or "NC" in row["mods"] else 0.75 if "HT" in row["mods"] else 1.0)
        row["len"] = round(row["len"] / rate / 1000)        # seconds of real play time, DT/HT included
    row["full"] = bool(a)
    return row


class History:
    def __init__(self, data_dir, log=print):
        self.file = os.path.join(data_dir, "history.json")
        self.log = log
        self.lock = threading.RLock()
        self.dirty = 0
        self.rows, self.players = {}, []
        try:
            d = json.load(open(self.file, encoding="utf-8"))
            if isinstance(d, dict) and isinstance(d.get("rows"), dict):
                self.rows = d["rows"]
                self.players = [str(p) for p in d.get("players") or []]
        except FileNotFoundError:
            pass
        except Exception as e:
            log(f"history: could not read {self.file}: {e}")
            try:                                # keep the broken file instead of overwriting it
                os.replace(self.file, self.file + ".broken")
            except OSError:
                pass

    def save(self):
        with self.lock:
            data = json.dumps({"v": HISTORY_VERSION, "players": self.players, "rows": self.rows})
            self.dirty = 0
        tmp = self.file + ".tmp"
        try:
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(data)
            os.replace(tmp, self.file)
        except OSError as e:
            self.log(f"history: save failed: {e}")

    def add(self, row, save=True):
        with self.lock:
            old = self.rows.get(row["k"])
            if old:
                # a richer row wins; keep pp/stars that were calculated before
                if old.get("full") and not row.get("full"):
                    return
                for k in ("pp", "stars", "pp_v", "path"):
                    if k in old and k not in row:
                        row[k] = old[k]
            self.rows[row["k"]] = row
            self.dirty += 1
        if save:
            self.save()

    def set_pp(self, key, pp, stars, version=None):
        with self.lock:
            r = self.rows.get(key)
            if not r:
                return
            r["pp"] = round(pp, 2) if isinstance(pp, (int, float)) else None
            r["stars"] = round(stars, 2) if isinstance(stars, (int, float)) else None
            if version:
                r["pp_v"] = version
            self.dirty += 1

    def set_paths(self, paths):
        """remember where the original replay file is (for opening an old play later)"""
        n = 0
        with self.lock:
            for k, p in paths.items():
                r = self.rows.get(k)
                if r is not None and r.get("path") != p:
                    r["path"] = p
                    n += 1
            self.dirty += n
        if n:
            self.save()

    def has(self, key, full=True):
        r = self.rows.get(key)
        return bool(r) and (r.get("full") or not full)

    def set_players(self, names):
        with self.lock:
            self.players = sorted({str(n).strip() for n in names if str(n).strip()}, key=str.lower)
        self.save()

    def clear(self, src=None):
        with self.lock:
            if src:
                self.rows = {k: r for k, r in self.rows.items() if r.get("src") != src}
            else:
                self.rows = {}
        self.save()

    def public(self):
        with self.lock:
            return {"players": list(self.players), "rows": list(self.rows.values())}


def _is_candidate(name):
    n = name.lower()
    if n.endswith(".osr"):
        return True
    # osu!lazer's file store: files are named by their SHA-256, no extension
    return len(n) == 64 and "." not in n and all(c in "0123456789abcdef" for c in n)


class Importer:
    """Bulk import of old replays: scan folders, pick your names, analyse everything in the background.

    analyse_one(path, data, rep) -> (row, extra) does the real work (it lives in app.py, where the
    beatmap index is); extra may hold what the optional pp pass needs. pp_one(row, extra) -> (pp, stars, version)."""

    def __init__(self, hist, analyse_one, log=print, pp_one=None, pp_ready=None):
        self.hist = hist
        self.analyse_one = analyse_one
        self.pp_one = pp_one
        self.pp_ready = pp_ready or (lambda: False)
        self.log = log
        self.lock = threading.Lock()
        self.cands = {}                 # key -> {"path", "player", "mode", "t"}
        self.cancel_flag = threading.Event()
        self.thread = None
        self.st = {"phase": "idle"}

    # ------------------------------------------------------------------ state
    def status(self):
        with self.lock:
            s = dict(self.st)
        s["pp_ready"] = bool(self.pp_ready())
        if s.get("phase") == "importing" and s.get("done") and s.get("started"):
            el = time.time() - s["started"]
            left = s.get("total", 0) - s["done"]
            s["eta"] = round(el / s["done"] * left) if left > 0 else 0
            s["elapsed"] = round(el)
        return s

    def busy(self):
        return bool(self.thread and self.thread.is_alive())

    def _set(self, **kw):
        with self.lock:
            self.st.update(kw)

    def cancel(self):
        self.cancel_flag.set()

    # ------------------------------------------------------------------ scan
    def scan(self, folders):
        if self.busy():
            return False
        folders = [f for f in dict.fromkeys(os.path.normpath(f) for f in folders if f) if os.path.isdir(f)]
        self.cancel_flag.clear()
        self.st = {"phase": "scanning", "folders": folders, "files": 0, "found": 0, "started": time.time()}
        self.thread = threading.Thread(target=self._scan, args=(folders,), daemon=True, name="history-scan")
        self.thread.start()
        return True

    def _scan(self, folders):
        cands, files, modes = {}, 0, {}
        try:
            for base in folders:
                for root, dirs, names in os.walk(base):
                    if self.cancel_flag.is_set():
                        break
                    dirs[:] = [d for d in dirs if not d.startswith(".")]
                    for fn in names:
                        if not _is_candidate(fn):
                            continue
                        p = os.path.join(root, fn)
                        files += 1
                        if files % 500 == 0:
                            self._set(files=files, found=len(cands))
                        try:
                            with open(p, "rb") as f:
                                head = f.read(48)               # lazer's store is mostly audio / images
                                if not looks_like_osr(head):
                                    continue
                                head += f.read(SCAN_HEAD - 48)
                            rep = parse_osr(head, with_frames=False)
                            mtime = os.path.getmtime(p)
                        except Exception:
                            continue
                        key = _key(rep)
                        modes[rep["mode"]] = modes.get(rep["mode"], 0) + 1
                        if key in cands:
                            continue                 # same replay in two places (e.g. Data/r and an export)
                        cands[key] = {"path": p, "player": (rep.get("player") or "").strip(),
                                      "mode": rep["mode"], "t": _played_at(rep, mtime)}
            players = {}
            for k, c in cands.items():
                if c["mode"] != 0:
                    continue
                name = c["player"] or "(no name)"
                e = players.setdefault(name, {"name": name, "n": 0, "new": 0, "first": None, "last": None})
                e["n"] += 1
                if not self.hist.has(k):
                    e["new"] += 1
                if c["t"]:
                    e["first"] = min(e["first"] or c["t"], c["t"])
                    e["last"] = max(e["last"] or c["t"], c["t"])
            self.cands = cands
            self.hist.set_paths({k: c["path"] for k, c in cands.items() if k in self.hist.rows})
            self._set(phase="cancelled" if self.cancel_flag.is_set() else "scanned", files=files, found=len(cands),
                      other_modes=sum(v for m, v in modes.items() if m != 0),
                      players=sorted(players.values(), key=lambda e: -e["n"]), secs=round(time.time() - self.st["started"], 1))
        except Exception as e:
            self.log("history scan:", traceback.format_exc())
            self._set(phase="error", error=str(e))

    # ------------------------------------------------------------------ import
    def start(self, players, pp=True, redo=False):
        if self.busy() or not self.cands:
            return False
        want = {p.lower() for p in players}
        no_name = "(no name)" in players
        todo = [(k, c) for k, c in self.cands.items() if c["mode"] == 0
                and ((c["player"].lower() in want) or (no_name and not c["player"]))
                and (redo or not self.hist.has(k))]
        todo.sort(key=lambda kc: kc[1]["t"] or 0)
        names = set(self.hist.players) | {p for p in players if p != "(no name)"}
        self.hist.set_players(names)
        self.cancel_flag.clear()
        self.st = {"phase": "importing", "total": len(todo), "done": 0, "full": 0, "header_only": 0, "errors": 0,
                   "pp": 0, "with_pp": bool(pp and self.pp_one and self.pp_ready()), "started": time.time(), "current": None}
        self.thread = threading.Thread(target=self._run, args=(todo, self.st["with_pp"]), daemon=True, name="history-import")
        self.thread.start()
        return True

    def start_rows(self, rows, pp=True):
        """Analyse history rows again from their replay files (e.g. after their maps were downloaded)."""
        if self.busy():
            return False
        todo = [(r["k"], {"path": r["path"], "player": r.get("player") or "", "mode": 0, "t": r.get("t")})
                for r in rows if r.get("path") and os.path.isfile(r["path"])]
        if not todo:
            return False
        todo.sort(key=lambda kc: kc[1]["t"] or 0)
        self.cancel_flag.clear()
        self.st = {"phase": "importing", "total": len(todo), "done": 0, "full": 0, "header_only": 0, "errors": 0, "pp": 0,
                   "with_pp": bool(pp and self.pp_one and self.pp_ready()), "started": time.time(), "current": None, "reason": "maps"}
        self.thread = threading.Thread(target=self._run, args=(todo, self.st["with_pp"]), daemon=True, name="history-reanalyse")
        self.thread.start()
        return True

    def _run(self, todo, with_pp):
        done = 0
        try:
            for key, c in todo:
                if self.cancel_flag.is_set():
                    break
                try:
                    with open(c["path"], "rb") as f:
                        data = f.read()
                    rep = parse_osr(data)
                    self._set(current={"player": rep.get("player"), "t": c["t"]})
                    row, extra = self.analyse_one(key, rep, c)
                    if row:
                        row["path"] = c["path"]
                        if with_pp and row.get("full") and row.get("passed") and not row.get("relax"):
                            try:
                                pp, stars, ver = self.pp_one(row, extra)
                                row["pp"] = round(pp, 2) if pp is not None else None
                                row["stars"] = round(stars, 2) if stars is not None else None
                                row["pp_v"] = ver
                                with self.lock:
                                    self.st["pp"] += 1
                            except Exception as e:
                                self.log(f"history pp {key}: {e}")
                        self.hist.add(row, save=False)
                        with self.lock:
                            self.st["full" if row.get("full") else "header_only"] += 1
                except Exception as e:
                    self.log(f"history import {c['path']}: {type(e).__name__}: {e}")
                    with self.lock:
                        self.st["errors"] += 1
                done += 1
                with self.lock:
                    self.st["done"] = done
                if self.hist.dirty >= SAVE_EVERY:
                    self.hist.save()
                time.sleep(0)                   # let the web server threads breathe
        finally:
            self.hist.save()
            self._set(phase="cancelled" if self.cancel_flag.is_set() else "done", current=None,
                      secs=round(time.time() - self.st["started"], 1))
            self.log(f"history import: {done} replays ({self.st.get('full')} analysed, "
                     f"{self.st.get('header_only')} without map, {self.st.get('errors')} errors)")


def _key(rep):
    # same key as the score list (app.play_key), so a play is never counted twice
    import hashlib
    raw = f'{rep["beatmap_md5"]}|{rep["player"]}|{rep["timestamp"]}|{rep["score"]}|{rep["n300"]}|{rep["nmiss"]}'
    return hashlib.sha1(raw.encode()).hexdigest()[:16]


def missing_maps(rows, have):
    """Maps you have replays of but no longer installed. have(md5) -> True when the map is there now.
    [{md5, plays, last, player}] - most played first."""
    out = {}
    for r in rows:
        md5 = r.get("md5")
        if r.get("full") or not md5:
            continue
        e = out.setdefault(md5, {"md5": md5, "plays": 0, "last": 0})
        e["plays"] += 1
        e["last"] = max(e["last"], r.get("t") or 0)
    lst = [e for e in out.values() if not have(e["md5"])]
    lst.sort(key=lambda e: (-e["plays"], -e["last"]))
    return lst


def write_collection_db(path, collections):
    """osu!stable's collection.db: {name: [beatmap md5, ...]} - what osu!Collector's upload reads."""
    parts = [struct.pack("<ii", 20240101, len(collections))]
    for name, md5s in collections.items():
        parts.append(_w_string(name))
        parts.append(struct.pack("<i", len(md5s)))
        parts.extend(_w_string(m) for m in md5s)
    tmp = path + ".tmp"
    with open(tmp, "wb") as f:
        f.write(b"".join(parts))
    os.replace(tmp, path)


def downloads_dir():
    if os.name == "nt":
        try:                                   # the real Downloads folder, even when it was moved
            import ctypes
            from ctypes import wintypes
            guid = ctypes.c_byte * 16
            g = guid(*bytes.fromhex("90e24d373f126545916439c4925e467b"))   # FOLDERID_Downloads
            p = ctypes.c_wchar_p()
            if ctypes.windll.shell32.SHGetKnownFolderPath(ctypes.byref(g), 0, None, ctypes.byref(p)) == 0:
                out = p.value
                ctypes.windll.ole32.CoTaskMemFree(p)
                if out and os.path.isdir(out):
                    return out
        except Exception:
            pass
    d = os.path.join(os.path.expanduser("~"), "Downloads")
    return d if os.path.isdir(d) else os.path.expanduser("~")


def suggested_folders(stable_path, lazer_path):
    """Where replays usually are. [label, path, exists]"""
    out = []
    if stable_path:
        out.append(["osu!stable – local replays (Data/r)", os.path.join(stable_path, "Data", "r")])
        out.append(["osu!stable – exported replays (Replays)", os.path.join(stable_path, "Replays")])
    if lazer_path:
        out.append(["osu!lazer – file store", os.path.join(lazer_path, "files")])
        out.append(["osu!lazer – exported replays", os.path.join(lazer_path, "exports")])
    return [[label, p, os.path.isdir(p)] for label, p in out]


def pick_folder():
    """Windows folder picker (the app has no toolkit of its own). Returns a path or ''."""
    if os.name != "nt":
        return ""
    import subprocess
    ps = ("Add-Type -AssemblyName System.Windows.Forms;"
          "$d=New-Object System.Windows.Forms.FolderBrowserDialog;"
          "$d.Description='Pick a folder with osu! replays';$d.ShowNewFolderButton=$false;"
          "$f=New-Object System.Windows.Forms.Form;$f.TopMost=$true;"
          "if($d.ShowDialog($f) -eq 'OK'){[Console]::OutputEncoding=[Text.Encoding]::UTF8;Write-Output $d.SelectedPath}")
    try:
        pr = subprocess.run(["powershell", "-NoProfile", "-STA", "-Command", ps], capture_output=True, text=True,
                            encoding="utf-8", timeout=600, creationflags=0x08000000)
        return (pr.stdout or "").strip().splitlines()[-1] if (pr.stdout or "").strip() else ""
    except Exception:
        return ""
