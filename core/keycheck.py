"""Key check: does a key "double fire"?

Two different things look alike in a replay:
  - key chatter: the keyboard switch bounces - the key is let go and pressed again within a few
    milliseconds. No finger is that fast, so it's the keyboard.
  - extra taps: a second press 40-120 ms after a hit, with no note there - the finger bounces.

from_replay() finds both in a replay (osu! saves key changes only once per replay frame, so the
very shortest bounces can hide between two frames). LiveKeys watches K1/K2 while you play (only
while osu! is the window in front and a map is running; it only reads the key state, like the
mod-select watcher) and catches bounces down to ~1 ms.
"""
import array
import ctypes
import json
import os
import statistics
import threading
import time

K_BITS = {"K1": 5, "K2": 10}            # M1|K1, M2|K2 in the replay
EXTRA_MS = 90                            # a press this soon after a hit, with no note -> extra tap
BOTH_MS = 35                             # the other key this close to a hit -> both keys on one note
BUCKET = 10                              # histogram bucket (ms)
HIST_MAX = 300


def chatter_limit(res_ms):
    """re-press faster than this = not a finger (osu! adds a replay frame whenever a key changes,
    so even short gaps are measured; the regular frame step doesn't matter here)"""
    return 15.0


def from_replay(rep, analysis, objects=None):
    frames = sorted(rep.get("frames") or [], key=lambda f: f[0])
    if len(frames) < 20 or not analysis or analysis.get("relax") or (rep.get("mods") or 0) & (2048 | 8192):
        return None               # relax / autoplay / autopilot: nothing to say about keys
    rate = analysis.get("rate") or 1.0
    dts = [b[0] - a[0] for a, b in zip(frames, frames[1:]) if b[0] > a[0]]
    res_ms = round(statistics.median(dts) / rate, 1) if dts else None
    limit = chatter_limit(res_ms)
    # which presses the game used for a note (hit time = frame time of the click)
    used = {}
    for o in analysis.get("objects") or []:
        if o.get("key") in ("K1", "K2") and o.get("err") is not None and o.get("res"):
            used[(o["key"], round(o["t"] + o["err"]))] = o
    holds = []                           # slider / spinner bodies (pressing there is normal)
    for o in objects or []:
        if o.get("k") in ("s", "sp") and o.get("end"):
            holds.append((o["t"], o["end"]))

    presses = {"K1": [], "K2": []}       # [down, up]
    down = {"K1": None, "K2": None}
    for t, _x, _y, k in frames:
        for key, bit in K_BITS.items():
            on = bool(k & bit)
            if on and down[key] is None:
                down[key] = t
            elif not on and down[key] is not None:
                presses[key].append([down[key], t])
                down[key] = None
    last_t = frames[-1][0]
    for key in down:
        if down[key] is not None:
            presses[key].append([down[key], last_t])

    events = []
    hist = {"K1": [0] * (HIST_MAX // BUCKET + 1), "K2": [0] * (HIST_MAX // BUCKET + 1)}
    per = {k: {"presses": len(v), "chatter": 0, "extra": 0, "both": 0} for k, v in presses.items()}
    hits = sorted((t, k) for (k, t) in used)
    first = min((o["t"] for o in analysis.get("objects") or []), default=0) - 300

    def hit_before(t):
        lo, hi = 0, len(hits)
        while lo < hi:
            mid = (lo + hi) // 2
            if hits[mid][0] < t:
                lo = mid + 1
            else:
                hi = mid
        return hits[lo - 1] if lo else (None, None)

    def in_hold(t):
        return any(a <= t <= b for a, b in holds)

    for key, ps in presses.items():
        for i in range(1, len(ps)):
            if ps[i][0] < first:
                continue                      # menus / skip before the first note
            gap = (ps[i][0] - ps[i - 1][1]) / rate
            if 0 <= gap <= HIST_MAX:
                hist[key][min(len(hist[key]) - 1, int(gap // BUCKET))] += 1
            o = used.get((key, round(ps[i][0])))
            if gap <= limit:
                per[key]["chatter"] += 1
                events.append({"t": ps[i][0], "key": key, "kind": "chatter", "gap": round(gap, 1),
                               "hold": round((ps[i - 1][1] - ps[i - 1][0]) / rate, 1),
                               "obj": o["i"] if o else None, "res": o["res"] if o else None})
                continue
            if o or in_hold(ps[i][0]):
                continue
            hb, hk = hit_before(ps[i][0])
            if hb is None:
                continue
            d = (ps[i][0] - hb) / rate
            if hk != key and 0 <= d <= BOTH_MS:
                kind = "both"                 # the other key, right with the hit: both keys on one note
            elif 0 < d <= EXTRA_MS:
                kind = "extra"
            else:
                continue
            per[key][kind] += 1
            events.append({"t": ps[i][0], "key": key, "kind": kind, "gap": round(d, 1), "obj": None, "res": None})
    events.sort(key=lambda e: e["t"])
    holds_ms = {}
    for key, ps in presses.items():
        hs = sorted((b - a) / rate for a, b in ps if b > a and a >= first)
        if hs:
            holds_ms[key] = {"n": len(hs), "med": round(hs[len(hs) // 2], 1), "p10": round(hs[len(hs) // 10], 1),
                             "p90": round(hs[(9 * len(hs)) // 10], 1),
                             "hist": [sum(1 for h in hs if lo <= h < lo + 10) for lo in range(0, 200, 10)]}
    # fastest tapping in this replay: 16 presses (burst) / 32 presses (sustained) in a row, both keys together
    downs = sorted(a for ps in presses.values() for a, _b in ps if a >= first)
    clean, last_d = [], {}
    for key, ps in presses.items():
        for i, (a, _b) in enumerate(ps):
            if i and (a - ps[i - 1][1]) / rate <= limit:
                last_d[a] = True
    downs = [a for a in downs if a not in last_d]
    def fastest(n):
        best = None
        for i in range(len(downs) - n + 1):
            iv = (downs[i + n - 1] - downs[i]) / (n - 1) / rate
            if iv >= 25 and (best is None or iv < best[0]):
                best = (iv, downs[i])
        return {"bpm": round(15000 / best[0], 1), "t": best[1]} if best else None
    tap_max = {"burst": fastest(16), "sustained": fastest(32)}
    ch = sum(p["chatter"] for p in per.values())
    ex = sum(p["extra"] for p in per.values())
    both = sum(p["both"] for p in per.values())
    hurt = [e for e in events if e["kind"] == "chatter" and e["res"] in ("miss", "100", "50")]
    worst = max(per, key=lambda k: per[k]["chatter"]) if ch else None
    if ch >= 2 or (ch and hurt):
        verdict = "keyboard"
    elif ex + both >= max(3, 0.02 * sum(p["presses"] for p in per.values())):
        verdict = "you"
    elif ch or ex or both:
        verdict = "few"
    else:
        verdict = "clean"
    return {"v": 1, "res_ms": res_ms, "limit": limit, "per": per, "events": events[:300], "hist": hist,
            "bucket": BUCKET, "tap_max": tap_max, "chatter": ch, "extra": ex, "both": both, "holds": holds_ms, "worst": worst, "verdict": verdict,
            "hurt": {"miss": sum(1 for e in hurt if e["res"] == "miss"),
                     "100": sum(1 for e in hurt if e["res"] == "100"),
                     "50": sum(1 for e in hurt if e["res"] == "50")}}


# ---------------------------------------------------------------- live watcher
VK_NAMES = {"Space": 0x20, "Left": 0x25, "Up": 0x26, "Right": 0x27, "Down": 0x28, "LeftShift": 0xA0,
            "RightShift": 0xA1, "LeftControl": 0xA2, "RightControl": 0xA3, "LeftAlt": 0xA4, "RightAlt": 0xA5,
            "Enter": 0x0D, "Tab": 0x09, "Semicolon": 0xBA, "Comma": 0xBC, "Period": 0xBE, "Slash": 0xBF,
            "Quote": 0xDE, "OemSemicolon": 0xBA, "OemComma": 0xBC, "OemPeriod": 0xBE, "OemQuestion": 0xBF,
            "OemQuotes": 0xDE, "OemOpenBrackets": 0xDB, "OemCloseBrackets": 0xDD, "OemMinus": 0xBD, "OemPlus": 0xBB}


def vk_of(name):
    n = str(name or "").strip()
    if len(n) == 1 and n.isalnum():
        return ord(n.upper())
    if n.startswith("D") and len(n) == 2 and n[1].isdigit():
        return ord(n[1])
    if n.startswith("NumPad") and n[6:].isdigit():
        return 0x60 + int(n[6:])
    return VK_NAMES.get(n)


class LiveKeys:
    """Watches your two keys while a map is played. Keeps a small log of bounces per day."""

    def __init__(self, data_dir, get_raw, log=None, enabled=lambda: True, analog=None, device=None):
        self.file = os.path.join(data_dir, "keycheck.json")
        self.get_raw = get_raw            # -> (state number, keybinds dict, md5, map time) from tosu
        self.log = log or (lambda *_: None)
        self.enabled = enabled
        self.lock = threading.Lock()
        try:
            self.db = json.load(open(self.file, encoding="utf-8"))
            if not isinstance(self.db, dict):
                raise ValueError
        except Exception:
            self.db = {}
        self.db.setdefault("days", {})        # "YYYY-MM-DD": {"K1": {"presses", "chatter"}, "K2": ...}
        self.db.setdefault("events", [])      # last bounces: {at, key, gap, md5, mt}
        self.db.setdefault("taps", [])        # analog keyboards: last taps [at, key, actuation, deepest, release, hold ms, md5]
        self.analog = analog
        self.device = device or (lambda: None)     # -> id of the keyboard the last osu! key came from
        self.dirty = False
        self.flash = {}                       # key -> time of the last bounce (for the live overlay)
        self.flash_light = {}                 # key -> (time, depth) of the last too-light press
        self.db.setdefault("light", [])       # analog: presses that never reached the actuation point [at, key, depth, md5]
        self.watching = False
        # analog keyboards: key travel while playing, every ~4 ms (kept in memory for ~12 minutes)
        self.tr_w = array.array("d")      # wall clock
        self.tr_d = {"K1": array.array("B"), "K2": array.array("B")}   # depth 0..250
        self.tr_on = array.array("B")     # bit0 K1 down, bit1 K2 down (what Windows saw)

    def trace(self, t0, t1):
        """samples between two wall-clock times -> (times, {K1: depths 0..1}, on-bits)"""
        import bisect
        with self.lock:
            a = bisect.bisect_left(self.tr_w, t0)
            b = bisect.bisect_right(self.tr_w, t1)
            return (list(self.tr_w[a:b]), {k: [v / 250 for v in d[a:b]] for k, d in self.tr_d.items()}, list(self.tr_on[a:b]))

    def start(self):
        if os.name == "nt":
            threading.Thread(target=self._run, daemon=True, name="keycheck").start()
        return self

    def _osu_front(self):
        from core.keys import _foreground_exe
        try:
            return _foreground_exe() == "osu!.exe"
        except Exception:
            return False

    def _run(self):
        u = ctypes.windll.user32
        winmm = ctypes.windll.winmm
        fine = False
        last_save = time.time()
        while True:
            try:
                st, binds, md5, mt = self.get_raw()
            except Exception:
                st, binds, md5, mt = None, {}, None, None
            playing = st == 2 and self.enabled() and binds
            if playing and not self._osu_front():
                playing = False
            if not playing:
                if fine:
                    winmm.timeEndPeriod(1)
                    fine = False
                self.watching = False
                if self.dirty and time.time() - last_save > 5:
                    self.save()
                    last_save = time.time()
                time.sleep(0.25)
                continue
            if not fine:
                winmm.timeBeginPeriod(1)          # 1 ms sleeps while a map runs
                fine = True
            self.watching = True
            keys = {k: vk_of(binds.get(k.lower())) for k in ("K1", "K2")}
            keys = {k: v for k, v in keys.items() if v}
            hid = {}
            if self.analog is not None:
                from core.analog import hid_of
                if self.analog.start():
                    hid = {k: hid_of(binds.get(k.lower())) for k in keys}
            self._watch(u, keys, md5, hid)

    def _watch(self, u, keys, md5, hid=None):
        """poll ~1000x per second for up to 2 s, then look at tosu again"""
        hid = {k: c for k, c in (hid or {}).items() if c}
        rd = self.analog.read if hid else None
        down = {k: bool(u.GetAsyncKeyState(vk) & 0x8000) for k, vk in keys.items()}
        up_at = {k: None for k in keys}
        tap = {}                                   # key -> [actuation depth, deepest, t down]
        lt = {}                                    # key -> [deepest, triggered] while the key moves but isn't down
        prev_d = {}                                # last depth per key: a light press has to start from the top
        valley = {}                                # lowest point since the key let go (rapid trigger: presses start mid-travel)
        hist = {}                                  # last few (time, depth) per key -> finger speed at press / release
        t_end = time.perf_counter() + 2.0
        day = time.strftime("%Y-%m-%d")
        wall0 = time.time() - time.perf_counter()     # perf_counter -> wall clock
        last_s = 0.0
        while time.perf_counter() < t_end:
            now = time.perf_counter()
            samp = {}
            for k, vk in keys.items():
                st = u.GetAsyncKeyState(vk)
                on = bool(st & 0x8000)
                dep = rd(hid[k]) if rd and k in hid else None
                samp[k] = (dep, on)
                if dep is not None and not on:
                    valley[k] = min(valley.get(k, 1.0), dep)
                vel = None
                if dep is not None:
                    h = hist.setdefault(k, [])
                    h.append((now, dep))
                    if len(h) > 40:
                        del h[0]
                    if len(h) >= 3 and now - h[0][0] > 0.0015:
                        vel = (dep - h[0][1]) / ((now - h[0][0]) * 1000)      # share of travel per ms
                if dep is not None:
                    e = lt.get(k)
                    pd = prev_d.get(k)
                    prev_d[k] = dep
                    if e is None:
                        if dep >= 0.03 and pd is not None and pd < 0.03:
                            lt[k] = [dep, on, now]
                    else:
                        e[0] = max(e[0], dep)
                        e[1] = e[1] or on
                        if dep < 0.03:
                            if not e[1] and e[0] >= LIGHT_MIN:
                                self._light(day, k, e[0], md5)
                            lt.pop(k, None)
                if on and not down[k]:
                    gap = (now - up_at[k]) * 1000 if up_at[k] else None
                    self._press(day, k, gap, md5)
                    if dep is not None:
                        e = lt.get(k)
                        tap[k] = [dep, dep, now, (now - e[2]) * 1000 if e and len(e) > 2 else None, valley.pop(k, None), vel,
                                  _back(hist.get(k), now)]
                elif on and k in tap and dep is not None:
                    if dep > tap[k][1]:
                        tap[k][1] = dep
                elif not on and down[k]:
                    up_at[k] = now
                    t = tap.pop(k, None)
                    if t and dep is not None and t[1] >= 0.1:      # pressed on the analog board, not on another keyboard
                        self._tap(k, t[0], t[1], dep, (now - t[2]) * 1000, md5, t[3], t[4], t[5], vel, t[6], _back(hist.get(k), now))
                down[k] = on
            if rd and now - last_s >= 0.004 and samp:
                last_s = now
                self._sample(wall0 + now, samp)
            time.sleep(0.001)

    def _sample(self, w, samp):
        with self.lock:
            self.tr_w.append(w)
            bits = 0
            for i, k in enumerate(("K1", "K2")):
                dep, on = samp.get(k, (None, False))
                self.tr_d[k].append(int(max(0.0, min(1.0, dep or 0.0)) * 250))
                bits |= (1 << i) if on else 0
            self.tr_on.append(bits)
            if len(self.tr_w) > 180000:                # ~12 min at 250 Hz
                cut = 30000
                del self.tr_w[:cut]
                del self.tr_on[:cut]
                for d in self.tr_d.values():
                    del d[:cut]

    def _tap(self, k, act, peak, rel, hold, md5, pre=None, valley=None, v_down=None, v_up=None, back_down=None, back_up=None):
        with self.lock:
            self.db["taps"] = (self.db["taps"] + [[round(time.time(), 2), k, round(act, 3), round(peak, 3), round(rel, 3), round(hold, 1), md5,
                                                   round(pre, 1) if pre is not None else None,
                                                   round(valley, 3) if valley is not None else None,
                                                   round(v_down, 4) if v_down is not None else None,
                                                   round(v_up, 4) if v_up is not None else None,
                                                   back_down, back_up]])[-4000:]
            self.dirty = True

    def _light(self, day, k, peak, md5):
        with self.lock:
            s = self.db["days"].setdefault(day, {}).setdefault(k, {"presses": 0, "chatter": 0})
            s["light"] = s.get("light", 0) + 1
            self.db["light"] = (self.db["light"] + [[round(time.time(), 2), k, round(peak, 3), md5]])[-2000:]
            self.flash_light[k] = (time.time(), round(peak, 3))
            self.dirty = True

    def _press(self, day, k, gap, md5):
        with self.lock:
            d = self.db["days"].setdefault(day, {})
            s = d.setdefault(k, {"presses": 0, "chatter": 0})
            s["presses"] += 1
            try:
                dev = self.device()
            except Exception:
                dev = None
            ds = d.setdefault("dev", {}).setdefault(dev, {}).setdefault(k, [0, 0]) if dev else None
            if ds:
                ds[0] += 1
            if gap is not None and gap <= 15:
                s["chatter"] += 1
                if ds:
                    ds[1] += 1
                self.flash[k] = time.time()
                self.db["events"] = (self.db["events"] + [{"at": round(time.time(), 3), "key": k, "gap": round(gap, 1), "md5": md5, "dev": dev}])[-500:]
            self.dirty = True

    def save(self):
        with self.lock:
            days = self.db["days"]
            for d in sorted(days)[:-90]:
                days.pop(d, None)
            data = json.dumps(self.db)
            self.dirty = False
        try:
            tmp = self.file + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(data)
            os.replace(tmp, self.file)
        except OSError:
            pass

    def summary(self, md5=None, t0=None, t1=None):
        with self.lock:
            days = dict(self.db["days"])
            ev = [e for e in self.db["events"] if (md5 is None or e.get("md5") == md5)
                  and (t0 is None or e["at"] >= t0) and (t1 is None or e["at"] <= t1)]
        per_dev = {}
        for d in sorted(days)[-30:]:
            for dev, ks in (days[d].get("dev") or {}).items():
                pd = per_dev.setdefault(dev, {"presses": 0, "chatter": 0})
                for v in ks.values():
                    pd["presses"] += v[0]
                    pd["chatter"] += v[1]
        trend = []
        for d in sorted(days)[-30:]:
            row = {"d": d}
            for k in ("K1", "K2"):
                s = days[d].get(k) or {}
                row[k] = [s.get("presses", 0), s.get("chatter", 0)]
            trend.append(row)
        taps = [t for t in self.db.get("taps", []) if (md5 is None or t[6] == md5) and (t0 is None or t[0] >= t0) and (t1 is None or t[0] <= t1)]
        if md5 is None and t0 is None:
            taps = [t for t in taps if t[0] > time.time() - 14 * 86400]
        analog = None
        if self.analog is not None:
            analog = dict(self.analog.status(), keys=analog_stats(taps))
        light = [x for x in self.db.get("light", []) if (md5 is None or x[3] == md5) and (t0 is None or x[0] >= t0) and (t1 is None or x[0] <= t1)]
        if md5 is None and t0 is None:
            light = [x for x in light if x[0] > time.time() - 14 * 86400]
        return {"watching": self.watching, "trend": trend, "per_dev": per_dev,
                "light": {"n": len(light), "K1": sum(1 for x in light if x[1] == "K1"), "K2": sum(1 for x in light if x[1] == "K2"),
                          "depth": round(sorted(x[2] for x in light)[len(light) // 2], 3) if light else None}, "events": ev[-100:], "analog": analog,
                "flash": {k: round(t, 3) for k, t in self.flash.items() if time.time() - t < 1.5}}


def analog_stats(taps):
    """per key: where it triggers, how deep you press, where it lets go (0..1 of the key travel)"""
    out = {}
    for k in ("K1", "K2"):
        T = [t for t in taps if t[1] == k]
        if len(T) < 10:
            continue
        med = lambda xs: sorted(xs)[len(xs) // 2]
        act, peak, rel, hold = [t[2] for t in T], [t[3] for t in T], [t[4] for t in T], [t[5] for t in T]
        pre = sorted(t[7] for t in T if len(t) > 7 and t[7] and t[7] > 1)
        speed = None
        if len(pre) >= 10:
            mp = pre[len(pre) // 2]
            speed = round(max(.001, (med(act) - .03)) / mp, 5)          # key travel per ms on the way down
        rt = rapid_trigger(T)
        out[k] = {"n": len(T), "speed": speed, **rt, "act": round(med(act), 3), "peak": round(med(peak), 3), "rel": round(med(rel), 3),
                  "hold": round(med(hold), 1), "bottom": round(sum(1 for p in peak if p >= .93) / len(T), 3),
                  "shallow": round(sum(1 for t in T if t[3] - t[2] < .08) / len(T), 3),
                  "rt": med([t[3] - t[4] for t in T]) < .25 and med(rel) > med(act) + .1,
                  "depth_hist": [sum(1 for p in peak if lo / 10 <= p < (lo + 1) / 10 or (lo == 9 and p >= 1)) for lo in range(10)]}
    return out


def align_trace(times, deps, ons, frames, rate=1.0):
    """Put the recorded key travel onto the replay's own clock.
    Matches the moments a key went down (recorded) with the presses in the replay and takes the
    offset most of them agree on. -> {"t0": map ms, "dt": 4, "K1": [0..250], "K2": [...], "match": share} or None"""
    if len(times) < 200 or not frames:
        return None
    rec = {"K1": [], "K2": []}
    for i in range(1, len(ons)):
        for b, k in ((1, "K1"), (2, "K2")):
            if ons[i] & b and not ons[i - 1] & b:
                rec[k].append(times[i] * 1000.0)
    rp = {"K1": [], "K2": []}
    prev = 0
    for f in sorted(frames, key=lambda f: f[0]):
        kk = f[3]
        for b, k in ((5, "K1"), (10, "K2")):
            if kk & b and not prev & b:
                rp[k].append(f[0])
        prev = kk
    if sum(len(v) for v in rec.values()) < 20 or sum(len(v) for v in rp.values()) < 20:
        return None
    # replay time runs `rate` times faster than the wall clock: map = off + wall * rate.
    # The recording can also hold earlier attempts (retries) - so we judge offsets by how many of the
    # REPLAY's presses find a recorded press, and build candidates from the end (the attempt that was saved).
    import bisect
    for k in rec:
        rec[k].sort()
    tol = 18 * max(1.0, rate)                  # lazer stores presses on its frame steps
    cand = {}
    for k in ("K1", "K2"):
        R, P = rec[k][-200:], rp[k][-60:]
        for r in R:
            for q in P:
                o = round((q - r * rate) / 4)
                cand[o] = cand.get(o, 0) + 1
    if not cand:
        return None

    def matches(off, tl):
        ds, tot = [], 0
        for k in ("K1", "K2"):
            R = rec[k]
            for q in rp[k]:
                tot += 1
                w = (q - off) / rate                 # wall ms where this press should be
                j = bisect.bisect_left(R, w - tl / rate)
                if j < len(R) and abs(R[j] - w) * rate <= tl:
                    ds.append(q - (off + R[j] * rate))
        return ds, tot

    best = sorted(cand.items(), key=lambda kv: -kv[1])[:12]
    scored = []
    for o, _n in best:
        ds, tot = matches(o * 4, tol)
        scored.append((len(ds) / max(1, tot), o * 4, ds))
    sc, off, ds = max(scored, key=lambda x: x[0])
    if ds:
        ds.sort()
        off += ds[len(ds) // 2]
        ds2, tot = matches(off, tol)
        sc = len(ds2) / max(1, tot)
    if sc < .5:
        return {"fail": True, "match": round(sc, 3)}
    end_map = max(f[0] for f in frames) + 500
    # resample onto a 4 ms grid in map time
    mt = [off + t * 1000.0 * rate for t in times]
    first_map = min(f[0] for f in frames) - 500
    t0 = max(0.0, first_map, mt[0])
    n = max(0, int((min(mt[-1], end_map) - t0) / 4))
    out = {"K1": [], "K2": []}
    on = []
    j = 0
    for i in range(n):
        t = t0 + i * 4
        while j + 1 < len(mt) and mt[j + 1] <= t:
            j += 1
        for k in out:
            out[k].append(int(deps[k][j] * 250))
        on.append(ons[j])
    tr = {"t0": round(t0, 1), "dt": 4, "K1": out["K1"], "K2": out["K2"], "on": on, "match": round(sc, 3)}
    tr["events"] = trace_events(tr)
    return tr


LIGHT_MIN = 0.075        # of the key travel (~0.3 mm on 4 mm switches): less is just resting a finger on it
RT_DIP = 0.06            # rapid trigger: lifted this far but the key never let go


def trace_events(tr):
    """Presses the keyboard didn't count, from the measured key travel:
    light - the key went down a bit but never reached its actuation point (no press registered)
    rt    - while held, you lifted and pressed again, but not far enough for (rapid trigger) to let go -> one tap lost"""
    ev = []
    on = tr.get("on") or []
    dt, t0 = tr["dt"], tr["t0"]
    for bit, k in ((1, "K1"), (2, "K2")):
        d = tr.get(k) or []
        n = min(len(d), len(on))
        i = 0
        # light presses: an excursion while the key stays "up"
        peak, start, trig = 0, None, False
        for i in range(n):
            v = d[i] / 250
            down = bool(on[i] & bit)
            if start is None:
                if v >= 0.03 and i and d[i - 1] / 250 < 0.03:      # only presses that start from the top
                    start, peak, trig = i, v, down
            else:
                peak = max(peak, v)
                trig = trig or down
                if v < 0.03:
                    if not trig and peak >= LIGHT_MIN:
                        im = max(range(start, i), key=lambda q: d[q])
                        ev.append({"t": round(t0 + im * dt), "key": k, "kind": "light", "peak": round(peak, 3)})
                    start = None
        # rapid trigger: dip + re-press while the key stays down
        hi, lo, lo_i = None, None, None
        for i in range(n):
            v = d[i] / 250
            if not on[i] & bit:
                hi = lo = None
                continue
            if hi is None or v > hi and lo is None:
                hi = v
            elif lo is None or v < lo:
                if hi - v >= RT_DIP:
                    lo, lo_i = v, i
            if lo is not None and v - lo >= RT_DIP:
                ev.append({"t": round(t0 + lo_i * dt), "key": k, "kind": "rt", "peak": round(hi, 3), "dip": round(hi - lo, 3)})
                hi, lo = v, None
    ev.sort(key=lambda e: e["t"])
    return ev[:500]


def _back(h, now, n=20):
    """key depth 0, 1, 2 ... n-1 ms before `now` (0..250), from the ~1 kHz samples"""
    if not h or len(h) < 4:
        return None
    out = []
    j = len(h) - 1
    for ms in range(n):
        t = now - ms / 1000
        while j > 0 and h[j][0] > t:
            j -= 1
        if h[j][0] > t:
            break
        if j + 1 < len(h) and h[j + 1][0] > h[j][0]:
            f = (t - h[j][0]) / (h[j + 1][0] - h[j][0])
            v = h[j][1] + (h[j + 1][1] - h[j][1]) * max(0.0, min(1.0, f))
        else:
            v = h[j][1]
        out.append(int(round(max(0.0, min(1.0, v)) * 250)))
    return out if len(out) >= 8 else None


def _at(b, L):
    """depth L ms before the report (L may be fractional - the samples are ~1 ms apart)"""
    i = int(L)
    if i + 1 >= len(b):
        return b[min(i, len(b) - 1)] / 250
    f = L - i
    return (b[i] * (1 - f) + b[i + 1] * f) / 250


def _delay(presses):
    """Windows reports a key a moment after the switch triggered. The actuation point is fixed, so the right
    delay is the one where all presses (fast and slow) agree on the depth. -> (delay ms, depth, spread) or None.
    The key goes from the top to the report in only ~2-4 ms, so the search runs in 0.1 ms steps and stops once
    the depth reads ~0 (further back every press is still at the top, which would look like 'no spread')."""
    P = [b for b in presses if b and len(b) >= 16]
    if len(P) < 15:
        return None
    best = None
    for j in range(0, 60):
        L = j / 10
        v = sorted(_at(b, L) for b in P)
        m = v[len(v) // 2]
        if m < 0.05:
            break
        spread = sorted(abs(x - m) for x in v)[len(v) // 2]
        cv = spread / m
        if best is None or cv < best[3] - 1e-4:
            best = (L, m, spread, cv)
    return best[:3] if best else None


def rapid_trigger(T):
    """From taps [at, key, depth at press, deepest, depth at release, hold, md5, ms to press, lowest point before,
    speed at press, speed at release, depth trail before the press, depth trail before the release]:
    act_static - where the key triggers when pressed from the top (the actuation point in the keyboard software)
    rt_press   - rapid trigger: how far down from the lowest point after letting go before it triggers again
    rt_release - rapid trigger: how far up from the deepest point before it lets go
    (share of the key travel, corrected for the few ms until Windows reports the key)"""
    med = lambda xs: sorted(xs)[len(xs) // 2] if xs else None
    V = [t for t in T if len(t) > 8 and t[8] is not None]
    B = [t for t in V if len(t) > 12 and t[11]]
    out = {}
    top = [t for t in B if t[8] < 0.04]
    d = _delay([t[11] for t in top])
    L = None
    if d:
        L = d[0]
        out["act_static"] = round(d[1], 3)
        out["delay_ms"] = L
    elif len([t for t in V if t[8] < 0.04]) >= 5:
        out["act_static"] = round(med([t[2] for t in V if t[8] < 0.04]), 3)
    if L is not None:
        mid = [_at(t[11], L) - t[8] for t in B if t[8] >= 0.04 and len(t[11]) > L + 1 and _at(t[11], L) > t[8]]
        if len(mid) >= 10:
            out["rt_press"] = round(med(mid), 3)
        up = [t[3] - _at(t[12], L) for t in B if t[12] and len(t[12]) > L + 1 and t[3] > _at(t[12], L) and t[4] > 0.04]
        if len(up) >= 10:
            out["rt_release"] = round(med(up), 3)
    else:
        mid = [t[2] - t[8] for t in V if t[8] >= 0.04 and t[2] > t[8]]
        if len(mid) >= 10:
            out["rt_press"] = round(med(mid), 3)
        rel = [t[3] - t[4] for t in T if t[4] > 0.04 and t[3] > t[4]]
        if len(rel) >= 10:
            out["rt_release"] = round(med(rel), 3)
    return out
