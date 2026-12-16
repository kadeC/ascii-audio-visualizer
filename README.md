# ASCII Audio Visualizer

A multiplatform installable ASCII audio visualizer featuring live audio input device selection, native desktop/tab audio capture, drag-and-drop audio file playback, 4 built-in procedural synth grooves, 9 reactive patterns (including Ferrofluid and X-Y Oscilloscope), and 8 color themes.

Available as:
- **Native Desktop App** (Electron) for **macOS** (`.dmg` / `.zip`, Apple Silicon & Intel), **Windows** (`.exe` NSIS installer & portable), and **Linux** (`.AppImage` & `.deb`)
- **Installable Web App / PWA** (zero external dependencies, works offline on desktop, iOS, and Android)

---

## Install Prebuilt Desktop Installers (GitHub Releases)

1. Open the **Releases** page (or run the **Build & Release Multiplatform Installers** workflow in the **Actions** tab, or push a version tag such as `v1.0.0`).
2. Download the installer for your OS:
   - **macOS**: `ASCII-Audio-Visualizer-*-mac-arm64.dmg` (Apple Silicon) or `x64.dmg` (Intel)
     > Because automated builds are unsigned, on first launch right-click the app → **Open** (or allow it in **System Settings → Privacy & Security**).
   - **Windows**: `ASCII-Audio-Visualizer-*-win-x64.exe` (NSIS installer or portable executable)
   - **Linux**: `ASCII-Audio-Visualizer-*-linux-x64.AppImage` or `.deb`

---

## Run or Build Locally (Desktop)

Requires Node.js 20+:

```bash
npm install
npm start            # Launch the desktop app locally
```

Build native installers for your current OS:

```bash
npm run dist:mac     # macOS .dmg + .zip (arm64 & x64)
npm run dist:win     # Windows NSIS installer + portable .exe
npm run dist:linux   # Linux .AppImage + .deb
```

### Trigger Automated Multi-OS Release Builds
Push a semver tag to build macOS, Windows, and Linux installers automatically via GitHub Actions and publish them as a GitHub Release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

You can also trigger a build manually anytime from **Actions → Build & Release Multiplatform Installers → Run workflow**.

---

## Run or Install as a Web App / PWA (Web, iOS, Android)

Zero build step required — serve the repository root over HTTP/HTTPS (or enable **GitHub Pages** from `main / (root)`):

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

- **Chrome / Edge / Brave**: Click **Install App** in the header (or the install icon in the address bar).
- **macOS Safari**: **File → Add to Dock…**
- **iOS / Android**: **Share → Add to Home Screen** (or **Install app**).

---

## Audio Input Options
1. **Audio Input (Device Picker)**:
   - Pick any connected microphone, USB audio interface, line-in, Bluetooth headset, or virtual loopback device (**BlackHole** on macOS, **VB-Cable** on Windows, **PipeWire/PulseAudio Monitor** on Linux).
   - Click **Scan Devices** or **Start Input** once to grant permission and populate full hardware names; hot-plugging updates the list automatically.
   - **Raw Audio** (enabled by default) disables echo cancellation, noise suppression, and auto-gain for clean music analysis.
   - **Monitor** routes input audio to your speakers (off by default to prevent microphone feedback).
2. **Desktop Audio / Tab Audio**:
   - In the **Desktop App**, captures live OS desktop audio directly via native loopback (Windows & macOS 13+).
   - In the **Web/PWA**, captures audio playing in any browser tab or screen share.
3. **Audio File**: Pick or drag-and-drop MP3, WAV, OGG, FLAC, or M4A files onto the stage with live seeking.
4. **Synth**: 4 built-in procedural Web Audio grooves (*Cyber Pulse*, *Ambient Drift*, *Breakbeat 808*, *Chiptune Arp*).

## Keyboard Shortcuts
| Key | Action |
|---|---|
| `Space` | Start / Stop active audio source |
| `1`–`9` | Switch visualization pattern |
| `X` | Toggle Oscilloscope Y-T / X-Y mode |
| `T` | Cycle color theme |
| `C` | Cycle glyph character set |
| `F` | Freeze / Resume current frame |
| `M` | Mute / Unmute speaker output |
| `S` | Toggle CRT glow & scanlines |
