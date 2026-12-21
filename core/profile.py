"""Your osu! profile, live.

Who is logged in comes from tosu (its "profile" block: id, name, rank, pp, accuracy, playcount).
Every change is kept as a snapshot in DATA/profile.json, so osu!review builds its own rank / pp
history over time - that works without any API key. With an osu! API key the official profile
is added on top (90-day rank history, top 100, recent plays, grades, play time).

Everything stays on this PC.
"""
import json
import math
import os
import threading
import time

API_EVERY = 300          # seconds between official profile refreshes
KEEP_DETAIL = 3 * 86400  # keep every snapshot of the last 3 days, older ones: one per day
MAX_SNAPS = 3000

MILESTONES = [1, 10, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 15000, 20000, 25000, 30000, 40000, 50000,
              75000, 100000, 150000, 200000, 250000, 300000, 400000, 500000, 750000, 1000000]


def _day(ts):
    return time.strftime("%Y-%m-%d", time.localtime(ts))


def _midnight(ts=None):
    lt = time.localtime(ts or time.time())
    return time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, 0, 0, 0, 0, 0, -1))


class ProfileTracker:
    def __init__(self, data_dir, log, api=None, cfg=None):
        self.file = os.path.join(data_dir, "profile.json")
        self.log = log
        self.api = api
        self.cfg = cfg or (lambda: {})
        self.lock = threading.Lock()
        self.live = None              # what tosu says right now
        self.live_at = 0
        self.dirty = False
        self._api_busy = False
        try:
            self.db = json.load(open(self.file, encoding="utf-8"))
            if not isinstance(self.db, dict) or not isinstance(self.db.get("accounts"), dict):
                raise ValueError
        except Exception:
            self.db = {"accounts": {}, "last": None}
        threading.Thread(target=self._saver, daemon=True).start()

    # ------------------------------------------------------------ input from tosu
    def note(self, prof, client=None, playing=None):
        """Called with tosu's profile block on every poll."""
        try:
            uid = int(prof.get("id") or 0)
            name = str(prof.get("name") or "").strip()
        except (TypeError, ValueError):
            return
        mode = ((prof.get("mode") or {}).get("number"))
        if uid <= 0 or not name or name.lower() == "guest" or mode not in (0, None):
            return                     # not logged in (or not osu!standard): keep the last account
        rank = int(prof.get("globalRank") or 0) or None
        pp = float(prof.get("pp") or 0) or None
        if pp is None and rank is None:
            return                     # still loading
        snap = {"t": round(time.time()), "rank": rank, "pp": pp,
                "acc": round(float(prof.get("accuracy") or 0), 2) or None,
                "pc": int(prof.get("playCount") or 0) or None,
                "rs": int(prof.get("rankedScore") or 0) or None,
                "lvl": round(float(prof.get("level") or 0), 2) or None}
        country = ((prof.get("countryCode") or {}).get("name")) or None
        with self.lock:
            self.live = dict(snap, id=uid, name=name, country=country, client=client,
                             status=((prof.get("banchoStatus") or {}).get("name")))
            self.live_at = time.time()
            acc = self.db["accounts"].setdefault(str(uid), {"id": uid, "snaps": [], "gains": []})
            acc["name"], acc["country"] = name, country or acc.get("country")
            acc["seen"] = round(time.time())
            if self.db.get("last") != str(uid):
                self.db["last"] = str(uid)
                self.dirty = True
                self.log(f"profile: logged in as {name}")
            snaps = acc["snaps"]
            prev = snaps[-1] if snaps else None
            if prev and all(prev.get(k) == snap[k] for k in ("rank", "pp", "acc", "pc", "rs")):
                return
            if prev and prev.get("pp") and snap["pp"] and snap["pp"] - prev["pp"] >= 0.5 and playing:
                acc["gains"] = (acc.get("gains", []) + [{"t": snap["t"], "pp": round(snap["pp"] - prev["pp"], 1),
                                                         "rank": (prev["rank"] - snap["rank"]) if prev.get("rank") and snap["rank"] else None,
                                                         **playing}])[-200:]
            snaps.append(snap)
            self._compact(acc)
            self.dirty = True

    def _compact(self, acc):
        snaps = acc["snaps"]
        if len(snaps) < 50:
            return
        cut = time.time() - KEEP_DETAIL
        old, new = [s for s in snaps if s["t"] < cut], [s for s in snaps if s["t"] >= cut]
        byday = {}
        for s in old:
            byday[_day(s["t"])] = s          # last snapshot of each old day
        acc["snaps"] = (sorted(byday.values(), key=lambda s: s["t"]) + new)[-MAX_SNAPS:]

    def _saver(self):
        while True:
            time.sleep(10)
            if self.dirty:
                self.save()
            try:
                self._maybe_api()
            except Exception as e:
                self.log(f"profile api: {type(e).__name__}: {e}")

    def save(self):
        with self.lock:
            data = json.dumps(self.db)
            self.dirty = False
        try:
            tmp = self.file + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(data)
            os.replace(tmp, self.file)
        except OSError:
            pass

    # ------------------------------------------------------------ official profile
    def _maybe_api(self, force=False):
        if not self.api or not self.api.ready or self._api_busy:
            return
        uid = self.db.get("last")
        if not uid:
            return
        acc = self.db["accounts"].get(uid) or {}
        if not force and time.time() - (acc.get("api_at") or 0) < API_EVERY:
            return
        self._api_busy = True
        try:
            u = self.api.get(f"/users/{int(uid)}/osu")
            if not u:
                return
            best = self.api.get(f"/users/{int(uid)}/scores/best", mode="osu", limit=100) or []
            recent = self.api.get(f"/users/{int(uid)}/scores/recent", mode="osu", limit=20, include_fails=0) or []
            with self.lock:
                acc["api"] = {"user": _slim_user(u), "best": [_slim_score(s) for s in best],
                              "recent": [_slim_score(s) for s in recent]}
                acc["api_at"] = round(time.time())
                acc.pop("api_err", None)
                self.dirty = True
        except Exception as e:
            with self.lock:
                acc["api_err"] = str(e)[:200]
                acc["api_at"] = round(time.time())     # don't hammer a failing API
            raise
        finally:
            self._api_busy = False

    def refresh(self):
        threading.Thread(target=lambda: self._safe(self._maybe_api, True), daemon=True).start()

    def _safe(self, fn, *a):
        try:
            fn(*a)
        except Exception as e:
            self.log(f"profile: {type(e).__name__}: {e}")

    # ------------------------------------------------------------ output
    def mini(self):
        """Small state for the home screen / overlay (cheap)."""
        with self.lock:
            uid = self.db.get("last")
            acc = self.db["accounts"].get(uid) if uid else None
            if not acc:
                return {"known": False}
            cur = self._current(acc)
            return {"known": True, "id": acc["id"], "name": acc.get("name"), "country": acc.get("country"),
                    "live": self._is_live(acc), "now": cur, "today": self._delta(acc, _midnight()),
                    "spark": self._series(acc, 30)[-30:], "goal": self._goal(acc, cur)}

    def state(self, local_top=None):
        with self.lock:
            uid = self.db.get("last")
            acc = self.db["accounts"].get(uid) if uid else None
            if not acc:
                return {"known": False, "api": bool(self.api and self.api.ready)}
            cur = self._current(acc)
            api = acc.get("api") or {}
            best = api.get("best") or []
            top_src = "api" if best else "local"
            top = best if best else (local_top or [])
            out = {
                "known": True, "id": acc["id"], "name": acc.get("name"), "country": acc.get("country"),
                "live": self._is_live(acc), "client": (self.live or {}).get("client") if self._is_live(acc) else None,
                "now": cur, "user": api.get("user"),
                "api": bool(self.api and self.api.ready), "api_at": acc.get("api_at"), "api_err": acc.get("api_err"),
                "today": self._delta(acc, _midnight()),
                "week": self._delta(acc, _midnight() - 6 * 86400),
                "gains_today": [g for g in acc.get("gains", []) if g["t"] >= _midnight()][-12:],
                "gains": acc.get("gains", [])[-30:],
                "history": self._history(acc, api.get("user")),
                "since": acc["snaps"][0]["t"] if acc.get("snaps") else None,
                "goal": self._goal(acc, cur),
                "top": top[:100], "top_src": top_src,
                "recent": api.get("recent") or [],
            }
            out["next"] = _next_top(top, cur.get("pp")) if top_src == "api" else None
            out["pattern"] = _pattern(top) if top else None
            return out

    def _is_live(self, acc):
        return bool(self.live and self.live.get("id") == acc["id"] and time.time() - self.live_at < 8)

    def _current(self, acc):
        if self._is_live(acc):
            return {k: self.live.get(k) for k in ("rank", "pp", "acc", "pc", "rs", "lvl")}
        s = acc["snaps"][-1] if acc.get("snaps") else {}
        return {k: s.get(k) for k in ("rank", "pp", "acc", "pc", "rs", "lvl")}

    def _delta(self, acc, since):
        snaps = acc.get("snaps") or []
        if not snaps:
            return None
        base = None
        for s in snaps:
            if s["t"] < since:
                base = s
            else:
                if base is None:
                    base = s
                break
        if base is None:
            base = snaps[-1]
        now = self._current(acc)
        d = {}
        for k in ("pp", "acc", "pc"):
            if now.get(k) is not None and base.get(k) is not None:
                d[k] = round(now[k] - base[k], 2)
        if now.get("rank") and base.get("rank"):
            d["rank"] = base["rank"] - now["rank"]        # positive = climbed
        d["from"] = base["t"]
        return d

    def _series(self, acc, days):
        """one point per day (last value of the day), own snapshots"""
        byday = {}
        for s in acc.get("snaps") or []:
            if s.get("rank"):
                byday[_day(s["t"])] = s
        out = [{"d": d, "rank": s["rank"], "pp": s.get("pp")} for d, s in sorted(byday.items())]
        return out[-days:] if days else out

    def _history(self, acc, user):
        """rank per day: the official 90-day history where we have it, our own snapshots on top"""
        pts = {}
        rh = ((user or {}).get("rank_history") or [])
        if rh:
            today = _midnight()
            n = len(rh)
            for i, r in enumerate(rh):
                if r:
                    pts[_day(today - (n - 1 - i) * 86400 + 43200)] = {"rank": r, "pp": None}
        for p in self._series(acc, 0):
            old = pts.get(p["d"]) or {}
            pts[p["d"]] = {"rank": p["rank"], "pp": p["pp"] if p["pp"] is not None else old.get("pp")}
        return [{"d": d, **v} for d, v in sorted(pts.items())][-400:]

    def _goal(self, acc, cur):
        rank = cur.get("rank")
        if not rank:
            return None
        custom = 0
        try:
            custom = int((self.cfg().get("profile_goal") or 0))
        except (TypeError, ValueError):
            custom = 0
        target = custom if 0 < custom < rank else next((m for m in reversed(MILESTONES) if m < rank), None)
        if not target:
            return None
        hist = self._series(acc, 0)
        # how fast are you climbing? last 14 days of own history (or the official one)
        user = (acc.get("api") or {}).get("user") or {}
        rh = [r for r in (user.get("rank_history") or []) if r]
        per_day = None
        if len(hist) >= 3 and hist[-1]["d"] != hist[0]["d"]:
            a = hist[-15] if len(hist) >= 15 else hist[0]
            days = max(1, (time.mktime(time.strptime(hist[-1]["d"], "%Y-%m-%d")) -
                           time.mktime(time.strptime(a["d"], "%Y-%m-%d"))) / 86400)
            per_day = (a["rank"] - hist[-1]["rank"]) / days
        elif len(rh) >= 15:
            per_day = (rh[-15] - rh[-1]) / 14
        # pp per rank around you: from pairs of (rank, pp) we've seen
        pairs = [(s["rank"], s["pp"]) for s in acc.get("snaps") or [] if s.get("rank") and s.get("pp")]
        need_pp = None
        if len(pairs) >= 2:
            pairs.sort()
            lo, hi = pairs[0], pairs[-1]
            if hi[0] - lo[0] >= 50 and lo[1] > hi[1]:
                # pp ~ a - b*ln(rank) fits the curve well enough locally
                b = (lo[1] - hi[1]) / (math.log(hi[0]) - math.log(lo[0]))
                need_pp = max(0.0, round(b * (math.log(rank) - math.log(target)), 1))
        eta = round((rank - target) / per_day) if per_day and per_day > 0 else None
        start = None
        for m in MILESTONES:
            if m > rank:
                start = m
                break
        prog = None
        if start:
            prog = round(max(0.0, min(1.0, (start - rank) / (start - target))), 3)
        return {"target": target, "ranks": rank - target, "pp": need_pp, "per_day": round(per_day, 1) if per_day else None,
                "eta_days": eta if eta is None or eta < 3650 else None, "progress": prog, "custom": bool(custom and target == custom)}


