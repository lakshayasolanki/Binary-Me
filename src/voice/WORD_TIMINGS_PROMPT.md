# Prompt: word start times for the spoken underline

Give an AI the voice clip (`src/assets/audio/knowledge-park.m4a`) together with the prompt below.
Paste its JSON reply into `src/voice/wordTimings.json`, replacing the file's contents. Nothing else to do:
the curly line then follows the voice. While `words` is empty the line falls back to a fixed 0.32s-per-word pace.

**Which model?** Use one that really listens to audio. Plain text chatbots guess timings and drift.
- Best and free: OpenAI Whisper with word timestamps, e.g. `whisper audio.m4a --word_timestamps True --output_format json`
  (or `whisper-ctranslate2`, `stable-ts`, or WhisperX). Ask any AI to turn that output into the format below.
- Free chat option: Google AI Studio (Gemini), which accepts audio uploads.

---

## The prompt

You are given an audio recording of one person speaking. Transcribe it and give me the start time of every spoken word.

Rules:
1. Listen to the audio itself. Do not guess or evenly space timings.
2. Include every word, in the order spoken, including the name and any word that is stressed or paused on.
3. `start` is the moment, in seconds from the very beginning of the audio, when that word begins to be heard. Use 2 decimals.
4. I do not need end times.
5. Timings must be non-decreasing. Keep punctuation off the words (write `human-made` as is, drop commas and full stops).
6. Reply with ONLY this JSON, no commentary, no code fence:

{"words":[{"w":"I'm","start":0.90},{"w":"Lakshaya","start":1.12}]}

Before replying, check the last word's start is close to the audio's total length, and that no timing jumps backwards.
