"""Map suggestions (like Tillerino's !r, but from your own data): ranked maps from your own osu! library that fit
the skill range your plays show for a mod combination. No API key, nothing leaves the PC.

Exact pp for the shortlist is worked out in the client (rosu-pp) - this module picks the candidates."""
import os
import threading
import time

from core.osudb import read_osudb_full

# mod groups that change star rating (HD / NF / SD / PF don't)
GROUPS = {"NM": 0, "HD": 0, "DT": 64, "HDDT": 64, "HR": 16, "HDHR": 16, "DTHR": 80, "EZ": 2, "HT": 256}
DT_FACTOR = 1.38          # rough NM -> DT star estimate when osu! hasn't rated a map with DT yet
HR_FACTOR = 1.08


def mod_set(mods):
    s = {m.upper() for m in (mods or []) if m}
    if "NC" in s:
        s.add("DT")
    return s


def group_of(mods):
    s = mod_set(mods)
    dt, hr = "DT" in s, "HR" in s
    return 80 if dt and hr else 64 if dt else 16 if hr else 256 if "HT" in s else 2 if "EZ" in s else 0


def wanted(mods_key, play_mods):
    """does a play count for this mod choice (NM = no star-changing mods, HD = with hidden, ...)"""
    s = mod_set(play_mods)
    if GROUPS[mods_key] != group_of(play_mods):
        return False
    if mods_key.startswith("HD") or mods_key == "HD":
        return "HD" in s
    return True


class Library:
    """Your osu! stable library (osu!.db), read once in the background and again when it changes."""

    def __init__(self, stable_dir, log=print):
        self.stable_dir = stable_dir          # -> folder with osu!.db
        self.log = log
        self.maps = []
        self.mtime = None
        self.state = "idle"
        self.lock = threading.Lock()

    def path(self):
        d = self.stable_dir() or ""
        p = os.path.join(d, "osu!.db")
        return p if os.path.isfile(p) else None

    def ensure(self):
        p = self.path()
        if not p:
            self.state = "missing"
            return False
        try:
            mt = os.path.getmtime(p)
        except OSError:
            return False
        if mt == self.mtime or self.state == "loading":
            return bool(self.maps)
        self.state = "loading"
        threading.Thread(target=self._load, args=(p, mt), daemon=True).start()
        return bool(self.maps)

    def _load(self, p, mt):
        t0 = time.time()
        maps = read_osudb_full(p)
        with self.lock:
            self.maps, self.mtime, self.state = maps, mt, "ready"
        self.log(f"suggestions: read {len(maps)} osu!standard maps from osu!.db in {time.time() - t0:.1f}s")


def _pct(v, q):
    v = sorted(v)
    if not v:
        return None
    i = min(len(v) - 1, max(0, int(round(q * (len(v) - 1)))))
    return v[i]