# ---------------------------------------------------------------------- helpers
def _slim_user(u):
    st = u.get("statistics") or {}
    return {"id": u.get("id"), "username": u.get("username"), "avatar": u.get("avatar_url"), "cover": (u.get("cover") or {}).get("url") or u.get("cover_url"),
            "country": (u.get("country") or {}).get("code") or u.get("country_code"),
            "rank": st.get("global_rank"), "country_rank": st.get("country_rank"), "pp": st.get("pp"),
            "acc": st.get("hit_accuracy"), "pc": st.get("play_count"), "play_time": st.get("play_time"),
            "max_combo": st.get("maximum_combo"), "grades": st.get("grade_counts"),
            "level": (st.get("level") or {}).get("current"), "rank_history": ((u.get("rank_history") or {}).get("data") or [])[-90:],
            "joined": u.get("join_date"), "supporter": u.get("is_supporter")}


def _slim_score(s):
    bm = s.get("beatmap") or {}
    bs = s.get("beatmapset") or {}
    mods = s.get("mods") or []
    mods = [m.get("acronym") if isinstance(m, dict) else str(m) for m in mods]
    mods = [m for m in mods if m and m not in ("CL",)]
    acc = s.get("accuracy")
    return {"id": s.get("id"), "pp": s.get("pp"), "acc": round(acc * 100, 2) if isinstance(acc, (int, float)) and acc <= 1 else acc,
            "rank": s.get("rank"), "mods": mods, "combo": s.get("max_combo"), "miss": (s.get("statistics") or {}).get("miss", 0),
            "at": s.get("ended_at") or s.get("created_at"),
            "title": bs.get("title"), "artist": bs.get("artist"), "version": bm.get("version"),
            "stars": bm.get("difficulty_rating"), "bpm": bm.get("bpm"), "len": bm.get("total_length"),
            "bid": bm.get("id"), "sid": bs.get("id"), "weight": (s.get("weight") or {}).get("percentage")}


