"""Which keyboard are you tapping on, and what are your osu! keys - even when tosu isn't running.

Keyboards: Windows Raw Input tells for every key press which physical device sent it. osu!review only
counts presses of your two osu! keys per device (plus a "last used" time per device) - it never stores
which other keys you type. Names come from the device itself (HID product string) or its VID/PID.

Keys: tosu sends your osu! keybinds while it runs; the last ones are remembered in keybinds.json.
Without them, osu! stable's own config (osu!.<user>.cfg: keyOsuLeft / keyOsuRight) is read.
"""
import ctypes
import glob
import json
import os
import re
import threading
import time

# vendor ids of keyboards that are (or are mostly) Hall effect / analog
HE_VENDORS = {0x31E3: "Wooting", 0x19F5: "NuPhy", 0x352D: "DrunkDeer", 0x3434: "Keychron", 0x1532: "Razer",
              0x373B: "MelGeek", 0x342D: "Madlions", 0x3151: "Lemokey", 0x320F: "Glorious", 0x36A7: "Monsgeek"}
HE_NAME = re.compile(r"\bHE\b|hall|magnetic|analog|wooting|rapid ?trigger|huntsman (v3|v2 analog|mini analog)|drunkdeer|60he|80he|apex pro", re.I)
VENDORS = {0x046D: "Logitech", 0x1532: "Razer", 0x1B1C: "Corsair", 0x0951: "HyperX", 0x03F0: "HyperX", 0x1038: "SteelSeries",
           0x258A: "Generic", 0x05AC: "Apple", 0x045E: "Microsoft", 0x0B05: "ASUS", 0x17EF: "Lenovo", 0x3434: "Keychron",
           0x320F: "Glorious", 0x0C45: "Generic", 0x04D9: "Generic", 0x1A2C: "Generic", 0x24AE: "Rapoo", 0x2EA8: "Ducky",
           0x04F2: "Chicony", 0x413C: "Dell", 0x093A: "Generic", 0x31E3: "Wooting", 0x19F5: "NuPhy", 0x352D: "DrunkDeer",
           0x3554: "Generic", 0x05E3: "Generic", 0x1EA7: "Generic", 0x0416: "Generic", 0x0603: "Generic"}


# ---------------------------------------------------------------- remembered / stable keybinds
class Binds:
    def __init__(self, data_dir, stable_dir=lambda: ""):
        self.file = os.path.join(data_dir, "keybinds.json")
        self.stable_dir = stable_dir
        try:
            self.saved = json.load(open(self.file, encoding="utf-8"))
        except Exception:
            self.saved = {}

    def note(self, binds, client=None, src="tosu"):
        """called with tosu's keybinds whenever they arrive (or with keys learned while playing)"""
        b = {k: binds.get(k) for k in ("k1", "k2") if binds.get(k)}
        if len(b) != 2:
            return
        key = client or "osu"
        if self.saved.get(key, {}).get("k1") == b["k1"] and self.saved.get(key, {}).get("k2") == b["k2"]:
            if self.saved.get("last") == key:
                return
        if src == "learned" and self.saved.get(key, {}).get("src", "tosu") == "tosu" and key != "lazer":
            return                                    # tosu knows stable's keys for sure - don't overwrite them with a guess
        self.saved[key] = dict(b, at=round(time.time()), src=src)
        self.saved["last"] = key
        try:
            with open(self.file, "w", encoding="utf-8") as f:
                json.dump(self.saved, f)
        except OSError:
            pass

    def stable_cfg(self):
        d = self.stable_dir() or ""
        user = os.environ.get("USERNAME", "")
        files = [os.path.join(d, f"osu!.{user}.cfg")] if user else []
        files += sorted(glob.glob(os.path.join(d, "osu!.*.cfg")), key=lambda f: -os.path.getmtime(f))
        for fn in files:
            try:
                txt = open(fn, encoding="utf-8", errors="replace").read()
            except OSError:
                continue
            m1 = re.search(r"^keyOsuLeft\s*=\s*(\S+)", txt, re.M)
            m2 = re.search(r"^keyOsuRight\s*=\s*(\S+)", txt, re.M)
            if m1 and m2:
                return {"k1": m1.group(1), "k2": m2.group(1)}
        return None

    def get(self, live=None, client=None):
        """-> (binds, source)"""
        if live and live.get("k1") and live.get("k2"):
            return {"k1": live["k1"], "k2": live["k2"]}, "tosu"
        last = self.saved.get(client) if client in self.saved else self.saved.get(self.saved.get("last") or "")
        if isinstance(last, dict) and last.get("k1"):
            return {"k1": last["k1"], "k2": last["k2"]}, "learned" if last.get("src") == "learned" else "saved"
        if client != "lazer":
            s = self.stable_cfg()
            if s:
                return s, "stable-cfg"
        return {"k1": "Z", "k2": "X"}, "default"


