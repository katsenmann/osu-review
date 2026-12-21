"""Finds osu! installs and maps beatmap MD5 hashes to .osu files (stable + lazer)."""
import hashlib
import json
import os
import re
import threading
import time

from .osr import looks_like_osr
from .osudb import read_osudb


def default_stable_path():
    base = os.environ.get("LOCALAPPDATA")
    if base:
        p = os.path.join(base, "osu!")
        if os.path.isdir(p):
            return p
    return ""


def default_lazer_path():
    appdata = os.environ.get("APPDATA")
    if not appdata:
        return ""
    p = os.path.join(appdata, "osu")
    ini = os.path.join(p, "storage.ini")
    if os.path.isfile(ini):
        try:
            for line in open(ini, encoding="utf-8", errors="replace"):
                m = re.match(r"\s*FullPath\s*=\s*(.+)", line)
                if m and os.path.isdir(m.group(1).strip()):
                    return m.group(1).strip()
        except OSError:
            pass
    return p if os.path.isdir(p) else ""


REWIND_DOWNLOAD = "https://github.com/abstrakt8/rewind/releases/latest"


def default_rewind_exe():
    """Finds an installed Rewind (electron-builder installs per user to %LOCALAPPDATA%\\Programs)."""
    roots = []
    for env in ("LOCALAPPDATA", "ProgramFiles", "ProgramFiles(x86)"):
        b = os.environ.get(env)
        if b:
            roots.append(os.path.join(b, "Programs") if env == "LOCALAPPDATA" else b)
    for root in roots:
        try:
            dirs = [d for d in os.listdir(root) if "rewind" in d.lower()]
        except OSError:
            continue
        for d in dirs:
            folder = os.path.join(root, d)
            try:
                exes = [f for f in os.listdir(folder) if f.lower().endswith(".exe") and "rewind" in f.lower()
                        and "uninstall" not in f.lower()]
            except OSError:
                continue
            if exes:
                return os.path.join(folder, sorted(exes, key=len)[0])
    return ""


def stable_songs_dir(stable):
    if not stable:
        return ""
    try:
        for fn in os.listdir(stable):
            if fn.lower().startswith("osu!.") and fn.lower().endswith(".cfg") and fn.lower() != "osu!.cfg":
                for line in open(os.path.join(stable, fn), encoding="utf-8", errors="replace"):
                    m = re.match(r"\s*BeatmapDirectory\s*=\s*(.+)", line)
                    if m:
                        d = m.group(1).strip()
                        d = d if os.path.isabs(d) else os.path.join(stable, d)
                        if os.path.isdir(d):
                            return d
    except OSError:
        pass
    d = os.path.join(stable, "Songs")
    return d if os.path.isdir(d) else ""


