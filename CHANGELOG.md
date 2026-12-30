# Changelog

## v1.1.1 – bug fixes

Fixes for v1.1.0. Coming from v1.0.0? You get everything new from v1.1.0 with this update too.

### Fixed
- **Music player** – pressing play stopped again right away while osu! was in a map. Now it plays when you press play. It still pauses by itself when you start a map or a replay.
- **Classic interface** – the dark strip at the top edge is gone, your background runs all the way up. The music player stays visible in small windows.
- **White and very light accent colours** – text and icons on buttons are dark now, so you can read them.

## v1.1.0 – new look, start screen and music

Already have osu!review? Click **Update now** in the app – your scores and settings stay. Close and reopen the window once afterwards to get the new title bar.

### New
- **New interface** – a dock at the bottom instead of the sidebar, a cleaner Home with your latest play in front, and every page redrawn in the same style. It's the new default. Prefer the old one? **Settings → Interface → Classic**, and your scores, colours and settings stay the same.
- **Start screen** – osu!review now opens with its logo and a small menu, like osu! does. The ring around the logo moves to your music. It's skipped when the window opens for a new score, and you can turn it off.
- **Esc goes back** – one step at a time, like in osu!: open panel → page → Home → start screen. A click on the logo also takes you back.
- **Music player** – the songs of your maps, in the top bar. Music keeps playing while you switch pages, and pauses by itself while you play a map or watch a replay. Volume like in osu!: **mouse wheel** on the start screen, **Alt + mouse wheel** anywhere else. It never starts by itself unless you turn that on.
- **Interface sounds** – for hovering, clicking, switches and sliders. Use osu!review's own sounds, the ones from your osu! skin, or none.
- **Skin cursor** – use the cursor of your osu! skin inside the app, any skin and any size (Settings → Interface).
- **Settings slide in from the left** – everything in one place, with search. Changes are saved right away, no save button.
- **Difficulty graph** – the timeline of a score can show how hard each part of the map is, for aim and speed.
- **Window without the grey title bar** – your background runs up to the top edge. It stays a normal Windows window, and you can switch this off in Settings → Interface.

### Better
- **Studio** – tidier layout: preview on the left, options in tabs on the right, and a seek bar without miss markers.
- **Overlay** – the preview now shows a real song select with your own maps.
- Home remembers its own card layout for each interface.

### Fixed
- Big View stayed empty and the replay kept growing on displays scaled above 100 %.
- The window could keep showing an old page after an update or a lost connection.
- Parts of the page sometimes failed to load at startup when many requests came in at once.
- Settings are saved safely even with many quick changes. If the settings file is ever damaged, the last good copy is used instead of starting from zero.
- A score without a tablet card left half of the row empty.
- **Security:** a prepared overlay design could run code in the overlay preview. Designs are now checked, and the preview only accepts messages from osu!review itself.

## v1.0.0 – first full release

Everything since v1.0.0-beta.5. Update from the app with **Update now**, or download the setup below – your scores and settings stay.

### New
- **Progress over the years** – import all your old replays at once (osu!stable `Data/r` and `Replays`, osu!lazer's file store or any folder), pick which player names are you, and see accuracy, UR, misses, aim, pp and stars per month, quarter or year – plus how your miss reasons changed. Every old play opens like a normal score, and there's a searchable list of all your plays.
- **Missing maps** – maps you have replays of but no longer installed: download them all into your Songs folder (without video, from public beatmap mirrors) and the replays are analysed again by themselves – or export them as a `collection.db` for osu!Collector.
- **osu! local scores** – puts scores that are missing from osu!'s Local leaderboard back, from your replays (scores.db is backed up first).
- **Session Review** – every play session at a glance: warm-up, peak, when you start getting tired, best and worst plays.
- **Map History** – all your scores on one map: progression, then vs. now, misses per part of the song, and two replays on top of each other.
- **Your plays on this map** – a card next to the Tablet card in every score, with all your plays on that map and what changed.
- **Map Suggestions** – ranked maps that fit your skill, from your own library or new ones, with pp at 95/98/100 % and at your usual accuracy, and a download button.
- **Keyboard page** – per-key timing and stats; for analog keyboards the actuation point and rapid trigger are measured to about 0.05 mm.
- **Profile page** – your osu! profile and rank over time.
- **Home is yours** – Customize: turn cards on or off, drag them anywhere, resize them, the others make room. Pick which four numbers the Quick Overview shows.
- **New design** – new sidebar and page headers, glass cards, Customize as a centered window with live preview, saved themes, accent colour from the map picture, your own background image, fonts and animations.

### Better
- Rendering videos with the HUD is much faster and needs far less RAM (only the parts of the screen that have HUD elements are sent to the encoder).

### Fixed
- Plays show the real time they were played.
- Replays saved right after osu!review restarted (e.g. after an update) are no longer missed.
- No more 0 pp when tosu sends a broken value – the pp calculator steps in.
- The page reloads once by itself if a script failed to load during an update.