# ---------------------------------------------------------------- raw input: which keyboard
WM_INPUT = 0x00FF
RIM_TYPEKEYBOARD = 1
RIDEV_INPUTSINK = 0x00000100
RIDEV_DEVNOTIFY = 0x00002000
RID_INPUT = 0x10000003
RIDI_DEVICENAME = 0x20000007
HWND_MESSAGE = -3


class RAWINPUTDEVICE(ctypes.Structure):
    _fields_ = [("usUsagePage", ctypes.c_ushort), ("usUsage", ctypes.c_ushort), ("dwFlags", ctypes.c_uint), ("hwndTarget", ctypes.c_void_p)]


class RAWINPUTHEADER(ctypes.Structure):
    _fields_ = [("dwType", ctypes.c_uint), ("dwSize", ctypes.c_uint), ("hDevice", ctypes.c_void_p), ("wParam", ctypes.c_void_p)]


class RAWKEYBOARD(ctypes.Structure):
    _fields_ = [("MakeCode", ctypes.c_ushort), ("Flags", ctypes.c_ushort), ("Reserved", ctypes.c_ushort),
                ("VKey", ctypes.c_ushort), ("Message", ctypes.c_uint), ("ExtraInformation", ctypes.c_ulong)]


class RAWINPUT(ctypes.Structure):
    _fields_ = [("header", RAWINPUTHEADER), ("keyboard", RAWKEYBOARD)]


_POS = {}
for _r, _row in enumerate(("1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM")):
    for _c, _ch in enumerate(_row):
        _POS[ord(_ch)] = _c + _r * .3


def vk_name(vk):
    from core.keycheck import VK_NAMES
    if 0x41 <= vk <= 0x5A or 0x30 <= vk <= 0x39:
        return chr(vk)
    for n, v in VK_NAMES.items():
        if v == vk and not n.startswith("Oem"):
            return n
    return None