def md5_file(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


class BeatmapIndex:
    """md5 -> path of .osu. Cached on disk so restarts are fast."""

    def __init__(self, cache_file):
        self.cache_file = cache_file
        self.lock = threading.Lock()
        self.stable = {}   # path -> [size, mtime, md5]
        self.lazer = {}    # hashed file path -> md5 or "" (not an .osu)
        self.by_md5 = {}
        self.osudb = {}      # md5 -> path from stable's osu!.db (instant)
        self.on_done = []    # callbacks after a scan finished
        self.status = "none"
        self.secs = 0
        self.busy = False
        try:
            data = json.load(open(cache_file, encoding="utf-8"))
            self.stable = data.get("stable", {})
            self.lazer = data.get("lazer", {})
        except Exception:
            pass
        self._rebuild_lookup()

    def _rebuild_lookup(self):
        m = {}
        for p, v in self.lazer.items():
            if v:
                m[v] = p
        for p, v in self.stable.items():
            m[v[2]] = p  # stable wins (has background images next to it)
        self.by_md5 = m

    def save(self):
        tmp = self.cache_file + ".tmp"
        with self.lock:
            json.dump({"stable": self.stable, "lazer": self.lazer}, open(tmp, "w", encoding="utf-8"))
        os.replace(tmp, self.cache_file)

    def scan(self, songs_dir, lazer_dir, notify=True):
        if self.busy:
            return
        self.busy = True
        try:
            t0 = time.time()
            n_new = 0
            if songs_dir and os.path.isdir(songs_dir):
                self.status = "stable"
                db = os.path.join(os.path.dirname(songs_dir.rstrip("/\\")), "osu!.db")
                if os.path.isfile(db):
                    self.osudb = read_osudb(db, songs_dir)
                seen = set()
                for root, _dirs, files in os.walk(songs_dir):
                    for fn in files:
                        if not fn.lower().endswith(".osu"):
                            continue
                        p = os.path.join(root, fn)
                        seen.add(p)
                        try:
                            st = os.stat(p)
                        except OSError:
                            continue
                        old = self.stable.get(p)
                        if old and old[0] == st.st_size and old[1] == int(st.st_mtime):
                            continue
                        try:
                            self.stable[p] = [st.st_size, int(st.st_mtime), md5_file(p)]
                            n_new += 1
                        except OSError:
                            pass
                for p in list(self.stable):
                    if p not in seen:
                        del self.stable[p]
                self._rebuild_lookup()   # stable maps usable right away, lazer keeps indexing
                if n_new:
                    self.save()
            files_dir = os.path.join(lazer_dir, "files") if lazer_dir else ""
            if files_dir and os.path.isdir(files_dir):
                self.status = "lazer"
                for root, _dirs, files in os.walk(files_dir):
                    for fn in files:
                        p = os.path.join(root, fn)
                        if p in self.lazer:
                            continue
                        v = self._sniff_osu(p)
                        self.lazer[p] = v
                        n_new += 1
                        if v and v not in self.by_md5:
                            self.by_md5[v] = p   # usable immediately
                        if n_new % 20000 == 0:
                            self.save()
            self._rebuild_lookup()
            if n_new:
                self.save()
            self.status = "done"
            self.secs = round(time.time() - t0, 1)
        finally:
            self.busy = False
        for cb in (list(self.on_done) if notify else []):
            try:
                cb()
            except Exception:
                pass

    @staticmethod
    def _sniff_osu(p):
        try:
            with open(p, "rb") as f:
                head = f.read(64)
            h = head.lstrip(b"\xef\xbb\xbf").lstrip()
            if h.startswith(b"osu file format"):
                return md5_file(p)
        except OSError:
            pass
        return ""

    def add_lazer_file(self, p):
        if p not in self.lazer:
            v = self._sniff_osu(p)
            self.lazer[p] = v
            if v and v not in self.by_md5:
                self.by_md5[v] = p

    def find(self, md5):
        p = self.by_md5.get(md5)
        if p and os.path.isfile(p):
            return p
        p = self.osudb.get(md5)
        if p and os.path.isfile(p):
            return p
        return None


class LazerFilesWatcher:
    """Watches lazer's hashed files/ store for new replays (and new .osu files).

    On Windows a background thread gets told by the system which files appear (ReadDirectoryChangesW),
    so a new replay is seen right away and nothing has to walk the ~65 000 folders of the store.
    A full walk still runs once at the start and then every few minutes as a safety net.
    Files lazer still has open are retried instead of being forgotten."""

    FULL_EVERY = 300

    def __init__(self, lazer_dir):
        self.files_dir = os.path.join(lazer_dir, "files") if lazer_dir else ""
        self.dir_mtimes = {}
        self.known = set()
        self.primed = False
        self.retry = {}                 # path -> tries (file was locked / half written)
        self.hot = set()                # files reported by the change thread
        self.hot_lock = threading.Lock()
        self.live = False               # change thread running
        self.last_full = 0.0
        if os.name == "nt" and self.files_dir and os.path.isdir(self.files_dir):
            threading.Thread(target=self._changes, daemon=True, name="lazer-files").start()

    def _changes(self):
        import ctypes
        from ctypes import wintypes
        k = ctypes.windll.kernel32
        k.CreateFileW.restype = wintypes.HANDLE
        h = k.CreateFileW(self.files_dir, 0x0001, 0x1 | 0x2 | 0x4, None, 3, 0x02000000, None)  # LIST_DIRECTORY, share all, BACKUP_SEMANTICS
        if not h or h == wintypes.HANDLE(-1).value:
            return
        buf = ctypes.create_string_buffer(64 * 1024)
        got = wintypes.DWORD()
        self.live = True
        try:
            while True:
                ok = k.ReadDirectoryChangesW(h, buf, len(buf), True, 0x1 | 0x10, ctypes.byref(got), None, None)  # FILE_NAME | LAST_WRITE
                if not ok:
                    break
                n = got.value
                if not n:                # buffer overflow: let the next poll walk everything
                    self.last_full = 0
                    continue
                off, found = 0, []
                while True:
                    nxt = int.from_bytes(buf.raw[off:off + 4], "little")
                    action = int.from_bytes(buf.raw[off + 4:off + 8], "little")
                    ln = int.from_bytes(buf.raw[off + 8:off + 12], "little")
                    name = buf.raw[off + 12:off + 12 + ln].decode("utf-16-le", "replace")
                    if action in (1, 3, 5):          # added, modified, renamed (new name)
                        found.append(os.path.join(self.files_dir, name))
                    if not nxt:
                        break
                    off += nxt
                with self.hot_lock:
                    self.hot.update(found)
        except Exception:
            pass
        finally:
            self.live = False
            k.CloseHandle(h)

    def _subdirs(self):
        out = []
        try:
            for a in os.scandir(self.files_dir):
                if a.is_dir():
                    for b in os.scandir(a.path):
                        if b.is_dir():
                            out.append(b.path)
        except OSError:
            pass
        return out

    def _check(self, p, new_replays, new_other):
        try:
            if not os.path.isfile(p):
                return
            with open(p, "rb") as f:
                head = f.read(48)
        except OSError:
            self.retry[p] = self.retry.get(p, 0) + 1       # lazer still writing it: try again next poll
            if self.retry[p] > 60:
                self.retry.pop(p, None)
            return
        self.retry.pop(p, None)
        if len(head) < 48 and self.retry.get(p, 0) < 5:
            self.retry[p] = self.retry.get(p, 0) + 1
            return
        self.known.add(p)
        if looks_like_osr(head):
            new_replays.append(p)
        else:
            new_other.append(p)

    def poll(self):
        """Returns (new replay paths, other new files)."""
        if not self.files_dir or not os.path.isdir(self.files_dir):
            return [], []
        new_replays, new_other = [], []
        for p in list(self.retry):
            self._check(p, new_replays, new_other)
        with self.hot_lock:
            hot, self.hot = self.hot, set()
        full = not self.primed or not self.live or time.time() - self.last_full > self.FULL_EVERY
        if full:
            self.last_full = time.time()
            for d in self._subdirs():
                try:
                    mt = os.stat(d).st_mtime
                except OSError:
                    continue
                if self.dir_mtimes.get(d) == mt:
                    continue
                self.dir_mtimes[d] = mt
                try:
                    names = os.listdir(d)
                except OSError:
                    continue
                for fn in names:
                    p = os.path.join(d, fn)
                    if p in self.known or p in self.retry:
                        continue
                    if not self.primed:
                        try:
                            recent = time.time() - os.path.getmtime(p) < 1800
                        except OSError:
                            recent = False
                        if not recent:       # older files are known already; recent ones may be a replay we missed
                            self.known.add(p)
                            continue
                        self._check(p, new_replays, new_other)
                        continue
                    self._check(p, new_replays, new_other)
            self.primed = True
        # files the system reported - also the ones that appeared while the first walk was still running
        # (a replay saved right after the app started used to slip through between walk and change thread)
        for p in hot:
            if p not in self.known and p not in self.retry and os.path.isfile(p):
                self._check(p, new_replays, new_other)
        return new_replays, new_other

    def rescan(self):
        """Walk everything again on the next poll (e.g. a lazer score screen showed up but no replay arrived)."""
        self.last_full = 0
        self.dir_mtimes.clear()


class FolderWatcher:
    """Watches a plain folder for new *.osr files."""

    def __init__(self, folder):
        self.folder = folder
        self.known = None

    def poll(self):
        if not self.folder or not os.path.isdir(self.folder):
            return []
        try:
            names = {n for n in os.listdir(self.folder) if n.lower().endswith(".osr")}
        except OSError:
            return []
        if self.known is None:
            self.known = names
            return []
        new = names - self.known
        self.known |= new
        return [os.path.join(self.folder, n) for n in sorted(new)]
