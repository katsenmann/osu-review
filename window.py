"""osu!review - native program window.

Shows the app in its own desktop window (Windows: WebView2 / Edge engine, macOS: WebKit,
Linux: GTK/Qt) - no browser, no tabs, no address bar. The analysis part (app.py) keeps
running in the background; closing this window only closes the window.

Started by app.py with the app's own small Python (see core/shell.py), never by hand.
"""
import json
import os
import socket
import sys
import threading
import time
import urllib.request

PORT = 47290
LOCK_PORT = 47291           # second instance check: whoever can bind this port is the window
HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = "osu!review"
ICON = os.path.join(HERE, "web", "icon.ico")
BASE = f"http://127.0.0.1:{PORT}"


def data_dir():
    if os.name == "nt":
        return os.path.join(os.environ.get("APPDATA", HERE), "osu-review")
    return os.path.join(HERE, "data")


def api(path, body=None, timeout=2.0):
    req = urllib.request.Request(BASE + path, data=None if body is None else json.dumps(body).encode(),
                                 method="GET" if body is None else "POST")
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read() or b"{}")


def log(msg):
    try:
        with open(os.path.join(data_dir(), "window.log"), "a", encoding="utf-8") as f:
            f.write(time.strftime("%H:%M:%S ") + msg + "\n")
    except OSError:
        pass


def set_windows_identity():
    """Own taskbar entry + icon instead of grouping under Python."""
    if os.name != "nt":
        return
    try:
        import ctypes
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("osureview.app")
    except Exception:
        pass


def set_native_icon(win):
    if os.name != "nt" or not os.path.isfile(ICON):
        return
    try:
        from System.Drawing import Icon  # pythonnet, comes with pywebview on Windows
        win.native.Icon = Icon(ICON)
    except Exception as e:
        log(f"icon: {e}")


def on_ui(win, fn):
    """Runs fn on the window's UI thread without waiting for it (Windows); elsewhere directly."""
    if os.name != "nt":
        return fn()
    try:
        from System import Action  # pythonnet

        def run():
            try:
                fn()
            except Exception as e:
                log(f"ui task: {e}")
        win.native.BeginInvoke(Action(run))
    except Exception as e:
        log(f"ui task not queued: {e}")


def raise_native(win, js=None):
    """Runs on the UI thread (Windows): jump to a score and bring the window to the front."""
    from System.Windows.Forms import FormWindowState
    f = win.native
    if js:
        try:
            f.browser.webview.CoreWebView2.ExecuteScriptAsync(js)
        except Exception as e:
            log(f"raise js: {e}")
    if f.WindowState == FormWindowState.Minimized:
        f.WindowState = FormWindowState.Normal
    f.Show()
    f.TopMost = True
    f.Activate()
    f.TopMost = False


def raise_window(win):
    try:
        win.restore()
        win.show()
        win.on_top = True
        time.sleep(0.15)
        win.on_top = False
    except Exception as e:
        log(f"raise: {e}")


def has_webview2():
    if os.name != "nt":
        return True
    try:
        import winreg
        key = r"Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
        for root, base in ((winreg.HKEY_LOCAL_MACHINE, "SOFTWARE\\WOW6432Node\\"), (winreg.HKEY_LOCAL_MACHINE, "SOFTWARE\\"),
                           (winreg.HKEY_CURRENT_USER, "Software\\")):
            try:
                with winreg.OpenKey(root, base + key) as k:
                    v = winreg.QueryValueEx(k, "pv")[0]
                    if v and v != "0.0.0.0":
                        return True
            except OSError:
                pass
        return False
    except Exception:
        return True


