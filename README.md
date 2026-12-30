<p align="center">
  <img src="docs/img/logo.svg" width="84" alt="osu!review logo">
</p>

<h1 align="center">osu!review</h1>

<p align="center">
  <b>Know why you missed.</b><br>
  Free replay analyzer for <b>osu!stable</b> and <b>osu!lazer</b> – every miss explained right after you play,<br>
  your progress over the years, and a studio to render replays as video.
</p>

<p align="center">
  <a href="https://github.com/katsenmann/osu-review/releases/latest"><img src="https://img.shields.io/github/v/release/katsenmann/osu-review?style=for-the-badge&color=ff5fa2&label=version" alt="latest version"></a>
  <a href="https://github.com/katsenmann/osu-review/releases"><img src="https://img.shields.io/github/downloads/katsenmann/osu-review/total?style=for-the-badge&color=b07cff" alt="downloads"></a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-1e1927?style=for-the-badge" alt="Windows 10 and 11">
</p>

<p align="center">
  <a href="https://github.com/katsenmann/osu-review/releases/latest/download/osu-review-Setup.exe"><b>⬇ Download for Windows</b></a>
  &nbsp;·&nbsp; <a href="https://katsenmann.github.io/osu-review/">Website</a>
  &nbsp;·&nbsp; <a href="CHANGELOG.md">What's new</a>
  &nbsp;·&nbsp; <a href="https://github.com/katsenmann/osu-review/issues">Report a bug</a>
</p>

<p align="center">
  <img src="docs/img/start.jpg" alt="osu!review start screen" width="920">
</p>

osu!review runs quietly in the background. As soon as you finish a score, the analysis opens by itself – no uploading, no waiting, everything stays on your PC.

> **New in v1.1.0:** a new interface, a start screen like in osu!, a music player, interface sounds and your skin's cursor. [See everything that changed](CHANGELOG.md)

---

## Feels like osu!

<img src="docs/img/home.jpg" alt="Home with your latest play" width="100%">

- **Start screen** with a logo that moves to your music. **Esc** always goes one step back.
- **Music player** – the songs of your maps, on every page. Mouse wheel or Alt + wheel sets the volume; it pauses while you play or watch a replay.
- **Your skin** – use its cursor and its menu sounds in the app.
- **New or Classic** – dock at the bottom or sidebar on the left, switch any time in Settings.

## Every score, explained

<img src="docs/img/analysis.jpg" alt="Misses with reasons" width="100%">

- **Miss reasons** – every miss and slider break with its cause (clicked off target, note lock, too early/late, slider end…), replayed with osu!'s own rules.
- **Timeline** of every hit, hit error and unstable rate – click to jump there in the replay.
- **Streams & jumps** – stamina curve, alternation, over/undershoot by distance and direction, and your stream and jump limits.
- **Difficulty graph** – how hard each part of the map is, for aim and speed, right in the timeline.
- **What to learn from the play** – the patterns that cost you the most.

## Watch it back, frame by frame

<img src="docs/img/replay.jpg" alt="Replay viewer" width="100%">

- Your **skin, the song and hitsounds**, frame-by-frame, cursor path, aim lens, jump to the next miss.
- **Big view** with live panels: aim on your last jumps, cursor speed, your pen on the tablet, hit timing, key overlay.
- **Your plays on this map** – every score you ever set on it, side by side, with what changed.

## Your progress over the years

<img src="docs/img/progress.jpg" alt="Progress over time" width="100%">

- **Import all your old replays at once** – osu!stable's `Data/r` and `Replays`, osu!lazer's file store or any folder.
- Accuracy, UR, misses, aim, pp and stars **per month, quarter or year**, and how your miss reasons changed.
- Every old play **opens like a new one**, with the full analysis.
- **Missing maps** – replays of maps you deleted? Download them all back into your Songs folder, or export a collection for osu!Collector.

## Sessions and map history

<img src="docs/img/session.jpg" alt="Session Review" width="100%">

- **Session Review** – warm-up, peak, when you start getting tired, best and worst plays.
- **Map History** – all your scores on one map: then vs. now, misses per part of the song, two replays on top of each other.
- **When you play best** – time of day, weekday and warm-up.

## Render it

<img src="docs/img/studio.jpg" alt="Studio" width="100%">

- Turn any replay into a video with danser-go: **HUD with pp counter and key overlay**, motion blur, up to 4K and 480 FPS.
- See the result live while you change skin, HUD and volume.

## And more

