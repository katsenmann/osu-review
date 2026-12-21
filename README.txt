osu!review – replay analysis right after every score
====================================================

INSTALL
Easiest: download osu-review-Setup.exe from
  https://github.com/katsenmann/osu-review/releases/latest
and run it (Windows may say "Windows protected your PC": click "More info",
then "Run anyway"). It brings everything it needs, no Python required.
Uninstall: Windows Settings > Apps > osu!review.

THIS ZIP (without installer)
1. Unzip the folder somewhere it can stay (e.g. Documents\osu-review).
2. Double-click "Install.bat" -> desktop shortcut (+ optional autostart).
   Only Python 3 is needed - if it's missing, Install.bat downloads a small
   private copy into this folder.
3. Start osu!review with the shortcut or "Start.bat".
- Remove: "Uninstall.bat" - pick 1 (program only, your scores and settings
  are kept) or 2 (also deletes your scores and settings in
  %APPDATA%\osu-review). Rendered videos are never deleted.

UPDATES
osu!review checks for new versions by itself and shows an "Update now"
button - one click, your scores and settings stay. The tray icon next to the
clock (right-click) can also check for updates or quit osu!review.

HOW IT WORKS
- osu!review runs in the background and watches
    stable:  osu!\Data\r and osu!\Replays (F2 export)
    lazer:   the lazer data folder (every saved score and exports)
- When a new score appears, the analysis opens automatically:
    accuracy, combo, UR, 300/100/50/miss, a timeline of every hit,
    the reason for every miss and slider break, a replay viewer with your
    skin, song and hitsounds, frame-by-frame mode and aim / tablet stats.
- You can also drop .osr files into the window.

THE TABS
- Home:    your form, today's session, what to work on, top plays.
           "Customize" lets you turn cards on/off, drag and resize them.
- Scores:  the miss analyzer (new scores land here automatically).
           Delete a score with the X in the list, the Delete button or the
           Del key - undo within 6 seconds (Ctrl+Z).
- Progress: import all your old replays and see how you improved over
           months and years. Also: download maps you have replays of but
           no longer installed.
- Sessions, Map History, Suggestions: how a play session went, all your
           scores on one map, and ranked maps that fit your skill.
- Studio:  render replays to video with danser-go and our own HUD.
           It has its own render folder: drop the replays you want to
           render into the window while you are in Studio.
- Tablet:  your OpenTabletDriver area live, plus an overall rating of the
           area from all your replays and a suggested size.
- Keyboard: per-key timing, actuation point and rapid trigger.
- Overlay: your plays of the selected map next to osu!'s song select.
- Ctrl+K:  search scores, maps, players, settings and themes.
- Customize (bottom left) changes the look: colours, map background,
  blur, fonts, animations. Themes can be shared as a code.

PP
The client always uses the most exact source it has:
  1. osu! API (optional, needs a free OAuth app - see Settings > pp & data)
  2. tosu, if it was running while you played
  3. osu!lazer's own pp calculator (the same build tosu uses) - downloaded
     automatically in the background the first time (~60 MB)
  4. rosu-pp (built in; older pp formulas, only used as a fallback)

SKINS
- Pick any skin from your osu!\Skins folder above the replay. Hit circles,
  sliders, spinners (old and new style incl. RPM, metre, "spin"/"clear"),
  hit bursts incl. geki/katu, particles, hit lighting, combo bursts, cursor,
  trail and smoke are drawn from the skin, with the skin.ini settings.
- lazer skins: export them as .osk in lazer and unzip into osu!\Skins.

DATA
- Settings and data: %APPDATA%\osu-review     Local port: 127.0.0.1:47290

Made by Katsenmann x Claude