def watch_webview(win):
    """Logs WebView2 engine crashes and reloads the page when only the page process died."""
    if os.name != "nt":
        return
    try:
        core = win.native.browser.webview.CoreWebView2
    except Exception as e:
        log(f"crash watch unavailable: {e}")
        return

    def failed(sender, args):
        try:
            kind = str(args.ProcessFailedKind)
        except Exception:
            kind = "?"
        extra = ""
        for attr in ("Reason", "ExitCode", "ProcessDescription"):
            try:
                extra += f" {attr}={getattr(args, attr)}"
            except Exception:
                pass
        log(f"WebView2 process failed: {kind}{extra}")
        try:
            api("/api/clientlog/line", {"msg": f"window engine: {kind}{extra}"}, timeout=1)
        except Exception:
            pass
        if "Render" in kind or "Frame" in kind or "Gpu" in kind or "Utility" in kind:
            try:
                sender.Reload()
                log("page reloaded after engine failure")
            except Exception as e:
                log(f"reload failed: {e}")

    try:
        core.ProcessFailed += failed
        log("crash watch on")
    except Exception as e:
        log(f"crash watch failed: {e}")


class Frame:
    """Windows: no separate title bar - the page fills the window up to the top edge and draws its own
    buttons (web/frame.js). It stays a normal window underneath: snapping, shadow, resizing and animations work."""
    WM_NCCALCSIZE, WM_SIZE, WM_CLOSE, WM_NCLBUTTONDOWN = 0x83, 0x05, 0x10, 0xA1

    def __init__(self):
        self.on = False
        self.max = False
        self.hwnd = 0
        self._keep = []            # window procedures must stay alive as long as the window
        self.flag = os.path.join(data_dir(), "window-frame.try")

    def wanted(self):
        if os.name != "nt" or sys.getwindowsversion().major < 10:
            return False
        if os.path.exists(self.flag):      # the last start with it never got to the page -> normal title bar this time
            log("frame: last start did not finish, using the normal title bar once")
            self.done()
            return False
        try:
            return bool(api("/api/status")["cfg"].get("win_frame", True))
        except Exception:
            return False

    def done(self):
        try:
            os.remove(self.flag)
        except OSError:
            pass

    def install(self, win):
        """UI thread only."""
        import ctypes
        from ctypes import wintypes as w
        u = ctypes.WinDLL("user32")
        LRESULT = ctypes.c_ssize_t
        PROC = ctypes.WINFUNCTYPE(LRESULT, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
        u.SetWindowLongPtrW.argtypes, u.SetWindowLongPtrW.restype = [w.HWND, ctypes.c_int, PROC], ctypes.c_void_p
        u.CallWindowProcW.argtypes, u.CallWindowProcW.restype = [ctypes.c_void_p, w.HWND, w.UINT, w.WPARAM, w.LPARAM], LRESULT
        u.SetWindowPos.argtypes = [w.HWND, w.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, w.UINT]
        u.PostMessageW.argtypes = [w.HWND, w.UINT, w.WPARAM, w.LPARAM]
        for n in ("IsZoomed", "GetDpiForWindow"):
            getattr(u, n).argtypes = [w.HWND]
        u.ShowWindow.argtypes = [w.HWND, ctypes.c_int]
        hwnd = int(win.native.Handle.ToInt64())
        if hwnd == self.hwnd:
            return
        old = {}

        def proc(h, msg, wp, lp):
            if msg == self.WM_NCCALCSIZE and wp and lp:
                rc = ctypes.cast(lp, ctypes.POINTER(w.RECT)).contents
                top = rc.top
                u.CallWindowProcW(old["p"], h, msg, wp, lp)
                if u.IsZoomed(h):          # a maximized window sticks out of the screen by its border
                    dpi = u.GetDpiForWindow(h) or 96
                    top += u.GetSystemMetricsForDpi(33, dpi) + u.GetSystemMetricsForDpi(92, dpi)
                rc.top = top
                return 0
            if msg == self.WM_SIZE:
                self.max = wp == 2
            return u.CallWindowProcW(old["p"], h, msg, wp, lp)

        cb = PROC(proc)
        self._keep.append((cb, old))
        u.GetWindowLongPtrW.argtypes, u.GetWindowLongPtrW.restype = [w.HWND, ctypes.c_int], ctypes.c_void_p
        old["p"] = u.GetWindowLongPtrW(hwnd, -4)
        u.SetWindowLongPtrW(hwnd, -4, cb)
        u.SetWindowPos(hwnd, None, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0004 | 0x0010 | 0x0020)   # recalculate the frame
        self.u, self.hwnd, self.max, self.on = u, hwnd, bool(u.IsZoomed(hwnd)), True
        log("frame: on")

    def act(self, win, what):
        u, h = getattr(self, "u", None), self.hwnd
        if not self.on or not u:
            return
        if what == "min":
            on_ui(win, lambda: u.ShowWindow(h, 6))
        elif what == "max":
            on_ui(win, lambda: u.ShowWindow(h, 9 if u.IsZoomed(h) else 3))
        elif what == "close":
            u.PostMessageW(h, self.WM_CLOSE, 0, 0)
        elif what in ("move", "top"):
            def go():
                if u.GetAsyncKeyState(1) & 0x8000:           # still held down
                    u.ReleaseCapture()
                    u.PostMessageW(h, self.WM_NCLBUTTONDOWN, 2 if what == "move" else 12, 0)
            on_ui(win, go)


def mini_main():
    """Small extra window with the song-select overlay (Settings -> Overlay -> mini window)."""
    log(f"overlay window start (pid {os.getpid()})")
    try:
        import faulthandler
        faulthandler.enable(open(os.path.join(data_dir(), "window.log"), "a", encoding="utf-8"))
    except Exception:
        pass
    lock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        if os.name == "nt":
            lock.setsockopt(socket.SOL_SOCKET, getattr(socket, "SO_EXCLUSIVEADDRUSE", 0), 1)
        lock.bind(("127.0.0.1", LOCK_PORT + 1))
        lock.listen(1)
    except OSError as e:
        log(f"overlay window: already open ({e})")
        return 0
    try:
        return _mini_run()
    except Exception as e:
        import traceback
        log("overlay window failed: " + traceback.format_exc())
        return 1


def _mini_run():
    import webview
    pos = {}
    try:
        pos = api("/api/overlay/winpos") or {}
    except Exception:
        pass
    kw = {}
    if pos.get("x") is not None and pos.get("y") is not None:
        kw = {"x": int(pos["x"]), "y": int(pos["y"])}
    win = webview.create_window("osu!review overlay", BASE + "/overlay?mode=window",
                                width=int(pos.get("w") or 320), height=int(pos.get("h") or 300),
                                min_size=(200, 100), background_color="#0e0b14", on_top="--top" in sys.argv, **kw)

    # remember where the window was (values come with the events - no calls into the window from here)
    geo = {"x": kw.get("x"), "y": kw.get("y"), "w": int(pos.get("w") or 320), "h": int(pos.get("h") or 300)}

    def moved(x, y):
        geo["x"], geo["y"] = x, y

    def resized(w, h):
        geo["w"], geo["h"] = w, h

    try:
        win.events.moved += moved
        win.events.resized += resized
    except Exception:
        pass

    def shown():
        log("overlay window shown")
        threading.Timer(1.5, lambda: on_ui(win, lambda: set_native_icon(win))).start()
    win.events.shown += shown
    store = os.path.join(data_dir(), "window-mini")
    os.makedirs(store, exist_ok=True)
    try:
        webview.start(private_mode=False, storage_path=store)
    except TypeError:
        webview.start()
    log("overlay window closed")
    if geo["x"] is not None:
        try:
            api("/api/overlay/winpos", dict(geo), timeout=2)
        except Exception:
            pass
    return 0


def main():
    if "--mini" in sys.argv:
        set_windows_identity()
        return mini_main()
    try:
        import faulthandler
        faulthandler.enable(open(os.path.join(data_dir(), "window.log"), "a", encoding="utf-8"))
    except Exception:
        pass
    log(f"window start (pid {os.getpid()}, {sys.executable})")
    # if the window hangs before the page has loaded, write where it is stuck into window.log
    try:
        import faulthandler
        faulthandler.dump_traceback_later(20, repeat=True, file=open(os.path.join(data_dir(), "window.log"), "a", encoding="utf-8"))
    except Exception:
        pass
    set_windows_identity()
    if not has_webview2():
        log("WebView2 runtime not installed")
        return 4
    lock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        if os.name == "nt":
            lock.setsockopt(socket.SOL_SOCKET, getattr(socket, "SO_EXCLUSIVEADDRUSE", 0), 1)
        lock.bind(("127.0.0.1", LOCK_PORT))
        lock.listen(1)
    except OSError:
        # window already open -> ask it to come to the front
        try:
            api("/api/shell/show", {"hash": sys.argv[1] if len(sys.argv) > 1 else ""})
        except Exception:
            pass
        return 0

    import webview  # pywebview

    frame = Frame()
    use_frame = frame.wanted()

    class Bridge:                       # what the page may ask of its window
        def win(self, what="state"):
            if what != "state":
                frame.act(win, str(what))
            return {"frame": frame.on, "max": frame.max}

    start_hash = sys.argv[1] if len(sys.argv) > 1 else ""
    win = webview.create_window(TITLE, BASE + "/?shell=1" + (start_hash or ""), width=1440, height=920,
                                min_size=(1000, 640), background_color="#0e0e14", text_select=True, js_api=Bridge())

    def poll():
        # app.py tells the window when it should come to the front (new score, second start)
        while True:
            time.sleep(0.7)
            try:
                r = api("/api/shell/poll", {"pid": os.getpid()})
            except Exception:
                continue
            if r.get("show"):
                # like the icon: on Windows only queue the work on the UI thread, never wait for it
                # (waiting from this thread could freeze the window when a new score came in)
                js = f"location.hash={json.dumps(r['hash'].lstrip('#'))}" if r.get("hash") else None
                if os.name == "nt":
                    on_ui(win, lambda js=js: raise_native(win, js))
                else:
                    if js:
                        try:
                            win.evaluate_js(js)
                        except Exception:
                            pass
                    raise_window(win)
            if r.get("quit"):
                try:
                    win.destroy()
                except Exception:
                    os._exit(0)

    def on_shown():
        # Never touch win.native from this thread: pywebview waits on the UI thread while this
        # handler runs, and a direct WinForms call from here waits for the UI thread too ->
        # the window froze grey ("not responding"). BeginInvoke queues the work and returns.
        log("window shown")
        if use_frame:
            try:
                with open(frame.flag, "w") as f:
                    f.write("1")
            except OSError:
                pass

            def put():
                frame.install(win)
                win.native.HandleCreated += lambda s, e: on_ui(win, lambda: frame.install(win))
            on_ui(win, put)
        threading.Timer(1.5, lambda: on_ui(win, lambda: (set_native_icon(win), watch_webview(win)))).start()
        threading.Thread(target=poll, daemon=True).start()

    def on_loaded():
        try:
            import faulthandler
            faulthandler.cancel_dump_traceback_later()
        except Exception:
            pass
        if not getattr(on_loaded, "done", False):
            on_loaded.done = True
            log("page loaded")
            threading.Timer(3, frame.done).start()

    win.events.shown += on_shown
    win.events.loaded += on_loaded
    store = os.path.join(data_dir(), "window-data")
    os.makedirs(store, exist_ok=True)
    try:
        webview.start(private_mode=False, storage_path=store, icon=ICON if os.name != "nt" else None)
    except TypeError:
        webview.start(private_mode=False, storage_path=store)
    log("window closed by the user")
    try:
        api("/api/shell/closed", {"pid": os.getpid()}, timeout=3)
    except Exception:
        pass
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:
        import traceback
        log(traceback.format_exc())
        sys.exit(3)