class KeyboardWatch:
    """Remembers per physical keyboard: when it was last used and how often your osu! keys were pressed on it."""

    def __init__(self, data_dir, get_vks, log=None, playing=lambda: False, on_learn=None):
        self.file = os.path.join(data_dir, "keyboards.json")
        self.get_vks = get_vks            # -> {"K1": vk, "K2": vk}
        self.log = log or (lambda *_: None)
        self.lock = threading.Lock()
        self.names = {}                   # hDevice -> device key
        try:
            self.db = json.load(open(self.file, encoding="utf-8"))
        except Exception:
            self.db = {}
        self.db.setdefault("devices", {})
        self.last = None                  # device key of the last osu!-key press
        self.last_at = 0
        self.vks = {}
        self.ok = False
        self.error = None
        self.dirty = False
        self.playing = playing            # -> True while a map runs and osu! is the window in front
        self.on_learn = on_learn
        self.in_play = False
        self.vk_count = {}                # presses per key while a map runs (only counts, no order) - to learn K1/K2

    def _learn(self):
        """the two keys you press by far the most while playing are your osu! keys (lazer: tosu can't read them)"""
        tot = sum(self.vk_count.values())
        if tot < 150:
            return
        top = sorted(self.vk_count.items(), key=lambda kv: -kv[1])[:2]
        self.vk_count = {}
        if len(top) < 2 or (top[0][1] + top[1][1]) < .85 * tot or top[1][1] < .08 * tot:
            return                        # singletapping or unclear - keep what we know
        a, b = sorted((v for v, _n in top), key=lambda v: _POS.get(v, v))
        na, nb = vk_name(a), vk_name(b)
        if na and nb and self.on_learn:
            self.on_learn({"k1": na, "k2": nb})

    def start(self):
        if os.name == "nt":
            threading.Thread(target=self._run, daemon=True, name="kbdetect").start()
        else:
            self.error = "only on Windows"
        return self

    # -- device names
    def _info(self, h):
        u = ctypes.WinDLL("user32")
        n = ctypes.c_uint(0)
        u.GetRawInputDeviceInfoW(ctypes.c_void_p(h), RIDI_DEVICENAME, None, ctypes.byref(n))
        if not n.value:
            return None
        buf = ctypes.create_unicode_buffer(n.value + 1)
        u.GetRawInputDeviceInfoW(ctypes.c_void_p(h), RIDI_DEVICENAME, buf, ctypes.byref(n))
        path = buf.value
        m = re.search(r"VID_([0-9A-F]{4})&PID_([0-9A-F]{4})", path, re.I)
        vid, pid = (int(m.group(1), 16), int(m.group(2), 16)) if m else (0, 0)
        prod = manu = ""
        try:
            k32, hid = ctypes.WinDLL("kernel32"), ctypes.WinDLL("hid")
            k32.CreateFileW.restype = ctypes.c_void_p
            fh = k32.CreateFileW(path, 0, 3, None, 3, 0, None)
            if fh and fh != ctypes.c_void_p(-1).value:
                b = ctypes.create_unicode_buffer(128)
                if hid.HidD_GetProductString(ctypes.c_void_p(fh), b, 256):
                    prod = b.value.strip()
                b2 = ctypes.create_unicode_buffer(128)
                if hid.HidD_GetManufacturerString(ctypes.c_void_p(fh), b2, 256):
                    manu = b2.value.strip()
                k32.CloseHandle(ctypes.c_void_p(fh))
        except Exception:
            pass
        if not vid and not prod:
            kind = "virtual" if "ROOT" in path.upper() or not path else "unknown"
            return {"key": "other:" + kind, "name": "Built-in / remote keyboard" if kind == "virtual" else "Keyboard", "vid": 0, "pid": 0}
        name = prod or f"{VENDORS.get(vid, 'Keyboard')} {vid:04X}:{pid:04X}"
        if manu and manu.lower().split()[0] not in name.lower() and len(manu) < 30:
            name = f"{manu} {name}"
        return {"key": f"{vid:04X}:{pid:04X}", "name": name, "vid": vid, "pid": pid}

    def _dev(self, h):
        k = self.names.get(h)
        if k is None and not h:
            k = self.names[h] = "other:soft"
            with self.lock:
                self.db["devices"].setdefault(k, {"K1": 0, "K2": 0}).update(name="Software / remote input", vid=0, pid=0)
        if k is None:
            info = self._info(h) or {"key": "other:unknown", "name": "Keyboard", "vid": 0, "pid": 0}
            k = info["key"]
            self.names[h] = k
            with self.lock:
                d = self.db["devices"].setdefault(k, {"K1": 0, "K2": 0})
                d.update(name=info["name"], vid=info["vid"], pid=info["pid"])
        return k

    def _on_key(self, h, vk, up):
        try:
            k = self._dev(h)
        except Exception:
            return
        now = time.time()
        with self.lock:
            d = self.db["devices"].setdefault(k, {"K1": 0, "K2": 0})
            d["seen"] = round(now)
            if not up and self.in_play:
                self.vk_count[vk] = self.vk_count.get(vk, 0) + 1
            if not up:
                for key, v in self.vks.items():
                    if v and v == vk:
                        d[key] = d.get(key, 0) + 1
                        d["osu"] = round(now, 2)
                        self.last, self.last_at = k, now
                        self.dirty = True

    def _run(self):
        try:
            u = ctypes.WinDLL("user32")
            k32 = ctypes.WinDLL("kernel32")
            WNDPROC = ctypes.WINFUNCTYPE(ctypes.c_ssize_t, ctypes.c_void_p, ctypes.c_uint, ctypes.c_size_t, ctypes.c_ssize_t)
            u.DefWindowProcW.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_size_t, ctypes.c_ssize_t]
            u.DefWindowProcW.restype = ctypes.c_ssize_t
            u.GetRawInputData.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_void_p, ctypes.POINTER(ctypes.c_uint), ctypes.c_uint]
            u.GetRawInputData.restype = ctypes.c_uint
            hsize = ctypes.sizeof(RAWINPUTHEADER)

            def proc(hwnd, msg, wp, lp):
                if msg == WM_INPUT:
                    sz = ctypes.c_uint(ctypes.sizeof(RAWINPUT))
                    ri = RAWINPUT()
                    if u.GetRawInputData(ctypes.c_void_p(lp), RID_INPUT, ctypes.c_void_p(ctypes.addressof(ri)), ctypes.byref(sz), hsize) not in (0xFFFFFFFF, -1, 0) \
                            and ri.header.dwType == RIM_TYPEKEYBOARD:
                        self._on_key(ri.header.hDevice, ri.keyboard.VKey, bool(ri.keyboard.Flags & 1))
                return u.DefWindowProcW(hwnd, msg, wp, lp)

            self._proc = WNDPROC(proc)

            class WNDCLASS(ctypes.Structure):
                _fields_ = [("style", ctypes.c_uint), ("lpfnWndProc", WNDPROC), ("cbClsExtra", ctypes.c_int), ("cbWndExtra", ctypes.c_int),
                            ("hInstance", ctypes.c_void_p), ("hIcon", ctypes.c_void_p), ("hCursor", ctypes.c_void_p),
                            ("hbrBackground", ctypes.c_void_p), ("lpszMenuName", ctypes.c_wchar_p), ("lpszClassName", ctypes.c_wchar_p)]
            k32.GetModuleHandleW.restype = ctypes.c_void_p
            wc = WNDCLASS(lpfnWndProc=self._proc, hInstance=k32.GetModuleHandleW(None), lpszClassName="osureviewKbd")
            u.RegisterClassW(ctypes.byref(wc))
            u.CreateWindowExW.restype = ctypes.c_void_p
            u.CreateWindowExW.argtypes = [ctypes.c_uint, ctypes.c_wchar_p, ctypes.c_wchar_p, ctypes.c_uint, ctypes.c_int, ctypes.c_int,
                                          ctypes.c_int, ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p]
            hwnd = u.CreateWindowExW(0, "osureviewKbd", "", 0, 0, 0, 0, 0, ctypes.c_void_p(HWND_MESSAGE), None, wc.hInstance, None)
            rid = RAWINPUTDEVICE(1, 6, RIDEV_INPUTSINK, hwnd)
            if not u.RegisterRawInputDevices(ctypes.byref(rid), 1, ctypes.sizeof(rid)):
                self.error = "raw input not available"
                return
            self.ok = True
            try:
                self.vks = self.get_vks() or {}
            except Exception:
                pass
            self.log("keyboard detect: raw input running")
            u.SetTimer(ctypes.c_void_p(hwnd), 1, 1000, None)
            import ctypes.wintypes as W
            msg = W.MSG()
            last_save = time.time()
            u.GetMessageW.argtypes = [ctypes.POINTER(W.MSG), ctypes.c_void_p, ctypes.c_uint, ctypes.c_uint]
            u.TranslateMessage.argtypes = u.DispatchMessageW.argtypes = [ctypes.POINTER(W.MSG)]
            u.SetTimer.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_uint, ctypes.c_void_p]
            while u.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
                if msg.message == 0x0113:          # WM_TIMER: refresh keys, learn them, save now and then
                    try:
                        self.in_play = bool(self.playing())
                        with self.lock:
                            self._learn()
                        self.vks = self.get_vks() or {}
                    except Exception:
                        pass
                    if self.dirty and time.time() - last_save > 20:
                        self.save()
                        last_save = time.time()
                    continue
                u.TranslateMessage(ctypes.byref(msg))
                u.DispatchMessageW(ctypes.byref(msg))
        except Exception as e:
            self.error = f"{type(e).__name__}: {e}"
            self.log("keyboard detect: " + self.error)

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

    @staticmethod
    def is_he(d, analog_names=()):
        n = d.get("name") or ""
        if d.get("vid") == 0x31E3 or HE_NAME.search(n):
            return True
        return any(a and (a.lower() in n.lower() or n.lower() in a.lower()) for a in analog_names)

    def state(self, analog_names=()):
        now = time.time()
        with self.lock:
            devs = []
            for k, d in self.db["devices"].items():
                tot = d.get("K1", 0) + d.get("K2", 0)
                devs.append({"id": k, "name": d.get("name") or "Keyboard", "vid": d.get("vid", 0), "pid": d.get("pid", 0),
                             "K1": d.get("K1", 0), "K2": d.get("K2", 0), "osu_presses": tot,
                             "seen": d.get("seen"), "osu": d.get("osu"), "he": self.is_he(d, analog_names)})
            last, last_at = self.last, self.last_at
        devs.sort(key=lambda d: -(d["osu"] or 0))
        main = max(devs, key=lambda d: d["osu_presses"], default=None)
        cur = next((d for d in devs if d["id"] == last), None)
        if cur is None and devs and devs[0]["osu"]:
            cur = devs[0]
        return {"ok": self.ok, "error": self.error, "devices": devs, "current": cur and cur["id"],
                "current_live": bool(cur and now - last_at < 10 and cur["id"] == last),
                "main": main and main["osu_presses"] and main["id"]}
