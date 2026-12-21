"""Analog (Hall effect / magnetic) keyboards: how deep each key is pressed, live.

Uses the Wooting Analog SDK - an open, vendor-neutral driver API. It comes with Wootility for Wooting
boards; other analog keyboards (Razer analog, NuPhy, DrunkDeer, Keychron HE and more) plug into the same
SDK through the free "Universal Analog Plugin" by AnalogSense. osu!review only talks to the SDK, so every
keyboard the SDK knows works the same way. Nothing is installed or changed by osu!review.
"""
import ctypes
import os
import threading

# osu! keybind name -> HID usage code (what the SDK uses)
_HID = {chr(c): 0x04 + i for i, c in enumerate(range(ord("A"), ord("Z") + 1))}
_HID.update({str(n): 0x1E + (n - 1) for n in range(1, 10)})
_HID.update({"0": 0x27, "D0": 0x27, "Space": 0x2C, "Enter": 0x28, "Tab": 0x2B, "OemMinus": 0x2D, "OemPlus": 0x2E,
             "OemOpenBrackets": 0x2F, "OemCloseBrackets": 0x30, "OemSemicolon": 0x33, "Semicolon": 0x33, "OemQuotes": 0x34,
             "Quote": 0x34, "OemComma": 0x36, "Comma": 0x36, "OemPeriod": 0x37, "Period": 0x37, "OemQuestion": 0x38,
             "Slash": 0x38, "LeftControl": 0xE0, "LeftShift": 0xE1, "LeftAlt": 0xE2, "RightControl": 0xE4,
             "RightShift": 0xE5, "RightAlt": 0xE6, "Left": 0x50, "Right": 0x4F, "Up": 0x52, "Down": 0x51})
_HID.update({f"D{n}": 0x1E + (n - 1) for n in range(1, 10)})


def hid_of(name):
    n = str(name or "").strip()
    return _HID.get(n.upper() if len(n) == 1 else n)


class _DevInfo(ctypes.Structure):
    _fields_ = [("vendor_id", ctypes.c_uint16), ("product_id", ctypes.c_uint16),
                ("manufacturer_name", ctypes.c_char_p), ("device_name", ctypes.c_char_p),
                ("device_id", ctypes.c_uint64), ("device_type", ctypes.c_int)]