def skill(plays, mods_key):
    """Your range for one mod choice from your plays (passed, decent accuracy)."""
    own = [p for p in plays if p.get("stars") and p.get("passed") is not False]
    pick = [p for p in own if wanted(mods_key, p.get("mods"))]
    src = "plays"
    if len(pick) < 5:                          # too few plays with these mods: derive from all plays
        pick = list(own)                       # star rating already includes the mods: same skill, any mod
        src = "estimated"
    good = [p for p in pick if (p.get("acc") or 0) >= 90]
    stars = [p["stars"] for p in good] or [p["stars"] for p in pick]
    if not stars:
        return None
    best = max(pick, key=lambda p: p.get("pp") or 0)
    hi = _pct(stars, .9)
    lo = _pct(stars, .25)
    near = [p["acc"] for p in good if abs(p["stars"] - hi) <= .6 and p.get("acc")]
    acc = sorted(near)[len(near) // 2] if near else _pct([p["acc"] for p in pick if p.get("acc")], .5)
    return {"lo": round(lo, 2), "hi": round(hi, 2), "best_star": round(best["stars"], 2), "best_pp": best.get("pp"),
            "acc": round(acc or 95, 2), "n": len(pick), "src": src,
            "min": round(min(stars), 2), "max": round(max(stars), 2)}


def window(sk, goal):
    hi, lo = sk["hi"], sk["lo"]
    return {"farm": (hi - .45, hi + .15), "improve": (hi + .05, hi + .65), "chill": (max(1, lo - .8), lo + .1)}[goal]


def top_plays(plays):
    """best pp per map from your plays in osu!review (osu! itself would know more - this is what we can see)"""
    best = {}
    for p in plays:
        if p.get("pp") and p.get("md5") and p.get("passed") is not False:
            if p["pp"] > best.get(p["md5"], 0):
                best[p["md5"]] = p["pp"]
    return sorted(best.values(), reverse=True)[:100]


def candidates(lib_maps, plays, mods_key, goal, length, limit=80, win=None):
    sk = skill(plays, mods_key)
    if not sk:
        return {"skill": None, "maps": [], "reason": "no plays yet"}
    g = GROUPS[mods_key]
    hi, lo = sk["hi"], sk["lo"]
    target = {"farm": hi - .1, "improve": hi + .3, "chill": lo - .3}[goal]
    if win:
        target = min(max(target, win[0]), win[1])
    win = win or window(sk, goal)
    played = {}
    for p in plays:
        if p.get("md5") and wanted(mods_key, p.get("mods")) and p.get("acc"):
            q = played.get(p["md5"])
            if not q or p["acc"] > q["acc"]:
                played[p["md5"]] = {"acc": p["acc"], "when": p.get("added"), "pp": p.get("pp")}
    any_played = {p.get("md5") for p in plays}
    rate = 1.5 if g in (64, 80) else .75 if g == 256 else 1.0
    out = []
    for m in lib_maps:
        if m["status"] not in ("ranked", "approved"):
            continue
        st = m["stars"].get(g)
        approx = False
        if st is None:
            nm = m["stars"].get(0)
            if nm is None:
                continue
            st = nm * (DT_FACTOR if g in (64, 80) else HR_FACTOR if g == 16 else 1.0) if g else nm
            approx = g != 0
        if not (win[0] <= st <= win[1]):
            continue
        secs = m["drain"] / rate
        if length == "short" and secs > 120 or length == "mid" and not (120 <= secs <= 240) or length == "long" and secs < 240:
            continue
        pl = played.get(m["md5"])
        if pl and goal != "chill" and pl["acc"] >= sk["acc"] - .5:
            continue                           # already played well enough with these mods
        score = abs(st - target) + (.15 if approx else 0) - (.1 if m["md5"] not in any_played else 0)
        out.append((score, m, st, approx, pl))
    out.sort(key=lambda x: x[0])
    res = []
    for score, m, st, approx, pl in out[:limit]:
        res.append({"md5": m["md5"], "artist": m["artist"], "title": m["title"], "version": m["version"], "creator": m["creator"],
                    "status": m["status"], "stars": round(st, 2), "approx": approx, "bpm": round(m["bpm"] * rate),
                    "len": round(m["drain"] / rate), "ar": m["ar"], "od": m["od"], "cs": m["cs"],
                    "bid": m["bid"], "sid": m["sid"], "played": pl, "new": m["md5"] not in any_played})
    return {"skill": sk, "maps": res, "window": [round(win[0], 2), round(win[1], 2)], "pool": len(out)}


# ---------------------------------------------------------------- maps you don't have yet (osu-pps.com data)
import csv
import io
import json
import urllib.request

PPS_URL = "https://data.osu-pps.com/maps/osu/"     # osu-pps by grumd (MIT) - daily farm map list from the osu! API
UA = {"User-Agent": "osu-review (map suggestions)"}


def _get(url, timeout=60):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return r.read()


def _num(v, d=0.0):
    try:
        return float(v)
    except (TypeError, ValueError):
        return d


class PpsData:
    """osu-pps.com's list of ranked farm maps (diffs + mapsets), cached on disk, refreshed once a day."""

    def __init__(self, data_dir, log=print):
        self.dir = os.path.join(data_dir, "osu-pps")
        self.log = log
        self.rows = []
        self.state = "idle"
        self.error = None
        self.loaded_at = 0
        self.lock = threading.Lock()

    def ensure(self):
        if self.state == "loading":
            return bool(self.rows)
        fresh = os.path.isfile(os.path.join(self.dir, "diffs.csv")) and time.time() - os.path.getmtime(os.path.join(self.dir, "diffs.csv")) < 86400
        if self.rows and (fresh or time.time() - self.loaded_at < 3600):
            return True
        self.state = "loading"
        threading.Thread(target=self._load, args=(not fresh,), daemon=True).start()
        return bool(self.rows)

    def _load(self, download):
        try:
            os.makedirs(self.dir, exist_ok=True)
            if download:
                try:
                    for name in ("mapsets.csv", "diffs.csv"):
                        raw = _get(PPS_URL + name, timeout=120)
                        tmp = os.path.join(self.dir, name + ".tmp")
                        with open(tmp, "wb") as f:
                            f.write(raw)
                        os.replace(tmp, os.path.join(self.dir, name))
                    self.log("suggestions: farm map list from osu-pps.com updated")
                except Exception as e:
                    if not os.path.isfile(os.path.join(self.dir, "diffs.csv")):
                        raise
                    self.log(f"suggestions: osu-pps.com not reachable ({e}) - using the saved list")
            sets = {}
            with open(os.path.join(self.dir, "mapsets.csv"), encoding="utf-8", errors="replace") as f:
                for r in csv.DictReader(f):
                    sid = int(_num(r.get("s") or r.get("mapsetId")))
                    sets[sid] = (r.get("art") or r.get("artist") or "", r.get("t") or r.get("title") or "", _num(r.get("bpm")))
            rows = []
            with open(os.path.join(self.dir, "diffs.csv"), encoding="utf-8", errors="replace") as f:
                for r in csv.DictReader(f):
                    g = lambda a, b: r.get(a) if r.get(a) not in (None, "") else r.get(b)
                    sid = int(_num(g("s", "mapsetId")))
                    art, tit, bpm = sets.get(sid, ("", "", 0))
                    x, adj, h = _num(g("x", "farmValue")), _num(g("adj", "adjusted"), 1), _num(g("h", "hoursSinceRanked"), 1)
                    rows.append({"bid": int(_num(g("b", "beatmapId"))), "sid": sid, "m": int(_num(g("m", "mods"))),
                                 "version": g("v", "version") or "", "artist": art, "title": tit, "bpm": bpm,
                                 "len": _num(g("l", "length")), "stars": _num(g("d", "difficulty")),
                                 "pending": str(g("dp", "difficultyPending") or "") in ("1", "true", "True"),
                                 "pp99": _num(g("pp99", "pp")), "ar": _num(r.get("ar")), "od": _num(r.get("accuracy")),
                                 "cs": _num(r.get("cs")), "passes": int(_num(g("p", "passCount"))),
                                 "ow": 1000 * x / max(adj, 1) ** .65 / max(h, 1) ** .35})
            with self.lock:
                self.rows, self.state, self.error, self.loaded_at = rows, "ready", None, time.time()
        except Exception as e:
            self.state, self.error = "error", f"{type(e).__name__}: {e}"
            self.log(f"suggestions: farm map list failed: {self.error}")


def new_candidates(pps_rows, lib_maps, skill_, window, mods_key, goal, length, limit=60):
    """maps from the osu-pps list you don't have in your library yet"""
    have = {m["bid"] for m in lib_maps if m.get("bid")}
    want_hd = mods_key.startswith("HD") or mods_key == "HD"
    g = GROUPS[mods_key]
    rate = 1.5 if g in (64, 80) else 1.0
    target = {"farm": skill_["hi"] - .1, "improve": skill_["hi"] + .3, "chill": skill_["lo"] - .3}[goal]
    best = {}
    for r in pps_rows:
        if r["bid"] in have or not r["bid"]:
            continue
        m = r["m"]
        if group_of([n for b, n in ((64, "DT"), (512, "NC"), (16, "HR"), (256, "HT"), (2, "EZ")) if m & b]) != g:
            continue
        if bool(m & 8) != want_hd:
            continue
        st = r["stars"]
        if not (window[0] <= st <= window[1]):
            continue
        secs = r["len"] / rate
        if length == "short" and secs > 120 or length == "mid" and not (120 <= secs <= 240) or length == "long" and secs < 240:
            continue
        q = best.get(r["bid"])
        if not q or r["ow"] > q["ow"]:
            best[r["bid"]] = r
    out = list(best.values())
    if goal == "farm":
        out.sort(key=lambda r: (-r["ow"], abs(r["stars"] - target)))
    else:
        out.sort(key=lambda r: abs(r["stars"] - target))
    return [{"md5": None, "bid": r["bid"], "sid": r["sid"], "artist": r["artist"], "title": r["title"], "version": r["version"],
             "creator": "", "status": "ranked", "stars": round(r["stars"], 2), "approx": r["pending"],
             "bpm": round(r["bpm"] * rate), "len": round(r["len"] / rate), "ar": r["ar"], "od": r["od"], "cs": r["cs"],
             "played": None, "new": True, "remote": True, "ow": round(r["ow"], 1), "pp99": round(r["pp99"]),
             "passes": r["passes"]} for r in out[:limit]]


# ---------------------------------------------------------------- downloading
MIRRORS = ["https://catboy.best/d/{sid}n", "https://api.nerinyan.moe/d/{sid}?nv=1", "https://osu.direct/api/d/{sid}?noVideo=1"]


class Downloader:
    """Gets a beatmap set (.osz, no video) from a public beatmap mirror and hands it to osu! to import."""

    def __init__(self, data_dir, log=print):
        self.dir = os.path.join(data_dir, "downloads")
        self.log = log
        self.jobs = {}
        self.lock = threading.Lock()

    def start(self, sid):
        with self.lock:
            j = self.jobs.get(sid)
            if j and j["state"] == "loading":
                return j
            dst = os.path.join(self.dir, f"{sid}.osz")
            if j and j["state"] == "done" and os.path.isfile(dst):
                if os.name == "nt":
                    os.startfile(dst)
                return j
            j = self.jobs[sid] = {"state": "loading", "progress": 0, "error": None, "mirror": None}
        threading.Thread(target=self._run, args=(sid,), daemon=True).start()
        return j

    def _run(self, sid):
        j = self.jobs[sid]
        os.makedirs(self.dir, exist_ok=True)
        dst = os.path.join(self.dir, f"{sid}.osz")
        err = None
        for tpl in MIRRORS:
            url = tpl.format(sid=sid)
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                    total = int(r.headers.get("Content-Length") or 0)
                    ctype = (r.headers.get("Content-Type") or "").lower()
                    if "json" in ctype or "html" in ctype:
                        raise RuntimeError("mirror doesn't have it")
                    got, buf = 0, io.BytesIO()
                    while True:
                        chunk = r.read(65536)
                        if not chunk:
                            break
                        buf.write(chunk)
                        got += len(chunk)
                        j["progress"] = min(.99, got / total) if total else min(.9, got / 15e6)
                data = buf.getvalue()
                if len(data) < 1000 or data[:2] != b"PK":
                    raise RuntimeError("not a beatmap file")
                with open(dst, "wb") as f:
                    f.write(data)
                j.update(state="done", progress=1, mirror=url.split("/")[2])
                self.log(f"suggestions: downloaded set {sid} from {j['mirror']} ({len(data) // 1024} KB)")
                if os.name == "nt":
                    os.startfile(dst)            # osu! (stable or lazer) imports .osz files it is opened with
                return
            except Exception as e:
                err = f"{url.split('/')[2]}: {e}"
        j.update(state="error", error=err or "no mirror had it")
        self.log(f"suggestions: download of set {sid} failed - {err}")
