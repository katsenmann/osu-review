# Changelog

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