| | |
|---|---|
| 🖊️ **Tablet & area** | Your OpenTabletDriver area live, report rate, and an overall rating of your area from all your replays. |
| ⌨️ **Keyboard** | Per-key timing, chatter and stream speed – on analog keyboards also actuation point and rapid trigger, to about 0.05 mm. |
| ✨ **Map Suggestions** | Ranked maps that fit your skill, with the pp you'd get at your usual accuracy and a one-click download. |
| 🖥️ **Song-select overlay** | Your local plays of the selected map next to osu!'s song select – in-game via tosu, in OBS or as a small window. Hides while you play. |
| 👤 **Profile** | Your rank and pp over time, built up live while you play – no API key needed. |
| 📈 **Live pp** | From tosu or osu!lazer's own calculator. An osu! API key is optional (only for the official value). |
| 🎨 **Make it yours** | Arrange the Home screen (turn cards on/off, drag, resize), themes, map backgrounds, fonts, Ctrl+K command bar. |

> [!NOTE]
> **Fair play:** osu!review works with your replays *after* you played. It never plays, aims or clicks for you and gives no in-game advantage. The overlay only shows your own past plays at song select and hides as soon as a map starts.

---

## Install

**You need:** Windows 10 or 11 and osu! (stable and/or lazer). Nothing else – no Python, no account, no admin rights.

1. **Download** [**osu-review-Setup.exe**](https://github.com/katsenmann/osu-review/releases/latest/download/osu-review-Setup.exe) (about 12 MB). If your browser asks, choose **Keep**.
2. **Open it.** Windows will most likely say *"Windows protected your PC"* – click **More info**, then **Run anyway**.
   <sub>osu!review is a free hobby project and isn't signed with a paid certificate, so Windows doesn't know it yet. The whole source code is right here.</sub>
3. **Click through the setup.** Choose a desktop shortcut and, best, *start with Windows* – then it's always ready when you play.
4. **Play osu! as usual.** When you finish a score, the analysis opens by itself.

osu!review finds your osu! folders on its own. If it ever doesn't, set them in **Settings → osu! folders**.

<details>
<summary><b>Good to know</b></summary>

- **It lives next to the clock.** Look for the osu!review icon in the tray (maybe behind the **^**). Right-click it to open, check for updates or quit. Closing the window doesn't stop it – *Quit* does.
- **Updates** – osu!review looks for new versions by itself and shows a notice. Click **Update now** and it installs itself; your scores and settings stay.
- **Failed plays:** osu! doesn't keep a replay when you fail. In stable press **F2** on the fail screen (or turn on *Save failed plays automatically* in Settings); in lazer click the save button. The analysis goes up to the point where you failed.
- **tosu is built in** – downloaded once and run quietly in the background for live pp. Already running your own tosu? Then that one is used.
- **Tablet stats** need [OpenTabletDriver](https://opentabletdriver.net/). Everything else works without it.
- **Uninstall:** Windows **Settings → Apps → osu!review → Uninstall**. It asks whether to keep your analysed scores.

</details>

<details>
<summary><b>Something's not right?</b></summary>

| Problem | What to do |
|---|---|
| Windows blocks the setup | Click **More info → Run anyway**. Some antivirus programs are extra careful with new programs – allow it there too. |
| Nothing opens after a score | Is osu!review running? Check the tray next to the clock, then **Settings → osu! folders**. |
| The window stays empty or grey | Start osu!review again from the Start menu. It needs Microsoft's [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/), which is part of Windows 10/11. |
| Anything else | [Open an issue](https://github.com/katsenmann/osu-review/issues) and attach `log.txt` and `window.log` from `%APPDATA%\osu-review` (paste that into the Explorer address bar). |

</details>

<details>
<summary><b>Without installer (ZIP, for advanced users)</b></summary>

1. Download `osu-review-<version>.zip` from [Releases](https://github.com/katsenmann/osu-review/releases/latest) and unzip it somewhere it can stay.
2. Run `Install.bat` – desktop shortcut and optional autostart. If Python 3 is missing, a small private copy is downloaded into the folder.
3. Remove it again with `Uninstall.bat` (1 = keep scores and settings, 2 = delete everything).

</details>

## Data & privacy

Everything stays on your PC: scores and settings live in `%APPDATA%\osu-review`, and the app only listens on `127.0.0.1:47290` for its own window. Online it only checks GitHub for new versions, downloads the tools it needs (tosu, Node.js and the pp calculators, danser-go for videos) – each checked against its published checksum – and, when you ask for it, maps from public beatmap mirrors and the osu-pps map list. With an osu! API key set up, it also talks to the osu! API; the secret is stored encrypted for your Windows account. **No telemetry.**

## Thanks to

[danser-go](https://github.com/Wieku/danser-go) · [rosu-pp](https://github.com/MaxOhn/rosu-pp) · [tosu](https://github.com/tosuapp/tosu) · [OpenTabletDriver](https://github.com/OpenTabletDriver/OpenTabletDriver) · [osu-pps](https://osu-pps.com) · the beatmap mirrors catboy.best, nerinyan, osu.direct and hinamizawa · Yousniff (Progress page) · the osu! team

---

<p align="center"><sub>Made by Katsenmann x Claude · not affiliated with ppy / osu!</sub></p>
