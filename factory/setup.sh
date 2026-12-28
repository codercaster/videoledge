#!/bin/bash
# Gets everything make.py needs. Safe to run again.
set -e
cd "$(dirname "$0")"
python3 -c "import kokoro_onnx,soundfile,scipy,cv2,playwright" 2>/dev/null || pip install -q --break-system-packages kokoro-onnx soundfile scipy numpy opencv-python-headless playwright
mkdir -p tts
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f tts/kokoro.onnx ] || curl -fsSL --retry 3 -o tts/kokoro.onnx $B/kokoro-v1.0.onnx
[ -f tts/voices.bin ] || curl -fsSL --retry 3 -o tts/voices.bin $B/voices-v1.0.bin
echo "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5  tts/kokoro.onnx
bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d  tts/voices.bin" | sha256sum -c -
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing"; exit 1; }
echo ready
