**VocalTune Studio**

- **Project:**: A lightweight browser-based vocal recording studio with effect controls and AI-assisted lyrics generation.
- **Location:**: `c:/Users/utsav/Downloads/vocaltune-studio`

**What It Does**
- **Record**: Captures audio from the user's microphone (MediaRecorder API).
- **Visualize**: Shows a live waveform while recording using the Web Audio API.
- **Effects**: Apply pitch detune, reverb, delay, distortion, and a simple "robotic" ring-mod-like effect to recorded audio and play back processed audio.
- **AI Lyrics**: Uses Google Gemini (via `@google/genai`) to generate short lyric lines from a given topic and mood.

**Quick Start**
- **Install dependencies**:

```
npm install
```

- **Run dev server**:

```
npm run dev
```

- **Build for production**:

```
npm run build
```

- **Preview production build**:

```
npm run preview
```

Notes:
- The app uses Vite. If you need the Gemini API to work locally, set `GEMINI_API_KEY` in your environment (see `vite.config.ts`). Example `.env` file at project root:

```
GEMINI_API_KEY=your_api_key_here
```

**Files of Interest**
- `App.tsx`: Main app component. Handles recording, playback and state.
- `components/Visualizer.tsx`: Canvas-based waveform visualizer while recording.
- `components/EffectControls.tsx`: UI to control effects values.
- `components/LyricsGenerator.tsx`: UI to request AI lyrics.
- `services/geminiService.ts`: Wrapper around `@google/genai` to generate lyrics.
- `utils/audioProcessor.ts`: Web Audio helpers to apply effects and play processed audio.
- `constants.ts` / `types.ts`: App constants and TypeScript types.

**Environment & Permissions**
- Microphone access is required. The browser will prompt for permission on first recording attempt.
- Gemini API requires a valid API key. Without it, lyric generation will return an error message.

**Detailed Function & Component Explanations**

**`App.tsx`**
- **startRecording()**: Requests microphone access via `navigator.mediaDevices.getUserMedia({ audio: true })`, creates a `MediaRecorder`, collects audio chunks, and transitions the UI state to `RECORDING`.
- **stopRecording()**: Calls `.stop()` on the active `MediaRecorder`. The `onstop` handler composes the recorded `Blob`, sets `audioBlob` and `audioUrl`, and updates the recorder state to `READY`.
- **togglePlayback()**: Plays or stops the processed audio. If starting, it decodes the recorded `Blob` to an `AudioBuffer` with `AudioContext.decodeAudioData` and calls `playAudioWithEffects` (from `utils/audioProcessor`) with the currently configured effects; it sets `isPlaying` and provides a callback to be notified when playback ends.
- **resetRecording()**: Stops playback, clears blobs/URLs and returns state to `IDLE`.

UI Components used in `App.tsx`:
- `Visualizer` receives `stream` and `isRecording` props to show live waveform while recording.
- `EffectControls` receives `effects` and `setEffects` to let users tweak effect parameters.
- `LyricsGenerator` provides AI lyric generation UI.

**`utils/audioProcessor.ts`**
- **getAudioContext()**: Singleton accessor for `AudioContext`. Ensures the context is resumed if suspended.
- **createImpulseResponse(duration, decay, reverse)** (internal): Generates an `AudioBuffer` containing a synthetic impulse response used by the `ConvolverNode` to simulate reverb. It fills two channels with noise and exponential decay.
- **makeDistortionCurve(amount)** (internal): Creates a Float32Array curve used by a `WaveShaperNode` to produce analog-like distortion. The function maps input x -> shaped output based on `amount`.
- **playAudioWithEffects(audioBuffer, effects, onEnded)**: Core playback + effect chain. Steps:
  - Stops any previously playing source.
  - Creates a new `AudioBufferSourceNode` and sets `detune` for pitch shifting (note: this detune changes playback rate and is not formant-preserving pitch correction).
  - Optionally applies a "robotic" ring-mod-style modulation (a simplified AM/ring mod approach using an oscillator connected to a Gain/Modulator).
  - Optionally applies distortion via `WaveShaperNode` using `makeDistortionCurve`.
  - Adds a Delay path with feedback if `effects.delay > 0`.
  - Adds a Reverb `ConvolverNode` with `createImpulseResponse` and mixes dry/wet according to `effects.reverb`.
  - Connects a master `GainNode` to `ctx.destination` and starts playback. Calls `onEnded()` when the source ends.
- **stopAudio()**: Stops and clears the currently active `AudioBufferSourceNode`.

Limitations / Notes about audio processing:
- The pitch control uses `AudioBufferSourceNode.detune`; this alters playback rate and may change duration and timbre. It is not a full pitch-shift algorithm with formant preservation.
- The robotic effect is a simple amplitude-modulation/ring-mod approximation and may make vocals unintelligible if used at high depth.
- Reverb is synthesized with a generated impulse response (noise + decay) rather than a recorded IR.

**`services/geminiService.ts`**
- **generateLyrics(topic, mood)**: Calls `GoogleGenAI`'s `models.generateContent` with a prompt that asks Gemini to return a JSON array of strings. It attempts to parse `response.text` as JSON and returns the string array. On error, it returns fallback error lines and logs details to console.

Important: `generateLyrics` expects that the API returns JSON text. If the model responds in a different format, parsing may fail.

**`components/EffectControls.tsx`**
- Renders sliders and a toggle for the `AudioEffects` fields: `pitch`, `reverb`, `delay`, `distortion`, `robotic`.
- **handleChange(key, value)**: A small helper that calls `setEffects(prev => ({ ...prev, [key]: value }))` to update the parent state.

**`components/Visualizer.tsx`**
- Creates a `canvas` and a Web Audio `AnalyserNode` sourced from a `MediaStream` to draw the waveform in real time while recording.
- The effect is purely visual and does not affect the recorded audio flow.

**`components/LyricsGenerator.tsx`**
- Manages `topic`, `mood`, `lyrics`, and `loading` state.
- **handleGenerate()**: Calls `generateLyrics(topic, mood)` and sets `lyrics` to the returned lines.

**Types & Constants**
- `types.ts` defines `AudioEffects`, `RecorderState` and `LyricLine` interfaces used across the app.
- `constants.ts` contains `DEFAULT_EFFECTS`, `SAMPLE_RATE`, and `MAX_RECORDING_TIME_MS`.

**Security & Privacy**
- Microphone audio is only used locally in the browser; it is not uploaded except when you explicitly call the Gemini service (lyrics generation). The Gemini call only sends the textual prompt.

**Troubleshooting**
- If microphone access fails: ensure the site is served over `https` (or `localhost`) and that the browser has permission. Check browser console for errors.
- If lyric generation fails: ensure `GEMINI_API_KEY` is set and valid (see `vite.config.ts`). Watch console for the `Gemini Error` logs.

**Next Steps / Suggestions**
- Add UI to preview and tweak the impulse response parameters for custom reverb.
- Replace detune-based pitch with a real-time pitch-shifting library (e.g., using granular techniques or a WebAudio DSP library) for formant-preserving pitch correction.
- Cache generated IR buffers and reusable audio nodes to reduce CPU overhead.

If you'd like, I can:
- run the dev server and verify the app loads locally,
- add a `.env.example` file and a small CONTRIBUTING note,
- or create small unit tests / type-check scripts.

---
Created by an automated repo analysis. File: `README.md`
<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/temp/1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