class Analog:
    def __init__(self, log=None):
        self.log = log or (lambda *_: None)
        self.lib = None
        self.devices = []
        self.error = None
        self.lock = threading.Lock()
        self._tried = False

    def retry(self):
        """look for the SDK again (e.g. after it was installed while osu!review was running)"""
        with self.lock:
            self._tried = False
            self.error = None
            if not self.lib:
                self.devices = []
            else:
                self.devices = self._devices(self.lib) or self.devices

    @staticmethod
    def _sys_path():
        """PATH as it is now in the registry (the SDK installer adds itself there; our own PATH is from before)"""
        out = []
        try:
            import winreg
            for root, key in ((winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
                              (winreg.HKEY_CURRENT_USER, r"Environment")):
                try:
                    with winreg.OpenKey(root, key) as k:
                        out += os.path.expandvars(winreg.QueryValueEx(k, "Path")[0]).split(";")
                except OSError:
                    pass
        except Exception:
            pass
        return [p for p in out if p]

    def _paths(self):
        import glob
        pf = {os.environ.get("ProgramFiles", r"C:\Program Files"), os.environ.get("ProgramW6432", r"C:\Program Files"), r"C:\Program Files"}
        dirs = []
        for base in pf:
            dirs += glob.glob(os.path.join(base, "*ooting*")) + glob.glob(os.path.join(base, "*ooting*", "*"))
        dirs += [p for p in self._sys_path() + os.environ.get("PATH", "").split(";") if "ooting" in p.lower()]
        out, seen = [], set()
        for name in ("wooting_analog_wrapper.dll", "wooting_analog_sdk.dll"):
            for d in dirs:
                f = os.path.join(d, name)
                if f.lower() not in seen and os.path.isfile(f):
                    seen.add(f.lower())
                    out.append(f)
        return out + ["wooting_analog_wrapper.dll", "wooting_analog_sdk.dll"]

    def start(self):
        """Load the SDK once. Returns True when at least one analog keyboard is connected."""
        import time as _t
        with self.lock:
            if self._tried:
                # not found yet: look again once a minute (SDK installed / keyboard plugged in later)
                if self.lib and not self.devices and _t.time() - getattr(self, "_last", 0) > 60:
                    self._last = _t.time()
                    self.devices = self._devices(self.lib)
                    self.error = None if self.devices else self.error
                if self.lib or _t.time() - getattr(self, "_last", 0) < 60:
                    return bool(self.lib and self.devices)
            self._tried = True
            self._last = _t.time()
            if self.lib:
                self.devices = self._devices(self.lib) or self.devices
                self.error = None if self.devices else "SDK found, but it sees no analog keyboard (plug it in / Wooting plugin missing?)"
                return bool(self.devices)
            if os.name != "nt":
                self.error = "only on Windows"
                return False
            for p in self._paths():
                try:
                    if os.path.isabs(p) and hasattr(os, "add_dll_directory"):
                        try:
                            os.add_dll_directory(os.path.dirname(p))
                        except OSError:
                            pass
                    lib = ctypes.CDLL(p)
                    lib.wooting_analog_initialise
                except (OSError, AttributeError):
                    continue
                try:
                    lib.wooting_analog_initialise.restype = ctypes.c_int
                    lib.wooting_analog_read_analog.restype = ctypes.c_float
                    lib.wooting_analog_read_analog.argtypes = [ctypes.c_ushort]
                    n = lib.wooting_analog_initialise()
                    if n < 0:
                        self.error = f"Analog SDK could not start ({n})"
                        continue
                    try:
                        lib.wooting_analog_set_keycode_mode.argtypes = [ctypes.c_int]
                        lib.wooting_analog_set_keycode_mode(0)          # HID codes
                    except AttributeError:
                        pass
                    self.lib = lib
                    self.path = p
                    self.devices = self._devices(lib) or (["analog keyboard"] * n)
                    if not self.devices:
                        self.error = "SDK found, but it sees no analog keyboard (plug it in / Wooting plugin missing?)"
                    self.log(f"analog keyboard: SDK loaded from {p} - {', '.join(self.devices) or 'no device connected'}")
                    return bool(self.devices)
                except Exception as e:
                    self.error = f"{type(e).__name__}: {e}"
            if not self.error:
                self.error = "Wooting Analog SDK not installed"
            return False

    @staticmethod
    def _devices(lib):
        try:
            f = lib.wooting_analog_get_connected_devices_info
            f.restype = ctypes.c_int
            arr = (ctypes.POINTER(_DevInfo) * 8)()
            n = f(arr, 8)
            out = []
            for i in range(max(0, min(n, 8))):
                d = arr[i].contents
                man = (d.manufacturer_name or b"").decode("utf-8", "replace").strip()
                dev = (d.device_name or b"").decode("utf-8", "replace").strip()
                name = dev if man and dev.lower().startswith(man.lower()) else f"{man} {dev}".strip()
                out.append(name or f"{d.vendor_id:04x}:{d.product_id:04x}")
            return out
        except Exception:
            return []

    def read(self, code):
        """0.0 (up) .. 1.0 (fully down); None when unavailable."""
        lib = self.lib
        if not lib or not code:
            return None
        try:
            v = lib.wooting_analog_read_analog(code)
        except Exception:
            return None
        return v if 0.0 <= v <= 1.0 else None

    def status(self):
        return {"ok": bool(self.lib and self.devices), "devices": self.devices, "sdk": bool(self.lib),
                "error": None if self.lib and self.devices else self.error}