def _rate_stars(s):
    """stars and bpm with the speed mods taken into account (roughly - DT stars are higher)"""
    mods = s.get("mods") or []
    st, bpm = s.get("stars"), s.get("bpm")
    if ("DT" in mods or "NC" in mods) and bpm:
        bpm = bpm * 1.5
    if "HT" in mods and bpm:
        bpm = bpm * 0.75
    return st, bpm


def _next_top(top, cur_pp):
    """what a new score needs to count, and what it would bring"""
    pps = sorted([float(s["pp"]) for s in top if s.get("pp")], reverse=True)
    if not pps:
        return None
    floor = pps[99] if len(pps) >= 100 else 0.0

    def total(lst):
        return sum(p * 0.95 ** i for i, p in enumerate(lst))

    base = total(pps[:100])
    gains = []
    seen = set()
    for at in (len(pps) - 1, 49, 19, 0):
        if at >= len(pps):
            continue
        new = round(pps[at] + (1 if at == len(pps) - 1 else 0))
        if new in seen:
            continue
        seen.add(new)
        lst = sorted(pps + [float(new)], reverse=True)[:100]
        gains.append({"pp": new, "gain": round(total(lst) - base, 1), "slot": min(at + 1, len(pps))})
    # stars you'd need for that, from your own top plays (pp vs stars at high accuracy)
    pts = [(s.get("stars"), s.get("pp")) for s in top if s.get("stars") and s.get("pp") and (s.get("acc") or 0) >= 96
           and not set(s.get("mods") or []) & {"DT", "NC", "HT", "HR", "EZ", "FL"}]
    stars = None
    if len(pts) >= 5:
        xs = [math.log(p[0]) for p in pts]
        ys = [math.log(p[1]) for p in pts]
        mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
        den = sum((x - mx) ** 2 for x in xs)
        if den > 1e-6:
            b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / den
            a = my - b * mx
            if b > 0.5 and floor:
                stars = round(math.exp((math.log(floor) - a) / b), 2)
    return {"floor": round(floor, 1) if floor else None, "count": len(pps), "options": gains, "stars_nm": stars}


def _pattern(top):
    if not top:
        return None
    n = len(top)
    mods = {}
    for s in top:
        key = "".join(m for m in (s.get("mods") or []) if m in ("HD", "HR", "DT", "NC", "EZ", "FL", "HT")) or "NM"
        key = key.replace("NC", "DT")
        mods[key] = mods.get(key, 0) + 1
    stars = sorted(x for x in (_rate_stars(s)[0] for s in top) if x)
    bpms = sorted(x for x in (_rate_stars(s)[1] for s in top) if x)
    lens = sorted(s["len"] for s in top if s.get("len"))

    def mid(lst):
        if not lst:
            return None
        q1, q3 = lst[len(lst) // 4], lst[(3 * len(lst)) // 4]
        return [round(q1, 2), round(q3, 2)]

    accs = [s["acc"] for s in top if s.get("acc")]
    fcs = sum(1 for s in top if not s.get("miss"))
    return {"n": n, "mods": sorted(([k, v] for k, v in mods.items()), key=lambda x: -x[1])[:6],
            "stars": mid(stars), "bpm": mid(bpms), "len": mid(lens),
            "acc": round(sum(accs) / len(accs), 2) if accs else None, "fc": fcs}
