# Videoledge video factory

One entry per video in `specs.py`, one caption per video in `captions.py`.

- `python3 make.py test [ids]` draws contact sheets.
- `python3 make.py full [ids]` renders `out/*.mp4`.

Run it from this folder. The voice models (`kokoro.onnx`, `voices.bin`, from the
kokoro-onnx GitHub releases) go in `../reel/tts/`.
Python packages: kokoro-onnx, soundfile, scipy, numpy, playwright, opencv-python-headless. Also needs ffmpeg.
