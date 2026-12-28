# Videoledge video factory

`library.json` holds every video: number `n`, `id`, `kind` (teach or promo), `status` (ready, scheduled),
`title`, `caption`, `tags`, `sources`, `slot` (Lisbon time), `posts`, and its scenes.

    bash setup.sh                     # packages and voice models
    python3 make.py test id1,id2      # contact sheets: sheet0.jpg, sheet1.jpg, five videos each
    python3 make.py full id1,id2      # ../videos/NN-id.mp4 and .jpg

## Scenes
Four per video. The first is the hook, the last is the payoff. An end card is added.
- `vo`: the spoken line, 5 to 14 words. Spell letters out: "O B S", "P S 5", "H D M I".
- `h`: headline, one or two short lines split by `|`, about 10 characters a line.
- `badge`: short strip under the picture, up to 16 characters, or null. Null for `steps`.
- `w`: the picture. `a` and `b` are its start and end values; numbers glide from a to b.
- `pal`: 0 purple, 1 teal, 2 dark violet, 3 red, 4 blue.
- `cta` (optional): `vo`, `l1`, `l2`, `btn` replace the end card's words.

| w | values |
|---|---|
| person | glasses 1, glare 1 (light in the lenses) to 0, noise 0-1, light 0-1, lamp .5-1 (distance), shadow 0-1, tint -1 orange to 1 blue, wob 1 |
| sync | off: ms between picture and sound, 0 shows IN SYNC |
| clap | none |
| number | t (text such as "1/50", "22", "5600K") or n (counts up; 4 shows "4x", -12 shows "-12") |
| stats | k: -1 all red, 0 dropped, 1 skipped, 2 missed (the OBS stats panel) |
| room | d .12 (near the wall) to .62 |
| meter | db -60 to 0 (level meter and gain knob) |
| wave | clip 1 (clipped waveform) |
| fan | sh 1 (frozen, fast shutter) to 0 (natural blur) |
| hdmi | on 0-1, lock 0-1 (HDCP padlock); a console and a TV |
| atem | usb 0-1, cut 1 (ATEM Mini with four cameras) |
| steps | l: exactly three short words |
| mics | d .35-1 (people apart), m 0-1 (mic distance), x 1 (sound spilling over) |
| file | ext (text), bad 0-1 (broken or playable file) |

New pictures go in `W` in `build/engine.html`: a function `(t, v)` that draws around 0,0 within about 860 x 700.

## After scheduling
`python3 mark.py <id> <Lisbon time> instagram=buffer:<post> tiktok=buffer:<post> youtube=zernio:<post>`

## The plan
Every ready video has a `plan`: the Lisbon time it is meant for. The tracker page shows it, so keep both the same.
- When filling tomorrow, use the videos whose `plan` is tomorrow, at that time. Do not pick others.
- After adding new ready videos, run `python3 plan.py`: it gives each new teaching video the next free time and prints the plan.
- A promo video gets its `plan` by hand, on the first 17:00 with nothing scheduled, drafted or planned.
- On the tracker, write the same time in `reels/<id>` as `plan`, in UTC, such as `2026-12-30T08:30:00Z`. Do this for every new or moved video.

## YouTube
Every YouTube post goes through Zernio, promos too. Buffer's free plan refuses a YouTube post less than 24 hours after its last one. Finished promo reels that are not in library.json live in `videos/promo/<id>.mp4`.

**YouTube title.** Zernio ignores its `title` field: the video title is the first line of `content`. So `content` = title, blank line, then the caption, the closing line and the tags. If the caption starts by repeating the title, drop the repeated part. This is part of every YouTube post.

## Series: 10 Minutes to Air
Animated episodes with the same character, the same on-screen counters and a two-word vote at the end. They have `kind` series and no scenes: `make.py` does not build them. The source of each episode is in `series/epN` (voice.py records, ep.py draws; it needs `build/` with ep.html, the fonts and the logo, and `tts/`). They take a 19:00 slot instead of a teaching video. Do not write a new episode in the daily run: the votes come first.
