"""Restore osu!stable's local scores (the "Local" leaderboard) from your replays.

osu!'s local leaderboard is scores.db, not the replay files. After a reinstall, a broken scores.db or
re-downloading maps, scores can be missing there although their replays still exist. This adds them back:

  - sources: replays in Data/r and Replays (your player names only, osu!stable replays only) and
    scores_old.db (an older scores.db osu! set aside)
  - only scores that are not in scores.db yet, and only for maps installed in that exact version
    (a map updated after you played it has a different MD5 - its old scores can't show on the new version)
  - scores.db is backed up first, written to a temp file, read back and checked, then replaced
  - only while osu! is closed (osu! writes scores.db when it exits and would undo the change)

Layout of scores.db: https://github.com/ppy/osu/wiki/Legacy-database-file-structure
"""
import datetime
import os
import shutil
import struct
import subprocess
import time

TP_MOD = 1 << 23            # Target Practice: one extra double per score
TICKS_UNIX = 621355968000000000
TICKS_FILETIME = 504911232000000000


class _R:
    def __init__(self, data, pos=0):
        self.d, self.p = data, pos

    def take(self, fmt):
        v = struct.unpack_from(fmt, self.d, self.p)[0]
        self.p += struct.calcsize(fmt)
        return v

    def string(self):
        b = self.d[self.p]
        self.p += 1
        if b == 0:
            return ""
        if b != 0x0B:
            raise ValueError("bad string")
        n = shift = 0
        while True:
            c = self.d[self.p]
            self.p += 1
            n |= (c & 0x7F) << shift
            shift += 7
            if not c & 0x80:
                break
        s = self.d[self.p:self.p + n].decode("utf-8", "replace")
        self.p += n
        return s


def _ws(s):
    if not s:
        return b"\x00"
    b = s.encode("utf-8")
    n, out = len(b), bytearray()
    while True:
        c = n & 0x7F
        n >>= 7
        out.append(c | (0x80 if n else 0))
        if not n:
            break
    return b"\x0b" + bytes(out) + b


def _score(r):
    """one score record -> dict (+ its exact bytes)"""
    start = r.p
    s = {"mode": r.take("<b"), "version": r.take("<i"), "md5": r.string().lower(), "player": r.string(),
         "replay_md5": r.string()}
    s["n300"], s["n100"], s["n50"], s["geki"], s["katu"], s["miss"] = (r.take("<h") for _ in range(6))
    s["score"] = r.take("<i")
    s["combo"] = r.take("<h")
    s["perfect"] = r.take("<?")
    s["mods"] = r.take("<i")
    r.string()
    s["ticks"] = r.take("<q")
    r.take("<i")
    s["online_id"] = r.take("<q")
    if s["mods"] & TP_MOD:
        r.take("<d")
    s["raw"] = bytes(r.d[start:r.p])
    return s


def parse_db(data):
    """scores.db -> (version, [[beatmap md5, [scores]], ...]) - strict: raises on anything odd"""
    r = _R(data)
    version = r.take("<i")
    n = r.take("<i")
    if not 0 <= n < 10_000_000:
        raise ValueError("bad beatmap count")
    blocks = []
    for _ in range(n):
        md5 = r.string().lower()
        k = r.take("<i")
        if not 0 <= k < 100_000:
            raise ValueError("bad score count")
        blocks.append([md5, [_score(r) for _ in range(k)]])
    if r.p != len(data):
        raise ValueError("trailing data")
    return version, blocks


def build_db(version, blocks):
    out = [struct.pack("<ii", version, len(blocks))]
    for md5, scores in blocks:
        out.append(_ws(md5))
        out.append(struct.pack("<i", len(scores)))
        out.extend(s["raw"] for s in scores)
    return b"".join(out)


