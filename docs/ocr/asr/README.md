# Waraqa Arabic speech input, native INT4

Keep this directory alongside ../index.html. Serve over HTTPS or localhost with binary gzip files. No external services are contacted during recognition.

The microphone and file picker accept short recordings (0.25–20 seconds, up to 24 MiB per file). The worker loads on first transcription, reuses the model, uses the selected dialect for each recording (Standard Arabic by default) and appends the transcript to the OCR field. The worker expects the exact decompressed lengths of these assets. Update the sizes if replacing either model.

TinyASR upstream source and original weights, GPL-3.0-or-later
https://github.com/dkaraush/tinyasr/tree/39021c5372df3d311c9968583c60331e03ab097b
https://huggingface.co/TelegramMessenger/TinyASR/tree/main/models

The single-thread SIMD web/tinyasr.wasm is gzip-compressed without code changes. See tinyasr-source.zip for the runtime source and web/build.sh for rebuild instructions. The same ar.tzf.gz model supports Standard Arabic and 11 dialects. Silero VAD detects speech, see Silero-LICENSE.txt and https://github.com/snakers4/silero-vad . Optional language detection, paragraph formatting and multithread builds are omitted.

Waraqa integration updated 2026-12-28. Keep all notices and provide corresponding source for the GPLv3 combined demo when redistributing. See ../licenses.html and COPYING.txt.
