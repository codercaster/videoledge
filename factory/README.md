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