def read_osr_head(path):
    """header of an .osr (no replay data), incl. the exact timestamp ticks and online score id"""
    with open(path, "rb") as f:
        head = f.read(8192)
        r = _R(head)
        h = {"mode": r.take("<b"), "version": r.take("<i"), "md5": r.string().lower(), "player": r.string(),
             "replay_md5": r.string()}
        h["n300"], h["n100"], h["n50"], h["geki"], h["katu"], h["miss"] = (r.take("<h") for _ in range(6))
        h["score"] = r.take("<i")
        h["combo"] = r.take("<h")
        h["perfect"] = r.take("<?")
        h["mods"] = r.take("<i")
        r.string()                                  # life bar graph
        h["ticks"] = r.take("<q")
        n = r.take("<i")
        f.seek(r.p + n)
        tail = f.read(8)
        h["online_id"] = struct.unpack("<q", tail)[0] if len(tail) == 8 else 0
    return h


def score_from_replay(h):
    """a scores.db record from an .osr header"""
    raw = b"".join([struct.pack("<bi", h["mode"], h["version"]), _ws(h["md5"]), _ws(h["player"]), _ws(h["replay_md5"]),
                    struct.pack("<6h", h["n300"], h["n100"], h["n50"], h["geki"], h["katu"], h["miss"]),
                    struct.pack("<ih?i", h["score"], h["combo"], bool(h["perfect"]), h["mods"]), b"\x00",
                    struct.pack("<qiq", h["ticks"], -1, h["online_id"] or 0)])
    return dict(h, raw=raw)


def _key(s):
    # the same play has the same map, timestamp and score in scores.db and in its .osr
    return f'{s["md5"]}|{s["ticks"]}|{s["score"]}|{s["mode"]}'


def osu_running():
    if os.name != "nt":
        return False
    try:
        out = subprocess.run(["tasklist", "/FI", "IMAGENAME eq osu!.exe", "/NH"], capture_output=True, text=True,
                             timeout=10, creationflags=0x08000000).stdout
        return "osu!.exe" in out
    except Exception:
        return False


def _name_styles(md5, ticks):
    return {"ticks": f"{md5}-{ticks}.osr", "filetime": f"{md5}-{ticks - TICKS_FILETIME}.osr",
            "unix": f"{md5}-{(ticks - TICKS_UNIX) // 10_000_000}.osr"}


def detect_replay_names(stable, blocks):
    """How osu! names the replay files of local scores in Data/r - read off the scores you already have."""
    rdir = os.path.join(stable, "Data", "r")
    try:
        have = set(os.listdir(rdir))
    except OSError:
        return None
    hits, tried = {}, 0
    for md5, scores in blocks:
        for s in scores:
            tried += 1
            for style, name in _name_styles(md5, s["ticks"]).items():
                if name in have:
                    hits[style] = hits.get(style, 0) + 1
            if tried >= 3000:
                break
        if tried >= 3000:
            break
    if not hits:
        return None
    style, n = max(hits.items(), key=lambda kv: kv[1])
    return style if n >= 3 else None


