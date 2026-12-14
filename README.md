# ASCII Audio Visualizer (Standalone App)

A zero-dependency, offline-capable standalone ASCII audio visualizer & installable PWA with live audio input device selection, tab/system audio capture, drag-and-drop audio file playback, and a built-in Web Audio synthesizer.

## Run Locally

Serve the folder over `localhost` (required by browsers to enumerate audio input devices and install as a standalone PWA):

```bash
cd ascii-audio-visualizer
python3 -m http.server 8080
# Open http://localhost:8080
```

Or with Node.js:

```bash
npx serve .
```

### Install as a Standalone Desktop / Mobile App (PWA)
- **Chrome / Edge / Brave (Desktop)**: Open the app, then click **Install App** in the top-right header (or the install icon in the address bar) to launch it in its own standalone window.
- **macOS Safari**: **File → Add to Dock…**
- **iOS / Android**: Open in Safari/Chrome → **Share → Add to Home Screen** (or **Install app**).

## Audio Input Options
1. **Audio Input (Device Picker)**:
   - Pick any connected microphone, USB audio interface, line-in, Bluetooth headset, or virtual loopback device (such as **BlackHole** on macOS, **VB-Cable** on Windows, or a **PipeWire/PulseAudio Monitor** on Linux).
   - Click **Scan Devices** (or **Start Input**) once to grant browser audio permission and reveal full hardware device names; plugging/unplugging devices updates the list automatically.
   - **Raw Audio** (enabled by default) disables browser echo cancellation, noise suppression, and auto-gain control for clean, uncolored music analysis.
   - **Monitor** routes input audio to your speakers (off by default to prevent microphone feedback).
2. **Tab / System**: Captures audio playing in another browser tab or desktop screen share (make sure to check **"Share tab audio"** / **"Share system audio"** in the browser dialog).
3. **Audio File**: Pick or drag-and-drop MP3, WAV, OGG, FLAC, or M4A files onto the stage with a live seek bar.
4. **Synth**: 4 built-in procedural Web Audio grooves (*Cyber Pulse*, *Ambient Drift*, *Breakbeat 808*, *Chiptune Arp*).

## Shortcuts
| Key | Action |
|---|---|
| `Space` | Start / Stop active audio source |
| `1`–`8` | Switch visualization pattern |
| `T` | Cycle color theme |
| `C` | Cycle glyph character set |
| `F` | Freeze / Resume current frame |
| `M` | Mute / Unmute speaker output |
| `S` | Toggle CRT glow & scanlines |