def plan(stable, names, have_map, log=print):
    """What a restore would do. -> report dict; report["_plan"] holds the work (not sent to the page)."""
    db = os.path.join(stable, "scores.db")
    rep = {"ok": False, "stable": stable}
    if not os.path.isfile(db):
        rep["error"] = "no scores.db"
        return rep
    data = open(db, "rb").read()
    version, blocks = parse_db(data)
    existing = {_key(s) for _, sc in blocks for s in sc}
    mine = {n.lower() for n in names} | {s["player"].lower() for _, sc in blocks for s in sc if s["player"]}
    rep.update(ok=True, version=version, now=sum(len(sc) for _, sc in blocks), maps_now=len(blocks),
               db_mtime=os.path.getmtime(db), names=sorted(mine))
    add, seen = [], set(existing)
    cnt = {"replays": 0, "already": 0, "other_player": 0, "lazer": 0, "no_map": 0, "unreadable": 0, "from_replays": 0, "from_old": 0}
    no_map_md5 = set()

    sets = {"already": set(), "other_player": set(), "no_map": set()}

    def consider(s, src, path=None):
        k = _key(s)
        if k in seen:
            if k in existing:
                sets["already"].add(k)
            return
        if s["player"].lower() not in mine:
            sets["other_player"].add(k)
            return
        if not have_map(s["md5"]):
            sets["no_map"].add(k)
            no_map_md5.add(s["md5"])
            return
        seen.add(k)
        add.append((s, path))
        cnt[src] += 1

    old = os.path.join(stable, "scores_old.db")
    if os.path.isfile(old):
        try:
            _, ob = parse_db(open(old, "rb").read())
            for _, sc in ob:
                for s in sc:
                    consider(s, "from_old")
            rep["old_db"] = sum(len(sc) for _, sc in ob)
        except Exception as e:
            rep["old_db_error"] = str(e)
            log(f"scores: scores_old.db not readable: {e}")
    for folder in ("Data/r", "Replays"):
        base = os.path.join(stable, *folder.split("/"))
        if not os.path.isdir(base):
            continue
        for root, _, files in os.walk(base):
            for fn in files:
                if not fn.lower().endswith(".osr"):
                    continue
                p = os.path.join(root, fn)
                try:
                    h = read_osr_head(p)
                except Exception:
                    cnt["unreadable"] += 1
                    continue
                cnt["replays"] += 1
                if h["version"] >= 30000000:
                    cnt["lazer"] += 1
                    continue
                if h["mods"] & TP_MOD:
                    continue
                consider(score_from_replay(h), "from_replays", p)
    cnt.update({k: len(v) for k, v in sets.items()})
    rep.update(cnt, add=len(add), no_map_maps=len(no_map_md5), names_style=detect_replay_names(stable, blocks),
               running=osu_running())
    rep["_plan"] = {"add": add, "db_mtime": rep["db_mtime"]}
    return rep


def apply(stable, plan_, log=print):
    """Backs up scores.db, adds the planned scores, checks the result, puts the replay files where osu! looks."""
    if not plan_.get("add"):
        return {"ok": False, "error": "nothing"}
    if osu_running():
        return {"ok": False, "error": "running"}
    db = os.path.join(stable, "scores.db")
    if abs(os.path.getmtime(db) - plan_["db_mtime"]) > 0.001:
        return {"ok": False, "error": "changed"}          # osu! wrote it since the check - check again
    data = open(db, "rb").read()
    version, blocks = parse_db(data)
    style = detect_replay_names(stable, blocks)            # read off the scores that were already there
    before = sum(len(sc) for _, sc in blocks)
    idx = {md5: sc for md5, sc in blocks}
    for s, _ in plan_["add"]:
        if s["md5"] not in idx:
            idx[s["md5"]] = []
            blocks.append([s["md5"], idx[s["md5"]]])
        idx[s["md5"]].append(s)
    new = build_db(version, blocks)
    v2, b2 = parse_db(new)                                 # read it back before touching the real file
    after = sum(len(sc) for _, sc in b2)
    if v2 != version or after != before + len(plan_["add"]):
        return {"ok": False, "error": "check failed"}
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    backup = os.path.join(stable, f"scores.db.osu-review-backup-{stamp}")
    shutil.copy2(db, backup)
    tmp = db + ".osu-review.tmp"
    with open(tmp, "wb") as f:
        f.write(new)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, db)
    # replay files: osu! opens a local score's replay from Data/r under a fixed name
    copied = 0
    if style:
        rdir = os.path.join(stable, "Data", "r")
        for s, path in plan_["add"]:
            if not path:
                continue
            dst = os.path.join(rdir, _name_styles(s["md5"], s["ticks"])[style])
            if os.path.abspath(path) != os.path.abspath(dst) and not os.path.exists(dst):
                try:
                    shutil.copy2(path, dst)
                    copied += 1
                except OSError:
                    pass
    log(f"scores: added {len(plan_['add'])} scores to scores.db ({before} -> {after}), backup {backup}, {copied} replay files placed")
    return {"ok": True, "added": len(plan_["add"]), "before": before, "after": after, "backup": backup,
            "copied": copied, "style": style}
