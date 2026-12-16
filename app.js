(() => {
  'use strict';

  // ==========================================================================
  // 1. CATALOGS: PATTERNS, THEMES, CHARACTER SETS
  // ==========================================================================
  const PATTERNS = [
    { id: 'spectrum',  name: 'Spectrum',     short: '1' },
    { id: 'waveform',  name: 'Oscilloscope', short: '2' },
    { id: 'radial',    name: 'Radial Vortex',short: '3' },
    { id: 'terrain',   name: 'Terrain',      short: '4' },
    { id: 'matrix',    name: 'Matrix Rain',  short: '5' },
    { id: 'plasma',    name: 'Plasma Field', short: '6' },
    { id: 'lissajous', name: 'Orbit Rings',  short: '7' },
    { id: 'fire',      name: 'EQ Flame',     short: '8' },
    { id: 'ferrofluid',name: 'Ferrofluid',   short: '9' },
  ];

  const THEMES = [
    {
      id: 'phosphor',
      name: 'Phosphor CRT',
      isLight: false,
      bg: '#040a06',
      dim: '#0d311a',
      low: '#166534',
      mid: '#22c55e',
      high: '#86efac',
      peak: '#f0fdf4',
      glow: 'rgba(34, 197, 94, 0.42)',
      swatches: ['#166534', '#22c55e', '#86efac'],
    },
    {
      id: 'amber',
      name: 'Amber VT220',
      isLight: false,
      bg: '#0c0703',
      dim: '#432006',
      low: '#9a3412',
      mid: '#f59e0b',
      high: '#fcd34d',
      peak: '#fffbeb',
      glow: 'rgba(245, 158, 11, 0.42)',
      swatches: ['#9a3412', '#f59e0b', '#fcd34d'],
    },
    {
      id: 'thermal',
      name: 'Thermal FLIR',
      isLight: false,
      bg: '#060710',
      dim: '#1e1b4b',
      low: '#2563eb',
      mid: '#e11d48',
      high: '#f97316',
      peak: '#fef08a',
      glow: 'rgba(249, 115, 22, 0.38)',
      swatches: ['#2563eb', '#e11d48', '#f97316'],
    },
    {
      id: 'arctic',
      name: 'Arctic Ice',
      isLight: false,
      bg: '#040a11',
      dim: '#0f2942',
      low: '#0284c7',
      mid: '#06b6d4',
      high: '#67e8f9',
      peak: '#f0f9ff',
      glow: 'rgba(6, 182, 212, 0.4)',
      swatches: ['#0284c7', '#06b6d4', '#67e8f9'],
    },
    {
      id: 'sunset',
      name: 'Solar Sunset',
      isLight: false,
      bg: '#100608',
      dim: '#4c1420',
      low: '#be123c',
      mid: '#f97316',
      high: '#facc15',
      peak: '#fefce8',
      glow: 'rgba(249, 115, 22, 0.4)',
      swatches: ['#be123c', '#f97316', '#facc15'],
    },
    {
      id: 'cyber',
      name: 'Emerald Cyber',
      isLight: false,
      bg: '#030b0c',
      dim: '#113a40',
      low: '#0d9488',
      mid: '#10b981',
      high: '#a3e635',
      peak: '#f7fee7',
      glow: 'rgba(16, 185, 129, 0.4)',
      swatches: ['#0d9488', '#10b981', '#a3e635'],
    },
    {
      id: 'paper',
      name: 'Paper & Ink',
      isLight: true,
      bg: '#f5f2ea',
      dim: '#d6d3c8',
      low: '#64748b',
      mid: '#1e293b',
      high: '#c2410c',
      peak: '#991b1b',
      glow: 'rgba(194, 65, 12, 0.14)',
      swatches: ['#64748b', '#1e293b', '#c2410c'],
    },
    {
      id: 'adaptive',
      name: 'System Adaptive',
      isLight: false,
      dynamic: true,
      bg: '#0b0d12',
      dim: '#262e40',
      low: '#64748b',
      mid: '#38bdf8',
      high: '#22c55e',
      peak: '#f8fafc',
      glow: 'rgba(56, 189, 248, 0.34)',
      swatches: ['#64748b', '#38bdf8', '#22c55e'],
    },
  ];

  const CHARSETS = {
    classic: ' .:-=+*#%@',
    blocks:  ' ░▒▓█',
    braille: ' ⠁⠃⠇⠏⠟⠿⡿⣿',
    tech:    ' ·-+xX#',
    matrix:  ' .ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ01',
    binary:  ' .01',
  };

  // ==========================================================================
  // 2. STATE & PERSISTENCE
  // ==========================================================================
  const STORAGE_KEY = 'ascii-audio-viz-settings-v1';
  const SCHEME_KEY = 'ascii-viz-color-scheme';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  const saved = loadSettings();

  const state = {
    pattern: saved.pattern || 'spectrum',
    themeId: saved.themeId || 'phosphor',
    charsetKey: saved.charsetKey || 'classic',
    source: saved.source || 'device', // default to Audio Input picker ready!
    groove: saved.groove || 'cyber',
    selectedDeviceId: saved.selectedDeviceId || 'default',
    rawAudio: saved.rawAudio !== undefined ? !!saved.rawAudio : true,
    monitorInput: false, // always start muted to protect against acoustic feedback
    isPlaying: false,
    isMuted: false,
    isFrozen: false,
    crtGlow: saved.crtGlow !== undefined ? !!saved.crtGlow : true,
    scopeMode: saved.scopeMode === 'xy' ? 'xy' : 'yt',
    mirror: !!saved.mirror,
    invertRamp: !!saved.invertRamp,
    densityVal: typeof saved.densityVal === 'number' ? saved.densityVal : 13,
    fontSize: 13,
    gain: typeof saved.gain === 'number' ? saved.gain : 1.3,
    smoothing: typeof saved.smoothing === 'number' ? saved.smoothing : 0.78,
    speed: typeof saved.speed === 'number' ? saved.speed : 1.0,
    reducedMotion: reducedMotionQuery.matches,
    isOffscreen: false,
    isDocHidden: document.hidden,
    time: 0,
    beatPulse: 0,
    lastEnergy: 0,
    bandLow: 0,
    bandMid: 0,
    bandHigh: 0,
    fps: 60,
  };

  state.fontSize = Math.max(8, Math.min(20, 26 - Math.round(state.densityVal)));

  function saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          pattern: state.pattern,
          themeId: state.themeId,
          charsetKey: state.charsetKey,
          source: state.source,
          groove: state.groove,
          selectedDeviceId: state.selectedDeviceId,
          rawAudio: state.rawAudio,
          crtGlow: state.crtGlow,
          scopeMode: state.scopeMode,
          mirror: state.mirror,
          invertRamp: state.invertRamp,
          densityVal: state.densityVal,
          gain: state.gain,
          smoothing: state.smoothing,
          speed: state.speed,
        })
      );
    } catch (_) {}
  }

  // Grid & rendering buffers
  let cols = 80;
  let rows = 30;
  let cellW = 8;
  let cellH = 14;
  let charBuffer = [];
  let colorBuffer = [];

  let peakHeights = new Float32Array(256);
  let peakVelocities = new Float32Array(256);
  let scopeTrail = null;
  let terrainHistory = [];
  let matrixDrops = [];
  let fireGrid = null;
  let orbitTrail = null;
  let ferroGrid = null;
  const ferroState = {
    field: 0.35,
    phase: 0,
    droplets: [
      { angle: 0.2,  dist: 0.56, vel: 0, radius: 0.14, freqBin: 16, orbitSpeed: 0.55 },
      { angle: 1.45, dist: 0.62, vel: 0, radius: 0.12, freqBin: 48, orbitSpeed: -0.48 },
      { angle: 2.75, dist: 0.58, vel: 0, radius: 0.13, freqBin: 86, orbitSpeed: 0.62 },
      { angle: 4.10, dist: 0.60, vel: 0, radius: 0.11, freqBin: 128, orbitSpeed: -0.58 },
      { angle: 5.35, dist: 0.55, vel: 0, radius: 0.12, freqBin: 170, orbitSpeed: 0.44 },
    ],
  };

  let themePaletteLUT = [];
  let activeTheme = THEMES[0];

  // ==========================================================================
  // 3. DOM REFERENCES
  // ==========================================================================
  const canvas = document.getElementById('ascii-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stageWrapper = document.getElementById('stage-wrapper');
  const crtOverlay = document.getElementById('crt-overlay');
  const patternButtonsEl = document.getElementById('pattern-buttons');
  const themeButtonsEl = document.getElementById('theme-buttons');
  const sourceButtons = Array.from(document.querySelectorAll('[data-source]'));

  const deviceControlsEl = document.getElementById('device-controls');
  const systemControlsEl = document.getElementById('system-controls');
  const fileControlsEl = document.getElementById('file-controls');
  const synthControlsEl = document.getElementById('synth-controls');

  const deviceSelect = document.getElementById('device-select');
  const refreshDevicesBtn = document.getElementById('refresh-devices-btn');
  const rawAudioBtn = document.getElementById('raw-audio-btn');
  const monitorBtn = document.getElementById('monitor-btn');
  const grooveSelect = document.getElementById('groove-select');
  const audioFileInput = document.getElementById('audio-file-input');
  const fileNameLabel = document.getElementById('file-name-label');
  const fileSeekBar = document.getElementById('file-seek-bar');
  const seekSlider = document.getElementById('seek-slider');
  const fileTimeCurrent = document.getElementById('file-time-current');
  const fileTimeTotal = document.getElementById('file-time-total');

  const playToggleBtn = document.getElementById('play-toggle-btn');
  const playToggleLabel = document.getElementById('play-toggle-label');
  const playIcon = document.getElementById('play-icon');
  const pauseIcon = document.getElementById('pause-icon');
  const muteBtn = document.getElementById('mute-btn');
  const volOnIcon = document.getElementById('vol-on-icon');
  const volOffIcon = document.getElementById('vol-off-icon');
  const installAppBtn = document.getElementById('install-app-btn');
  const schemeToggleBtn = document.getElementById('scheme-toggle-btn');
  const schemeLabel = document.getElementById('scheme-label');

  const statusSubtitle = document.getElementById('status-subtitle');
  const hudPattern = document.getElementById('hud-pattern');
  const hudTheme = document.getElementById('hud-theme');
  const hudGrid = document.getElementById('hud-grid');
  const hudFps = document.getElementById('hud-fps');
  const meterLow = document.getElementById('meter-low');
  const meterMid = document.getElementById('meter-mid');
  const meterHigh = document.getElementById('meter-high');
  const themePolarity = document.getElementById('theme-polarity');

  const scopeModeGroup = document.getElementById('scope-mode-group');
  const scopeModeButtons = Array.from(document.querySelectorAll('.scope-mode-btn'));
  const freezeBtn = document.getElementById('freeze-btn');
  const copyAsciiBtn = document.getElementById('copy-ascii-btn');
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const randomizeBtn = document.getElementById('randomize-btn');
  const charsetSelect = document.getElementById('charset-select');
  const crtBtn = document.getElementById('crt-btn');
  const mirrorBtn = document.getElementById('mirror-btn');
  const invertBtn = document.getElementById('invert-btn');

  const densitySlider = document.getElementById('density-slider');
  const densityReadout = document.getElementById('density-readout');
  const gainSlider = document.getElementById('gain-slider');
  const gainReadout = document.getElementById('gain-readout');
  const smoothSlider = document.getElementById('smooth-slider');
  const smoothReadout = document.getElementById('smooth-readout');
  const speedSlider = document.getElementById('speed-slider');
  const speedReadout = document.getElementById('speed-readout');
  const srAnnouncer = document.getElementById('sr-announcer');

  function announce(message) {
    srAnnouncer.textContent = '';
    requestAnimationFrame(() => {
      srAnnouncer.textContent = message;
    });
  }

  // ==========================================================================
  // 4. STANDALONE APP APPEARANCE SCHEME & PWA INSTALL
  // ==========================================================================
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

  function getStoredScheme() {
    try {
      const val = localStorage.getItem(SCHEME_KEY);
      return val === 'light' || val === 'dark' ? val : null;
    } catch (_) {
      return null;
    }
  }

  function getRenderedScheme() {
    return getStoredScheme() || (darkSchemeQuery.matches ? 'dark' : 'light');
  }

  function syncSchemeUI() {
    const stored = getStoredScheme();
    const effective = getRenderedScheme();
    if (colorSchemeMeta) {
      colorSchemeMeta.content = stored || 'light dark';
    }
    schemeLabel.textContent = stored
      ? `UI: ${stored === 'dark' ? 'Dark' : 'Light'}`
      : `UI: Auto (${effective === 'dark' ? 'Dark' : 'Light'})`;
    refreshAdaptiveTheme();
  }

  schemeToggleBtn.addEventListener('click', () => {
    const rendered = getRenderedScheme();
    const target = rendered === 'dark' ? 'light' : 'dark';
    const system = darkSchemeQuery.matches ? 'dark' : 'light';
    try {
      if (target === system) {
        localStorage.removeItem(SCHEME_KEY);
      } else {
        localStorage.setItem(SCHEME_KEY, target);
      }
    } catch (_) {
      if (colorSchemeMeta) colorSchemeMeta.content = target;
    }
    syncSchemeUI();
    announce(`App interface set to ${target} appearance`);
  });

  darkSchemeQuery.addEventListener('change', syncSchemeUI);
  window.addEventListener('storage', (e) => {
    if (e.key === SCHEME_KEY) syncSchemeUI();
  });

  // PWA Service Worker + Install Prompt
  let deferredInstallPrompt = null;

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installAppBtn.classList.remove('is-hidden');
  });

  installAppBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch (_) {}
    deferredInstallPrompt = null;
    installAppBtn.classList.add('is-hidden');
  });

  window.addEventListener('appinstalled', () => {
    installAppBtn.classList.add('is-hidden');
    announce('ASCII Audio Visualizer installed as standalone app');
  });

  // ==========================================================================
  // 5. COLOR UTILITIES & ADAPTIVE THEME
  // ==========================================================================
  function parseColorToRGB(colorStr) {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    const pctx = probe.getContext('2d');
    pctx.fillStyle = '#000000';
    pctx.fillStyle = colorStr;
    pctx.fillRect(0, 0, 1, 1);
    const d = pctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }

  function lerpRGB(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function refreshAdaptiveTheme() {
    const isLight = getRenderedScheme() === 'light';
    const adaptive = THEMES.find((t) => t.id === 'adaptive');
    if (!adaptive) return;

    if (isLight) {
      adaptive.isLight = true;
      adaptive.bg = '#f8fafc';
      adaptive.dim = '#cbd5e1';
      adaptive.low = '#64748b';
      adaptive.mid = '#0284c7';
      adaptive.high = '#0f766e';
      adaptive.peak = '#0f172a';
      adaptive.glow = 'rgba(2, 132, 199, 0.16)';
      adaptive.swatches = ['#64748b', '#0284c7', '#0f766e'];
    } else {
      adaptive.isLight = false;
      adaptive.bg = '#0b0d12';
      adaptive.dim = '#262e40';
      adaptive.low = '#475569';
      adaptive.mid = '#38bdf8';
      adaptive.high = '#34d399';
      adaptive.peak = '#f8fafc';
      adaptive.glow = 'rgba(56, 189, 248, 0.34)';
      adaptive.swatches = ['#475569', '#38bdf8', '#34d399'];
    }

    if (state.themeId === 'adaptive') {
      applyTheme('adaptive', false);
    } else {
      renderThemeSwatches();
    }
  }

  function buildThemeLUT(theme) {
    const stops = [
      parseColorToRGB(theme.dim),
      parseColorToRGB(theme.low),
      parseColorToRGB(theme.mid),
      parseColorToRGB(theme.high),
      parseColorToRGB(theme.peak),
    ];
    const lut = new Array(33);
    for (let i = 0; i <= 32; i++) {
      const pos = (i / 32) * (stops.length - 1);
      const idx = Math.min(stops.length - 2, Math.floor(pos));
      const frac = pos - idx;
      lut[i] = lerpRGB(stops[idx], stops[idx + 1], frac);
    }
    return lut;
  }

  function applyTheme(id, shouldAnnounce = true) {
    const found = THEMES.find((t) => t.id === id) || THEMES[0];
    state.themeId = found.id;
    activeTheme = found;
    themePaletteLUT = buildThemeLUT(found);
    hudTheme.textContent = found.name;
    themePolarity.textContent = found.isLight ? 'Light' : 'Dark';
    crtOverlay.classList.toggle('is-light', !!found.isLight);
    updatePressedButtons(themeButtonsEl, found.id, 'theme');
    saveSettings();
    if (shouldAnnounce) {
      announce(`Theme changed to ${found.name}`);
    }
    if (state.isFrozen) renderFrame(0);
  }

  // ==========================================================================
  // 6. WEB AUDIO ENGINE: DEVICE PICKER, SYSTEM/TAB CAPTURE, FILE, SYNTH
  // ==========================================================================
  let audioCtx = null;
  let analyser = null;
  let analyserL = null;
  let analyserR = null;
  let masterGain = null;
  let freqData = new Uint8Array(512);
  let timeData = new Uint8Array(1024);
  let timeDataL = new Uint8Array(1024);
  let timeDataR = new Uint8Array(1024);

  let synthTimer = null;
  let synthStep = 0;
  let nextNoteTime = 0;

  let liveStream = null;
  let liveSourceNode = null;

  let fileAudioEl = null;
  let fileSourceNode = null;
  let fileObjectUrl = null;
  let isSeeking = false;

  function ensureAudioContext() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextCtor();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = state.smoothing;

      // Stereo splitter for true Left (X) vs Right (Y) oscilloscope plotting
      const splitter = audioCtx.createChannelSplitter(2);
      analyserL = audioCtx.createAnalyser();
      analyserR = audioCtx.createAnalyser();
      analyserL.fftSize = 1024;
      analyserR.fftSize = 1024;
      analyser.connect(splitter);
      splitter.connect(analyserL, 0);
      splitter.connect(analyserR, 1);

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;
      analyser.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      freqData = new Uint8Array(analyser.frequencyBinCount);
      timeData = new Uint8Array(analyser.fftSize);
      timeDataL = new Uint8Array(analyserL.fftSize);
      timeDataR = new Uint8Array(analyserR.fftSize);
    }
    if (audioCtx.state === 'suspended') {
      return audioCtx.resume();
    }
    return Promise.resolve();
  }

  function updateMasterMonitorGain() {
    if (!masterGain) return;
    if (state.isMuted) {
      masterGain.gain.value = 0;
      return;
    }
    if (state.source === 'device') {
      masterGain.gain.value = state.monitorInput ? 0.8 : 0;
    } else if (state.source === 'system') {
      // Tab/system audio is already playing out of the OS speakers
      masterGain.gain.value = 0;
    } else if (state.source === 'file') {
      masterGain.gain.value = 0.85;
    } else {
      masterGain.gain.value = 0.72;
    }
  }

  // --- Audio Input Device Enumeration & Selection ---
  const isElectronApp = !!(window.desktopApp && window.desktopApp.isElectron);

  if (isElectronApp) {
    const sysBtn = sourceButtons.find((b) => b.dataset.source === 'system');
    if (sysBtn) sysBtn.textContent = 'Desktop Audio';
    const sysHint = systemControlsEl.querySelector('.status-line');
    if (sysHint) {
      sysHint.textContent =
        window.desktopApp.platform === 'linux'
          ? 'Capture system audio via desktop capture or choose a PipeWire/PulseAudio Monitor in Audio Input.'
          : 'Capture live system desktop audio directly via native OS loopback (no virtual cable required).';
    }
  }

  async function ensureDesktopMicPermission() {
    if (isElectronApp && typeof window.desktopApp.requestMicAccess === 'function') {
      try {
        const res = await window.desktopApp.requestMicAccess();
        if (res && res.granted === false) {
          statusSubtitle.textContent = 'Microphone permission denied in OS privacy settings — grant access to ASCII Audio Visualizer';
          announce('Microphone permission denied');
          return false;
        }
      } catch (_) {}
    }
    return true;
  }

  async function populateAudioDevices(requestPermission = false) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      deviceSelect.innerHTML = '<option value="default">Audio input API unavailable in this browser</option>';
      return [];
    }

    if (requestPermission && navigator.mediaDevices.getUserMedia) {
      const ok = await ensureDesktopMicPermission();
      if (!ok) return [];
      try {
        const probe = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        probe.getTracks().forEach((t) => t.stop());
      } catch (err) {
        statusSubtitle.textContent = 'Microphone / input permission denied — allow access in system settings to list devices';
        announce('Audio input permission denied');
        return [];
      }
    }

    let devices = [];
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      devices = all.filter((d) => d.kind === 'audioinput');
    } catch (_) {
      return [];
    }

    const prevSelected = state.selectedDeviceId;
    deviceSelect.innerHTML = '';

    if (devices.length === 0) {
      const opt = document.createElement('option');
      opt.value = 'default';
      opt.textContent = 'No audio inputs detected (click Scan Devices)';
      deviceSelect.appendChild(opt);
      return [];
    }

    const hasLabels = devices.some((d) => d.label && d.label.trim().length > 0);
    devices.forEach((dev, index) => {
      const opt = document.createElement('option');
      opt.value = dev.deviceId || 'default';
      if (dev.label && dev.label.trim()) {
        opt.textContent = dev.label;
      } else {
        opt.textContent = index === 0
          ? 'Default Audio Input (click Start or Scan to reveal device names)'
          : `Audio Input ${index + 1}`;
      }
      deviceSelect.appendChild(opt);
    });

    const match = devices.find((d) => d.deviceId === prevSelected);
    if (match) {
      deviceSelect.value = match.deviceId;
      state.selectedDeviceId = match.deviceId;
    } else {
      deviceSelect.value = devices[0].deviceId || 'default';
      state.selectedDeviceId = deviceSelect.value;
    }

    if (hasLabels && requestPermission) {
      statusSubtitle.textContent = `Found ${devices.length} audio input device${devices.length === 1 ? '' : 's'} — pick one and click Start Input`;
      announce(`Found ${devices.length} audio input devices`);
    }

    return devices;
  }

  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
    navigator.mediaDevices.addEventListener('devicechange', () => {
      populateAudioDevices(false);
    });
  }

  function stopLiveStream() {
    if (liveSourceNode) {
      try { liveSourceNode.disconnect(); } catch (_) {}
      liveSourceNode = null;
    }
    if (liveStream) {
      liveStream.getTracks().forEach((t) => {
        t.onended = null;
        t.stop();
      });
      liveStream = null;
    }
  }

  async function startDeviceInput() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusSubtitle.textContent = 'Audio input capture is unavailable (requires HTTPS or localhost)';
      announce('Audio input unavailable');
      return false;
    }

    const permitted = await ensureDesktopMicPermission();
    if (!permitted) return false;

    stopLiveStream();
    await ensureAudioContext();

    const baseConstraints = {
      echoCancellation: !state.rawAudio,
      noiseSuppression: !state.rawAudio,
      autoGainControl: !state.rawAudio,
    };

    let stream = null;
    try {
      const constraints = { ...baseConstraints };
      if (state.selectedDeviceId && state.selectedDeviceId !== 'default') {
        constraints.deviceId = { exact: state.selectedDeviceId };
      }
      stream = await navigator.mediaDevices.getUserMedia({ audio: constraints, video: false });
    } catch (err) {
      if (err && (err.name === 'OverconstrainedError' || err.name === 'NotFoundError')) {
        // Fallback to default device if saved device was unplugged
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: baseConstraints, video: false });
        } catch (err2) {
          statusSubtitle.textContent = 'Could not open audio input — check browser permissions or device connection';
          announce('Could not open audio input');
          return false;
        }
      } else {
        statusSubtitle.textContent = 'Audio input permission denied or unavailable — try Synth, Tab Audio, or File';
        announce('Audio input permission denied');
        return false;
      }
    }

    liveStream = stream;
    liveSourceNode = audioCtx.createMediaStreamSource(stream);
    liveSourceNode.connect(analyser);
    updateMasterMonitorGain();

    // Refresh device labels now that permission is granted & sync active deviceId
    const track = stream.getAudioTracks()[0];
    if (track) {
      const settings = track.getSettings ? track.getSettings() : {};
      if (settings.deviceId) {
        state.selectedDeviceId = settings.deviceId;
        saveSettings();
      }
      track.onended = () => {
        if (state.isPlaying && state.source === 'device') {
          stopAudio();
          statusSubtitle.textContent = 'Audio input disconnected — procedural preview active';
        }
      };
    }

    await populateAudioDevices(false);
    const activeLabel = (track && track.label) || (deviceSelect.options[deviceSelect.selectedIndex]?.text) || 'Audio Input';
    statusSubtitle.textContent = `Listening to: ${activeLabel}${state.rawAudio ? ' (Raw Audio)' : ''}`;
    announce(`Listening to ${activeLabel}`);
    return true;
  }

  // --- System / Browser Tab Audio Capture ---
  async function startSystemAudio() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      statusSubtitle.textContent = 'Tab / System audio capture is not supported in this browser (try Chrome or Edge on desktop)';
      announce('System audio capture unsupported');
      return false;
    }

    stopLiveStream();
    await ensureAudioContext();

    let stream = null;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    } catch (_) {
      statusSubtitle.textContent = 'Tab / System audio capture canceled';
      announce('Tab audio capture canceled');
      return false;
    }

    const audioTracks = stream.getAudioTracks();
    if (!audioTracks || audioTracks.length === 0) {
      stream.getTracks().forEach((t) => t.stop());
      statusSubtitle.textContent = 'No audio track was shared — enable "Share tab audio" or "Share system audio" in the dialog';
      announce('No audio track shared');
      return false;
    }

    liveStream = stream;
    const audioOnlyStream = new MediaStream(audioTracks);
    liveSourceNode = audioCtx.createMediaStreamSource(audioOnlyStream);
    liveSourceNode.connect(analyser);
    updateMasterMonitorGain();

    const label = audioTracks[0].label || 'Shared Tab / System Audio';
    const onStop = () => {
      if (state.isPlaying && state.source === 'system') {
        stopAudio();
        statusSubtitle.textContent = 'Shared audio stopped — procedural preview active';
      }
    };
    audioTracks[0].onended = onStop;
    const videoTrack = stream.getVideoTracks()[0];
    if (videoTrack) videoTrack.onended = onStop;

    statusSubtitle.textContent = `Capturing: ${label}`;
    announce(`Capturing ${label}`);
    return true;
  }

  // --- Procedural Web Audio Synth ---
  const NOTES = {
    C2: 65.41, D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.00, Ab2: 103.83, Bb2: 116.54,
    C3: 130.81, D3: 146.83, Eb3: 155.56, F3: 174.61, G3: 196.00, Ab3: 207.65, Bb3: 233.08,
    C4: 261.63, D4: 293.66, Eb4: 311.13, F4: 349.23, G4: 392.00, Ab4: 415.30, Bb4: 466.16,
    C5: 523.25, D5: 587.33, Eb5: 622.25, F5: 698.46, G5: 783.99, Bb5: 932.33,
  };

  const GROOVES = {
    cyber: {
      bpm: 124,
      kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
      hat:   [1,0,1,1, 1,0,1,0, 1,0,1,1, 1,1,1,0],
      bass:  ['C2','C2','Eb2','C2', 'F2','F2','G2','F2', 'Ab2','Ab2','G2','F2', 'G2','Bb2','G2','Eb2'],
      arp:   ['C4','Eb4','G4','Bb4', 'C5','G4','Eb4','C4', 'Ab4','C5','Eb5','G4', 'G4','Bb4','D5','F5'],
      bassWave: 'sawtooth',
      arpWave: 'triangle',
      filterBase: 720,
    },
    ambient: {
      bpm: 82,
      kick:  [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
      snare: [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
      hat:   [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,1,0,0],
      bass:  ['C2',null,null,null, 'Ab2',null,null,null, 'F2',null,null,null, 'G2',null,null,null],
      arp:   ['G4',null,'C5',null, 'Eb5',null,'Bb4',null, 'C5',null,'G4',null, 'D5',null,'F5',null],
      bassWave: 'sine',
      arpWave: 'sine',
      filterBase: 520,
      pad: true,
    },
    breakbeat: {
      bpm: 136,
      kick:  [1,0,0,1, 0,0,1,0, 0,0,1,0, 0,1,0,0],
      snare: [0,0,0,0, 1,0,0,0, 0,1,0,0, 1,0,0,1],
      hat:   [1,1,1,0, 1,1,1,1, 1,0,1,1, 1,1,0,1],
      bass:  ['C2',null,'C2','Eb2', null,'F2',null,'C2', 'G2',null,'F2','Eb2', null,'G2','Bb2',null],
      arp:   ['C4',null,'G4',null, 'Eb4','F4',null,'Bb4', 'C5',null,'G4',null, 'Eb5',null,'D5','Bb4'],
      bassWave: 'sawtooth',
      arpWave: 'square',
      filterBase: 950,
    },
    chiptune: {
      bpm: 142,
      kick:  [1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,0,0],
      snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0],
      hat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
      bass:  ['C3','C3','G2','G2', 'Ab2','Ab2','Eb2','Eb2', 'F2','F2','C3','C3', 'G2','Bb2','D3','G2'],
      arp:   ['C5','Eb5','G5','C5', 'Ab4','C5','Eb5','Ab4', 'F4','Ab4','C5','F5', 'G4','Bb4','D5','G5'],
      bassWave: 'square',
      arpWave: 'square',
      filterBase: 2200,
    },
  };

  let noiseBuffer = null;
  function getNoiseBuffer() {
    if (!noiseBuffer && audioCtx) {
      const length = audioCtx.sampleRate * 0.5;
      noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  function triggerKick(time, punch = 1) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145 * punch, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.14);
    gain.gain.setValueAtTime(0.85, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
    osc.connect(gain);
    gain.connect(analyser);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  function triggerSnare(time) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = getNoiseBuffer();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, time);
    const ngain = audioCtx.createGain();
    ngain.gain.setValueAtTime(0.32, time);
    ngain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    noise.connect(filter);
    filter.connect(ngain);
    ngain.connect(analyser);
    noise.start(time);
    noise.stop(time + 0.16);

    const body = audioCtx.createOscillator();
    const bgain = audioCtx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, time);
    body.frequency.exponentialRampToValueAtTime(110, time + 0.08);
    bgain.gain.setValueAtTime(0.28, time);
    bgain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    body.connect(bgain);
    bgain.connect(analyser);
    body.start(time);
    body.stop(time + 0.11);
  }

  function triggerHat(time, accent) {
    const noise = audioCtx.createBufferSource();
    noise.buffer = getNoiseBuffer();
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(accent ? 0.16 : 0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (accent ? 0.07 : 0.04));
    noise.connect(hp);
    hp.connect(gain);
    gain.connect(analyser);
    noise.start(time);
    noise.stop(time + 0.08);
  }

  function triggerTone(freq, time, duration, wave, vol, cutoff, pan = 0) {
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff * 1.9, time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.65), time + duration);
    filter.Q.value = 2.2;

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    if (pan !== 0 && typeof audioCtx.createStereoPanner === 'function') {
      const panner = audioCtx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), time);
      gain.connect(panner);
      panner.connect(analyser);
    } else {
      gain.connect(analyser);
    }
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  function scheduleSynthStep(stepIdx, time) {
    const g = GROOVES[state.groove] || GROOVES.cyber;
    const idx = stepIdx % 16;
    const stepDur = 60 / g.bpm / 4;
    const barPhase = Math.sin(stepIdx * 0.19) * 0.35 + 1.0;

    if (g.kick[idx]) triggerKick(time, state.groove === 'breakbeat' ? 1.15 : 1.0);
    if (g.snare[idx]) triggerSnare(time);
    if (g.hat[idx]) triggerHat(time, idx % 4 === 2);

    const bassNote = g.bass[idx];
    if (bassNote && NOTES[bassNote]) {
      triggerTone(
        NOTES[bassNote],
        time,
        g.pad ? stepDur * 3.8 : stepDur * 1.6,
        g.bassWave,
        g.pad ? 0.36 : 0.30,
        g.filterBase * barPhase,
        Math.sin(stepIdx * 0.35) * 0.22
      );
    }

    const arpNote = g.arp[idx];
    if (arpNote && NOTES[arpNote]) {
      const arpPan = Math.sin(stepIdx * 0.9) * 0.68;
      triggerTone(NOTES[arpNote], time, g.pad ? stepDur * 2.6 : stepDur * 0.9, g.arpWave, g.pad ? 0.16 : 0.14, g.filterBase * 2.4 * barPhase, arpPan);
      if (g.pad && idx % 4 === 0) {
        triggerTone(NOTES[arpNote] * 1.498, time, stepDur * 3.6, 'triangle', 0.09, 1400, -arpPan);
      }
    }
  }

  function startSynth() {
    stopSynth();
    synthStep = 0;
    nextNoteTime = audioCtx.currentTime + 0.04;
    synthTimer = window.setInterval(() => {
      if (!state.isPlaying || state.source !== 'synth') return;
      const g = GROOVES[state.groove] || GROOVES.cyber;
      const stepDur = 60 / g.bpm / 4;
      while (nextNoteTime < audioCtx.currentTime + 0.12) {
        scheduleSynthStep(synthStep, nextNoteTime);
        nextNoteTime += stepDur;
        synthStep++;
      }
    }, 25);
  }

  function stopSynth() {
    if (synthTimer !== null) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  // --- Audio File Playback ---
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function loadAudioFile(file) {
    if (!file) return;
    if (fileObjectUrl) URL.revokeObjectURL(fileObjectUrl);
    fileObjectUrl = URL.createObjectURL(file);

    if (!fileAudioEl) {
      fileAudioEl = new Audio();
      fileAudioEl.crossOrigin = 'anonymous';
      fileAudioEl.loop = true;
      fileAudioEl.addEventListener('loadedmetadata', () => {
        fileTimeTotal.textContent = formatTime(fileAudioEl.duration || 0);
        seekSlider.max = String(fileAudioEl.duration || 100);
        syncSliderCSS(seekSlider);
      });
      fileAudioEl.addEventListener('timeupdate', () => {
        if (!isSeeking && fileAudioEl.duration) {
          seekSlider.value = String(fileAudioEl.currentTime);
          fileTimeCurrent.textContent = formatTime(fileAudioEl.currentTime);
          syncSliderCSS(seekSlider);
        }
      });
    }

    fileAudioEl.src = fileObjectUrl;
    fileNameLabel.textContent = file.name;
    fileSeekBar.classList.remove('is-hidden');
    setSource('file', false);
    startAudio();
    statusSubtitle.textContent = `Playing audio file: ${file.name}`;
    announce(`Loaded and playing ${file.name}`);
  }

  // --- Unified Transport ---
  async function startAudio() {
    await ensureAudioContext();
    stopSynth();
    stopLiveStream();
    if (fileAudioEl) fileAudioEl.pause();

    if (state.source === 'device') {
      state.isPlaying = await startDeviceInput();
    } else if (state.source === 'system') {
      state.isPlaying = await startSystemAudio();
    } else if (state.source === 'file') {
      if (!fileAudioEl || !fileAudioEl.src) {
        statusSubtitle.textContent = 'Select or drop an audio file first to play';
        announce('Please select an audio file first');
        audioFileInput.click();
        updatePlayButtonUI();
        return;
      }
      if (!fileSourceNode) {
        fileSourceNode = audioCtx.createMediaElementSource(fileAudioEl);
        fileSourceNode.connect(analyser);
      }
      updateMasterMonitorGain();
      try {
        await fileAudioEl.play();
        state.isPlaying = true;
        statusSubtitle.textContent = `Playing file: ${fileNameLabel.textContent}`;
      } catch (_) {
        state.isPlaying = false;
      }
    } else {
      updateMasterMonitorGain();
      state.isPlaying = true;
      startSynth();
      statusSubtitle.textContent = `Synthesizer playing: ${grooveSelect.options[grooveSelect.selectedIndex].text}`;
    }

    updatePlayButtonUI();
  }

  function stopAudio() {
    state.isPlaying = false;
    stopSynth();
    stopLiveStream();
    if (fileAudioEl) fileAudioEl.pause();
    statusSubtitle.textContent = 'Audio stopped — procedural preview active';
    updatePlayButtonUI();
  }

  function updatePlayButtonUI() {
    playToggleBtn.setAttribute('aria-pressed', String(state.isPlaying));
    playIcon.classList.toggle('is-hidden', state.isPlaying);
    pauseIcon.classList.toggle('is-hidden', !state.isPlaying);

    if (state.source === 'device') {
      playToggleLabel.textContent = state.isPlaying ? 'Stop Input' : 'Start Input';
    } else if (state.source === 'system') {
      playToggleLabel.textContent = state.isPlaying
        ? 'Stop Capture'
        : isElectronApp
          ? 'Capture Desktop'
          : 'Capture Tab';
    } else if (state.source === 'file') {
      playToggleLabel.textContent = state.isPlaying ? 'Pause File' : 'Play File';
    } else {
      playToggleLabel.textContent = state.isPlaying ? 'Pause Synth' : 'Start Synth';
    }
  }

  function setSource(src, autoRestart = true) {
    const wasPlaying = state.isPlaying;
    if (wasPlaying) stopAudio();
    state.source = src;
    saveSettings();

    sourceButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.source === src));
    });

    deviceControlsEl.classList.toggle('is-hidden', src !== 'device');
    systemControlsEl.classList.toggle('is-hidden', src !== 'system');
    fileControlsEl.classList.toggle('is-hidden', src !== 'file');
    synthControlsEl.classList.toggle('is-hidden', src !== 'synth');
    fileSeekBar.classList.toggle('is-hidden', src !== 'file' || !fileAudioEl || !fileAudioEl.src);

    if (src === 'device') {
      populateAudioDevices(false);
    }

    updatePlayButtonUI();
    if (autoRestart && wasPlaying && src === 'synth') {
      startAudio();
    }
    announce(`Audio source switched to ${src}`);
  }

  // ==========================================================================
  // 7. SIGNAL EXTRACTION
  // ==========================================================================
  const normSpec = new Float32Array(256);
  const normWave = new Float32Array(256);
  const normWaveX = new Float32Array(256);
  const normWaveY = new Float32Array(256);

  function sampleAudioSignal(dt) {
    const t = state.time;

    if (state.isPlaying && analyser) {
      analyser.smoothingTimeConstant = state.smoothing;
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);

      const binCount = freqData.length;
      for (let i = 0; i < 256; i++) {
        const frac = i / 255;
        const binIdx = Math.min(binCount - 1, Math.floor(Math.pow(frac, 1.55) * (binCount * 0.56)));
        const tilt = 0.84 + frac * 0.68;
        normSpec[i] = Math.min(1, (freqData[binIdx] / 255) * state.gain * tilt);
      }

      let zeroIdx = 0;
      for (let i = 1; i < timeData.length / 2; i++) {
        if (timeData[i - 1] < 128 && timeData[i] >= 128) {
          zeroIdx = i;
          break;
        }
      }
      for (let i = 0; i < 256; i++) {
        const idx = (zeroIdx + i * 2) % timeData.length;
        normWave[i] = Math.max(-1, Math.min(1, ((timeData[idx] - 128) / 128) * state.gain));
      }

      // Extract Stereo X (Left) & Y (Right) channels for X-Y Oscilloscope
      if (analyserL && analyserR) {
        analyserL.getByteTimeDomainData(timeDataL);
        analyserR.getByteTimeDomainData(timeDataR);
        let lrDiff = 0;
        for (let i = 0; i < 256; i++) {
          lrDiff += Math.abs(timeDataL[i * 2] - timeDataR[i * 2]);
        }
        const isMono = lrDiff / (256 * 128) < 0.008;
        for (let i = 0; i < 256; i++) {
          const idx = i * 2;
          const xVal = ((timeDataL[idx] - 128) / 128) * state.gain;
          // If input is mono (e.g. single mic), use short quadrature tap so X-Y plot forms a 2D figure
          const yRaw = isMono ? timeDataL[(idx + 14) % timeDataL.length] : timeDataR[idx];
          const yVal = ((yRaw - 128) / 128) * state.gain;
          normWaveX[i] = Math.max(-1, Math.min(1, xVal));
          normWaveY[i] = Math.max(-1, Math.min(1, yVal));
        }
      } else {
        for (let i = 0; i < 256; i++) {
          normWaveX[i] = normWave[i];
          normWaveY[i] = normWave[(i + 16) % 256];
        }
      }
    } else {
      const beatFreq = 2.05;
      const beatPhase = (t * beatFreq) % 1;
      const kickEnv = Math.exp(-beatPhase * 5.2);
      const snarePhase = (t * beatFreq + 0.5) % 1;
      const snareEnv = Math.exp(-snarePhase * 8.0) * 0.65;
      const smoothKeep = Math.min(0.92, state.smoothing * 0.88);

      for (let i = 0; i < 256; i++) {
        const f = i / 255;
        const sub = Math.exp(-f * 7.5) * (0.48 + 0.52 * kickEnv);
        const h1 = Math.exp(-Math.pow(f - (0.28 + 0.12 * Math.sin(t * 0.7)), 2) * 34) * (0.42 + 0.35 * Math.sin(t * 2.4 + f * 8));
        const h2 = Math.exp(-Math.pow(f - (0.58 + 0.14 * Math.cos(t * 0.53)), 2) * 42) * (0.32 + 0.3 * snareEnv);
        const hi = Math.pow(f, 1.4) * (0.14 + 0.16 * Math.abs(Math.sin(t * 6.2 + i * 0.35))) * (0.5 + 0.5 * snareEnv);
        const target = Math.min(1, (sub + h1 + h2 + hi) * state.gain * 0.78);
        normSpec[i] = normSpec[i] * smoothKeep + target * (1 - smoothKeep);
      }

      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * Math.PI * 4;
        const w =
          Math.sin(x + t * 3.1) * (0.36 + 0.38 * kickEnv) +
          Math.sin(x * 2.5 - t * 4.7) * 0.24 +
          Math.sin(x * 6.0 + t * 8.2) * (0.1 + 0.14 * snareEnv);
        normWave[i] = Math.max(-1, Math.min(1, w * state.gain * 0.72));

        // Quadrature / harmonic pair for X-Y preview
        const px =
          Math.sin(x + t * 2.4) * (0.46 + 0.28 * kickEnv) +
          Math.cos(x * 1.5 - t * 1.7) * 0.24;
        const py =
          Math.cos(x * 1.5 + t * 2.1) * (0.44 + 0.3 * kickEnv) +
          Math.sin(x * 3.0 + t * 3.2) * (0.16 + 0.18 * snareEnv);
        normWaveX[i] = Math.max(-1, Math.min(1, px * state.gain * 0.78));
        normWaveY[i] = Math.max(-1, Math.min(1, py * state.gain * 0.78));
      }
    }

    let low = 0, mid = 0, high = 0;
    for (let i = 0; i < 32; i++) low += normSpec[i];
    for (let i = 32; i < 120; i++) mid += normSpec[i];
    for (let i = 120; i < 230; i++) high += normSpec[i];
    state.bandLow = Math.min(1, low / 32);
    state.bandMid = Math.min(1, mid / 88);
    state.bandHigh = Math.min(1, high / 110);

    const energy = state.bandLow * 0.65 + state.bandMid * 0.35;
    const delta = energy - state.lastEnergy;
    if (delta > 0.08 && energy > 0.38) {
      state.beatPulse = Math.min(1, state.beatPulse + delta * 3.2);
    }
    state.beatPulse = Math.max(0, state.beatPulse - dt * 2.8);
    state.lastEnergy = energy;
  }

  // ==========================================================================
  // 8. GRID ALLOCATION & EIGHT PATTERNS
  // ==========================================================================
  function resizeCanvas() {
    const wrap = canvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fs = state.fontSize;
    ctx.font = `600 ${fs}px ui-monospace, "SFMono-Regular", "Cascadia Code", "Fira Code", Menlo, Consolas, monospace`;
    const measured = ctx.measureText('M').width;
    cellW = Math.max(6, Math.ceil(measured * 1.04));
    cellH = Math.max(10, Math.ceil(fs * 1.18));

    cols = Math.max(24, Math.floor(w / cellW));
    rows = Math.max(12, Math.floor(h / cellH));

    charBuffer = new Array(rows);
    colorBuffer = new Array(rows);
    for (let r = 0; r < rows; r++) {
      charBuffer[r] = new Array(cols).fill(' ');
      colorBuffer[r] = new Uint8Array(cols);
    }

    scopeTrail = new Float32Array(cols * rows);
    orbitTrail = new Float32Array(cols * rows);
    fireGrid = new Float32Array(cols * rows);
    ferroGrid = new Float32Array(cols * rows);
    terrainHistory = [];
    matrixDrops = Array.from({ length: cols }, () => ({
      y: Math.random() * rows,
      speed: 0.35 + Math.random() * 0.9,
      len: 5 + Math.floor(Math.random() * Math.max(6, rows * 0.45)),
      seed: Math.floor(Math.random() * 1000),
    }));

    hudGrid.textContent = `${cols}×${rows}`;
  }

  function clearGrid() {
    for (let r = 0; r < rows; r++) {
      charBuffer[r].fill(' ');
      colorBuffer[r].fill(0);
    }
  }

  function getRamp() {
    const raw = CHARSETS[state.charsetKey] || CHARSETS.classic;
    if (!state.invertRamp) return raw;
    return ' ' + raw.slice(1).split('').reverse().join('');
  }

  function mapGlyph(ramp, intensity) {
    const clamped = Math.max(0, Math.min(1, intensity));
    if (clamped <= 0.03) return ' ';
    const idx = Math.min(ramp.length - 1, Math.max(1, Math.floor(clamped * (ramp.length - 1)) + 1));
    return ramp[idx];
  }

  function mapColorIdx(intensity) {
    const clamped = Math.max(0, Math.min(1, intensity));
    return Math.min(32, Math.max(1, Math.round(clamped * 32)));
  }

  function setCell(x, y, ch, colorIdx) {
    if (x < 0 || x >= cols || y < 0 || y >= rows) return;
    charBuffer[y][x] = ch;
    colorBuffer[y][x] = colorIdx;
  }

  function drawSpectrum(ramp, dt) {
    const capChar = state.charsetKey === 'blocks' ? '▀' : '=';
    const mirrorMode = state.mirror;
    const centerRow = Math.floor(rows / 2);

    for (let x = 0; x < cols; x++) {
      const sampleX = mirrorMode
        ? Math.abs((x - cols / 2) / (cols / 2))
        : x / Math.max(1, cols - 1);
      const val = normSpec[Math.min(255, Math.floor(sampleX * 220))];
      const maxH = mirrorMode ? centerRow : rows - 1;
      const targetH = val * maxH;

      if (targetH >= peakHeights[x]) {
        peakHeights[x] = targetH;
        peakVelocities[x] = 0;
      } else {
        peakVelocities[x] += dt * 18;
        peakHeights[x] = Math.max(0, peakHeights[x] - peakVelocities[x] * dt);
      }

      const barRows = Math.round(targetH);
      const peakRow = Math.round(peakHeights[x]);

      if (mirrorMode) {
        for (let dy = 0; dy < barRows; dy++) {
          const intensity = Math.min(1, 0.25 + ((dy + 1) / Math.max(1, maxH)) * 0.75);
          const ch = mapGlyph(ramp, intensity);
          const ci = mapColorIdx(intensity);
          setCell(x, centerRow - dy, ch, ci);
          setCell(x, centerRow + dy, ch, ci);
        }
        if (peakRow > 0) {
          setCell(x, centerRow - peakRow, capChar, 32);
          setCell(x, centerRow + peakRow, capChar, 32);
        }
      } else {
        for (let h = 0; h < barRows; h++) {
          const intensity = Math.min(1, 0.22 + ((h + 1) / Math.max(1, maxH)) * 0.78);
          setCell(x, rows - 1 - h, mapGlyph(ramp, intensity), mapColorIdx(intensity));
        }
        if (peakRow > 0) {
          setCell(x, rows - 1 - Math.min(rows - 1, peakRow), capChar, 32);
        }
      }
    }
  }

  function drawAxisText(x, y, str, colorIdx) {
    for (let i = 0; i < str.length; i++) {
      setCell(x + i, y, str[i], colorIdx);
    }
  }

  function plotScopeSegment(x0, y0, x1, y1, val) {
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let cx = x0;
    let cy = y0;
    for (let step = 0; step < 96; step++) {
      if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) {
        scopeTrail[cy * cols + cx] = Math.max(scopeTrail[cy * cols + cx], val);
      }
      if (cx === x1 && cy === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; cx += sx; }
      if (e2 < dx) { err += dx; cy += sy; }
    }
  }

  function drawScopeAxes(centerCol, centerRow) {
    const stepX = Math.max(6, Math.round(cols / 10));
    const stepY = Math.max(3, Math.round(rows / 6));

    // Subtle quadrant graticule dots at major grid intersections
    for (let y = centerRow % stepY; y < rows; y += stepY) {
      if (y === centerRow) continue;
      for (let x = centerCol % stepX; x < cols; x += stepX) {
        if (x === centerCol) continue;
        setCell(x, y, '·', 2);
      }
    }

    // Horizontal X-axis across center row with division ticks
    for (let x = 0; x < cols; x++) {
      const isTick = Math.abs(x - centerCol) % stepX === 0;
      setCell(x, centerRow, isTick ? '┼' : '─', isTick ? 9 : 6);
    }

    // Vertical Y-axis along center column with division ticks
    for (let y = 0; y < rows; y++) {
      const isTick = Math.abs(y - centerRow) % stepY === 0;
      setCell(centerCol, y, isTick ? '┼' : '│', isTick ? 9 : 6);
    }

    setCell(centerCol, centerRow, '┼', 12);
  }

  function drawScopeLabels(centerCol, centerRow, isXY) {
    setCell(cols - 1, centerRow, '►', 14);
    setCell(centerCol, 0, '▲', 14);
    const xLabel = isXY ? 'X(L)' : '+X';
    const yLabel = isXY ? 'Y(R)' : '+Y';
    drawAxisText(Math.max(0, cols - xLabel.length - 1), Math.max(0, centerRow - 1), xLabel, 13);
    drawAxisText(1, Math.max(0, centerRow - 1), '-X', 11);
    drawAxisText(Math.min(cols - yLabel.length, centerCol + 2), 0, yLabel, 13);
    drawAxisText(Math.min(cols - 2, centerCol + 2), rows - 1, '-Y', 11);
    if (centerRow + 1 < rows && centerCol + 1 < cols) {
      setCell(centerCol + 1, centerRow + 1, '0', 10);
    }
  }

  function drawOscilloscope(ramp, dt) {
    const isXY = state.scopeMode === 'xy';
    const decay = Math.pow(isXY ? 0.05 : 0.025, dt * (1.3 + state.speed * 0.5));
    for (let i = 0; i < scopeTrail.length; i++) scopeTrail[i] *= decay;

    const midX = (cols - 1) * 0.5;
    const midY = (rows - 1) * 0.5;
    const centerCol = Math.round(midX);
    const centerRow = Math.round(midY);

    if (isXY) {
      // Aspect-corrected Cartesian X (Left) vs Y (Right) oscilloscope plot
      const ry = rows * 0.43;
      const rx = Math.min(cols * 0.44, ry * (cellH / cellW));
      let prevX = null;
      let prevY = null;

      for (let i = 0; i < 256; i++) {
        const gx = Math.round(midX + normWaveX[i] * rx);
        const gy = Math.round(midY - normWaveY[i] * ry);
        if (prevX !== null) {
          plotScopeSegment(prevX, prevY, gx, gy, 1.0);
          if (state.mirror) {
            plotScopeSegment(cols - 1 - prevX, prevY, cols - 1 - gx, gy, 0.72);
            plotScopeSegment(prevX, rows - 1 - prevY, gx, rows - 1 - gy, 0.72);
          }
        } else if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
          scopeTrail[gy * cols + gx] = 1.0;
        }
        prevX = gx;
        prevY = gy;
      }
    } else {
      // Classic Y-T Oscilloscope (Time on X-axis, Amplitude on Y-axis)
      const amp = rows * 0.43;
      let prevY = null;

      for (let x = 0; x < cols; x++) {
        const sx = state.mirror ? Math.abs((x / Math.max(1, cols - 1)) * 2 - 1) : x / Math.max(1, cols - 1);
        const idx = Math.min(255, Math.floor(sx * 255));
        const y = Math.round(midY - normWave[idx] * amp);

        if (prevY !== null) {
          const y0 = Math.min(prevY, y);
          const y1 = Math.max(prevY, y);
          for (let yy = y0; yy <= y1; yy++) {
            if (yy >= 0 && yy < rows) scopeTrail[yy * cols + x] = 1.0;
          }
        } else if (y >= 0 && y < rows) {
          scopeTrail[y * cols + x] = 1.0;
        }

        const ey = Math.round(midY - normWave[(idx + 32) % 256] * 0.48 * amp);
        if (ey >= 0 && ey < rows) scopeTrail[ey * cols + x] = Math.max(scopeTrail[ey * cols + x], 0.45);
        prevY = y;
      }
    }

    // Draw X & Y axes under waveform, then overlay waveform, then crisp endpoint labels
    drawScopeAxes(centerCol, centerRow);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = scopeTrail[y * cols + x];
        if (v > 0.08) {
          setCell(x, y, v > 0.85 ? ramp[ramp.length - 1] : mapGlyph(ramp, v), mapColorIdx(v));
        }
      }
    }

    drawScopeLabels(centerCol, centerRow, isXY);
  }

  function drawRadial(ramp) {
    const cx = cols * 0.5;
    const cy = rows * 0.5;
    const aspect = cellW / cellH;
    const maxR = Math.min(cx * aspect, cy) * 0.96;
    const t = state.time * state.speed;
    const rot = t * (0.45 + state.bandMid * 1.1);
    const pulse = 1 + state.bandLow * 0.34 + state.beatPulse * 0.16;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const dx = (x - cx) * aspect;
        const dy = y - cy;
        const normR = Math.hypot(dx, dy) / Math.max(1, maxR);
        if (normR > 1.25) continue;

        let angle = Math.atan2(dy, dx) + rot;
        if (state.mirror) {
          const sector = Math.PI / 3;
          angle = Math.abs((((angle % sector) + sector) % sector) - sector / 2);
        }
        const normAngle = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const specVal = normSpec[Math.floor((normAngle / (Math.PI * 2)) * 180) % 180];

        const ringWave = Math.sin(normR * 15 - t * 3.8 - state.bandLow * 4) * 0.5 + 0.5;
        const targetRadius = (0.28 + specVal * 0.62) * pulse;
        const shellGlow = Math.exp(-Math.abs(normR - targetRadius) * 7.5);
        const coreGlow = Math.exp(-normR * 4.5) * (0.35 + state.bandLow * 0.85);
        const ripple = ringWave * (0.2 + state.bandHigh * 0.65) * Math.max(0, 1 - normR * 0.85);

        const intensity = Math.min(1, shellGlow * 0.95 + coreGlow + ripple * 0.45);
        if (intensity > 0.08) setCell(x, y, mapGlyph(ramp, intensity), mapColorIdx(intensity));
      }
    }
  }

  function drawTerrain(ramp) {
    const layers = Math.min(18, Math.max(8, Math.floor(rows * 0.55)));
    const snap = new Float32Array(cols);
    for (let x = 0; x < cols; x++) {
      const sx = state.mirror ? Math.abs((x / Math.max(1, cols - 1)) * 2 - 1) : x / Math.max(1, cols - 1);
      const centerBell = 0.55 + 0.45 * Math.sin((x / Math.max(1, cols - 1)) * Math.PI);
      snap[x] = normSpec[Math.min(255, Math.floor(sx * 190))] * centerBell;
    }
    terrainHistory.unshift(snap);
    if (terrainHistory.length > layers * 2) terrainHistory.length = layers * 2;

    const horizonMask = new Int16Array(cols).fill(rows);
    for (let l = 0; l < layers; l++) {
      const rowData = terrainHistory[Math.min(terrainHistory.length - 1, l)];
      if (!rowData) continue;

      const depth = l / Math.max(1, layers - 1);
      const baseY = Math.round(rows - 2 - depth * (rows * 0.68));
      const scaleH = (1 - depth * 0.42) * (rows * 0.48);

      for (let x = 0; x < cols; x++) {
        const px = Math.round(cols * 0.5 + (x - cols * 0.5) * (1 - depth * 0.24));
        if (px < 0 || px >= cols) continue;

        const ridgeY = Math.max(0, Math.min(rows - 1, Math.round(baseY - rowData[x] * scaleH)));
        if (ridgeY < horizonMask[px]) {
          const ridgeIntensity = Math.min(1, (1 - depth * 0.6) * (0.45 + rowData[x] * 0.75));
          const crestChar = rowData[x] > 0.55 ? '^' : rowData[x] > 0.25 ? '~' : '_';
          setCell(px, ridgeY, state.charsetKey === 'classic' ? crestChar : mapGlyph(ramp, ridgeIntensity), mapColorIdx(ridgeIntensity));

          const fillEnd = Math.min(horizonMask[px], ridgeY + 3);
          for (let fy = ridgeY + 1; fy < fillEnd; fy++) {
            const fade = Math.max(0.1, ridgeIntensity * (1 - (fy - ridgeY) * 0.32));
            setCell(px, fy, mapGlyph(ramp, fade * 0.55), mapColorIdx(fade * 0.65));
          }
          horizonMask[px] = ridgeY;
        }
      }
    }
  }

  function drawMatrix(ramp, dt) {
    const glyphs = state.charsetKey === 'matrix'
      ? CHARSETS.matrix.slice(2)
      : ramp.length > 3 ? ramp.slice(1) : '01ABCDEF';
    const speedMult = (0.7 + state.bandLow * 2.2 + state.bandHigh * 1.4) * state.speed;

    for (let x = 0; x < cols; x++) {
      const drop = matrixDrops[x];
      if (!drop) continue;
      const sx = state.mirror ? Math.abs((x / Math.max(1, cols - 1)) * 2 - 1) : x / Math.max(1, cols - 1);
      const colSpec = normSpec[Math.min(255, Math.floor(sx * 200))];

      drop.y += dt * (8 + drop.speed * 14) * (0.55 + colSpec * 1.6) * speedMult;
      const trailLen = Math.max(4, Math.floor(drop.len * (0.65 + colSpec * 1.1)));

      if (drop.y - trailLen > rows) {
        drop.y = -Math.random() * 8;
        drop.speed = 0.35 + Math.random() * 0.95;
        drop.seed = Math.floor(Math.random() * 10000);
      }

      const headY = Math.floor(drop.y);
      for (let i = 0; i < trailLen; i++) {
        const y = headY - i;
        if (y < 0 || y >= rows) continue;
        const norm = 1 - i / trailLen;
        const flick = Math.floor(state.time * (6 + state.bandHigh * 16) + drop.seed + y * 7);
        const ch = glyphs[Math.abs(flick) % glyphs.length];
        const intensity = i === 0 ? 1.0 : Math.min(0.92, norm * (0.55 + colSpec * 0.65));
        setCell(x, y, ch, mapColorIdx(intensity));
      }

      if (state.beatPulse > 0.25) {
        const waveRow = Math.floor(rows * (1 - state.beatPulse));
        if (waveRow >= 0 && waveRow < rows && charBuffer[waveRow][x] !== ' ') {
          colorBuffer[waveRow][x] = 32;
        }
      }
    }
  }

  function drawPlasma(ramp) {
    const t = state.time * state.speed;
    const bassWarp = 1.6 + state.bandLow * 4.5;
    const midFreq = 2.4 + state.bandMid * 4.0;
    const hiFreq = 0.8 + state.bandHigh * 2.5;

    for (let y = 0; y < rows; y++) {
      const ny = (y / Math.max(1, rows - 1)) * 2 - 1;
      for (let x = 0; x < cols; x++) {
        let nx = (x / Math.max(1, cols - 1)) * 2 - 1;
        if (state.mirror) nx = Math.abs(nx);

        const v1 = Math.sin(nx * bassWarp + t * 1.4);
        const v2 = Math.sin(ny * midFreq - t * 1.1);
        const v3 = Math.sin((nx + ny) * 2.6 + t * 0.9);
        const v4 = Math.sin(Math.hypot(nx + 0.5 * Math.sin(t * 0.6), ny + 0.5 * Math.cos(t * 0.5)) * (5.2 + hiFreq * 2.2) - t * 2.4);

        const intensity = Math.min(1, Math.max(0, (((v1 + v2 + v3 + v4) * 0.25) * 0.5 + 0.5) * (0.55 + state.bandLow * 0.55 + state.bandMid * 0.35)));
        if (intensity > 0.14) setCell(x, y, mapGlyph(ramp, intensity), mapColorIdx(intensity));
      }
    }
  }

  function drawLissajous(ramp, dt) {
    const decay = Math.pow(0.14, dt * (0.9 + state.speed * 0.4));
    for (let i = 0; i < orbitTrail.length; i++) orbitTrail[i] *= decay;

    const t = state.time * state.speed;
    const cx = (cols - 1) * 0.5;
    const cy = (rows - 1) * 0.5;
    const rx = cols * 0.42;
    const ry = rows * 0.42;
    const points = 180;
    const freqA = 2 + Math.floor(state.bandMid * 3);
    const freqB = 3 + Math.floor(state.bandHigh * 2);
    const phase = t * 1.35;

    for (let i = 0; i < points; i++) {
      const u = (i / points) * Math.PI * 2;
      const spec = normSpec[(i * 2) % 200];
      const wave = normWave[i % 256];
      const radiusMod = 0.68 + spec * 0.42 + state.beatPulse * 0.14;

      const x3 = Math.sin(freqA * u + phase) * radiusMod;
      const y3 = Math.sin(freqB * u + t * 0.8) * radiusMod;
      const z3 = Math.cos((freqA + 1) * u - t * 0.9) * 0.5 + wave * 0.25;

      const persp = 1 / (1.6 - z3 * 0.45);
      const gx = Math.round(cx + x3 * rx * persp);
      const gy = Math.round(cy + y3 * ry * persp);
      const bright = Math.min(1, 0.38 + (z3 + 0.6) * 0.45 + spec * 0.35);

      if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
        orbitTrail[gy * cols + gx] = Math.max(orbitTrail[gy * cols + gx], bright);
        if (state.mirror) {
          const mx = cols - 1 - gx;
          orbitTrail[gy * cols + mx] = Math.max(orbitTrail[gy * cols + mx], bright);
        }
      }
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = orbitTrail[y * cols + x];
        if (v > 0.06) setCell(x, y, mapGlyph(ramp, v), mapColorIdx(v));
      }
    }
  }

  function drawFire(ramp) {
    const bottomOffset = (rows - 1) * cols;
    for (let x = 0; x < cols; x++) {
      const sx = state.mirror ? Math.abs((x / Math.max(1, cols - 1)) * 2 - 1) : x / Math.max(1, cols - 1);
      const spec = normSpec[Math.min(255, Math.floor(sx * 180))];
      fireGrid[bottomOffset + x] = Math.min(1.2, Math.random() * 0.25 + spec * 1.15 + state.beatPulse * 0.3);
    }

    const cooling = Math.max(0.02, (0.95 / rows) * (1.25 - state.bandLow * 0.45));
    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols; x++) {
        const below = (y + 1) * cols + x;
        const left = (y + 1) * cols + Math.max(0, x - 1);
        const right = (y + 1) * cols + Math.min(cols - 1, x + 1);
        const below2 = Math.min(rows - 1, y + 2) * cols + x;
        const avg = (fireGrid[below] * 1.6 + fireGrid[left] + fireGrid[right] + fireGrid[below2] * 0.9) / 4.5;
        const dstX = Math.max(0, Math.min(cols - 1, x + (Math.floor(Math.random() * 3) - 1)));
        fireGrid[y * cols + dstX] = Math.max(0, avg - cooling * (0.7 + Math.random() * 0.65));
      }
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const heat = Math.min(1, fireGrid[y * cols + x]);
        if (heat > 0.08) setCell(x, y, mapGlyph(ramp, heat), mapColorIdx(heat));
      }
    }
  }

  function drawFerrofluid(ramp, dt) {
    // 1. Update viscous magnetic field & spring-coupled orbiting metaball droplets
    const targetField = Math.min(1.25, state.bandLow * 0.85 + state.bandMid * 0.35 + state.beatPulse * 0.55);
    const riseRate = targetField > ferroState.field ? 12.0 : 4.2;
    ferroState.field += (targetField - ferroState.field) * Math.min(1, dt * riseRate);
    ferroState.phase += dt * (0.55 + state.bandMid * 1.15) * state.speed;

    const field = ferroState.field;
    const rot = ferroState.phase;
    const droplets = ferroState.droplets;
    const dropPositions = [];

    for (let i = 0; i < droplets.length; i++) {
      const d = droplets[i];
      const spec = normSpec[d.freqBin] || 0;
      d.angle += dt * d.orbitSpeed * (0.65 + state.bandMid * 0.9) * state.speed;
      const targetDist = 0.42 + field * 0.34 + spec * 0.32 + state.beatPulse * 0.14;
      const springAcc = (targetDist - d.dist) * 26.0 - d.vel * 5.6;
      d.vel += springAcc * dt;
      d.dist = Math.max(0.28, Math.min(1.06, d.dist + d.vel * dt));

      const rDyn = d.radius * (0.82 + spec * 0.48 + state.beatPulse * 0.18);
      const dx = Math.cos(d.angle) * d.dist;
      const dy = Math.sin(d.angle) * d.dist;
      dropPositions.push({ x: dx, y: dy, r2: rDyn * rDyn });
      if (state.mirror) {
        dropPositions.push({ x: -dx, y: dy, r2: rDyn * rDyn * 0.85 });
      }
    }

    // 2. Pass 1: Evaluate Rosensweig spiked core + metaball droplet potential field
    const cx = (cols - 1) * 0.5;
    const cy = (rows - 1) * 0.5;
    const aspect = cellW / cellH;
    const scale = Math.max(1, Math.min(cx * aspect, cy) * 0.84);
    const invScale = 1 / scale;

    const spikeCount = 10;
    const baseR = 0.40 + field * 0.13;
    const primaryAmp = 0.13 + field * 0.36;
    const secondaryAmp = 0.03 + state.bandHigh * 0.14;

    for (let y = 0; y < rows; y++) {
      const v = (y - cy) * invScale;
      const rowOff = y * cols;
      for (let x = 0; x < cols; x++) {
        const u = (x - cx) * aspect * invScale;
        const r2 = u * u + v * v;
        const r = Math.sqrt(r2);

        let theta = Math.atan2(v, u);
        if (state.mirror) theta = Math.abs(theta);
        const normAngle = ((theta + Math.PI) / (Math.PI * 2)) % 1;
        const specIdx = Math.floor(normAngle * 140) % 140;
        const localSpec = normSpec[specIdx];

        // Sharply pointed Rosensweig magnetic spikes (high-exponent cosine crests)
        const c1 = 0.5 + 0.5 * Math.cos(theta * spikeCount - rot);
        const spike1 = Math.pow(c1, 2.7) * (primaryAmp + localSpec * 0.24);

        const c2 = 0.5 + 0.5 * Math.cos(theta * (spikeCount * 2) + rot * 1.65);
        const spike2 = Math.pow(c2, 3.2) * secondaryAmp;

        const contourR = baseR + spike1 + spike2;
        let pot = (contourR * contourR) / (r2 + 0.042);

        // Smooth metaball union with orbiting ferro-droplets (creates stretching liquid necks)
        for (let k = 0; k < dropPositions.length; k++) {
          const dp = dropPositions[k];
          const ddx = u - dp.x;
          const ddy = v - dp.y;
          pot += dp.r2 / (ddx * ddx + ddy * ddy + 0.0065);
        }

        ferroGrid[rowOff + x] = pot;
      }
    }

    // 3. Pass 2: 3D surface normal & wet metallic specular/rim shading in ASCII
    // Subtle moving key light to catch glossy liquid curves
    const lx = -0.58 + Math.sin(rot * 0.6) * 0.16;
    const ly = -0.66 + Math.cos(rot * 0.5) * 0.14;
    const lz = 0.48;
    const lLen = Math.hypot(lx, ly, lz);
    const lnx = lx / lLen, lny = ly / lLen, lnz = lz / lLen;

    // Secondary rim light from bottom-right
    const r2x = 0.62, r2y = 0.58, r2z = 0.52;

    for (let y = 0; y < rows; y++) {
      const rowOff = y * cols;
      const yUp = Math.max(0, y - 1) * cols;
      const yDn = Math.min(rows - 1, y + 1) * cols;
      const v = (y - cy) * invScale;

      for (let x = 0; x < cols; x++) {
        const pot = ferroGrid[rowOff + x];

        if (pot < 0.96) {
          // Subtle magnetic flux shimmer right outside energized spike tips
          if (pot > 0.76 && field > 0.32) {
            const aura = (pot - 0.76) / 0.20;
            if (aura * field > 0.26 && ((x * 7 + y * 13) % 3 === 0)) {
              setCell(x, y, '·', Math.min(7, 2 + Math.floor(aura * 5)));
            }
          }
          continue;
        }

        const xLt = Math.max(0, x - 1);
        const xRt = Math.min(cols - 1, x + 1);
        const gx = (ferroGrid[rowOff + xRt] - ferroGrid[rowOff + xLt]) * 0.5;
        const gy = (ferroGrid[yDn + x] - ferroGrid[yUp + x]) * 0.5;

        // 3D normal from potential gradient (steeper near spikes/edges, rounded inside)
        const gz = 0.28 + Math.min(0.95, (pot - 0.96) * 0.35);
        const nLen = Math.hypot(gx, gy, gz) || 1;
        const nx = -gx / nLen;
        const ny = -gy / nLen;
        const nz = gz / nLen;

        // Diffuse + sharp wet specular + counter-rim + crisp edge Fresnel glow
        const ndl = Math.max(0, nx * lnx + ny * lny + nz * lnz);
        const hx = lnx, hy = lny, hz = lnz + 1.0;
        const hLen = Math.hypot(hx, hy, hz);
        const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen);
        const specHighlight = Math.pow(ndh, 11) * (0.95 + state.bandHigh * 0.45);

        const rimLight = Math.pow(Math.max(0, nx * r2x + ny * r2y + nz * r2z), 3) * 0.42;
        const edgeRim = Math.exp(-Math.abs(pot - 1.08) * 4.8) * (0.68 + state.beatPulse * 0.32);

        // Dark liquid interior with subtle harmonic oil-ripple reflection
        const u = (x - cx) * aspect * invScale;
        const dist = Math.hypot(u, v);
        const ripple = (0.5 + 0.5 * Math.sin(dist * 17 - rot * 3.2 - field * 4.5)) * 0.14;
        const darkCore = 0.13 + ndl * 0.24 + ripple;

        const shade = Math.min(1, darkCore + edgeRim * 0.72 + specHighlight + rimLight);
        setCell(x, y, mapGlyph(ramp, shade), mapColorIdx(shade));
      }
    }
  }

  // ==========================================================================
  // 9. CANVAS RENDERER & BACKGROUND-EFFICIENT LOOP
  // ==========================================================================
  function paintGridToCanvas() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.fillStyle = activeTheme.bg;
    ctx.fillRect(0, 0, w, h);

    const offsetX = Math.floor((w - cols * cellW) * 0.5);
    const offsetY = Math.floor((h - rows * cellH) * 0.5);

    ctx.font = `600 ${state.fontSize}px ui-monospace, "SFMono-Regular", "Cascadia Code", "Fira Code", Menlo, Consolas, monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    const enableGlow = state.crtGlow && !state.reducedMotion;
    ctx.shadowColor = activeTheme.glow;
    ctx.shadowBlur = enableGlow ? (activeTheme.isLight ? 2 : 7) : 0;

    let currentColor = -1;
    for (let r = 0; r < rows; r++) {
      const py = offsetY + r * cellH;
      const rowChars = charBuffer[r];
      const rowCols = colorBuffer[r];
      for (let c = 0; c < cols; c++) {
        const ch = rowChars[c];
        if (ch === ' ') continue;
        const ci = rowCols[c];
        if (ci !== currentColor) {
          currentColor = ci;
          ctx.fillStyle = themePaletteLUT[ci] || themePaletteLUT[16];
        }
        ctx.fillText(ch, offsetX + c * cellW, py);
      }
    }
    ctx.shadowBlur = 0;
  }

  function renderFrame(dt) {
    if (!state.isFrozen) {
      state.time += dt;
      sampleAudioSignal(dt);
      clearGrid();
      const ramp = getRamp();
      switch (state.pattern) {
        case 'spectrum':   drawSpectrum(ramp, dt); break;
        case 'waveform':   drawOscilloscope(ramp, dt); break;
        case 'radial':     drawRadial(ramp); break;
        case 'terrain':    drawTerrain(ramp); break;
        case 'matrix':     drawMatrix(ramp, dt); break;
        case 'plasma':     drawPlasma(ramp); break;
        case 'lissajous':  drawLissajous(ramp, dt); break;
        case 'fire':       drawFire(ramp); break;
        case 'ferrofluid': drawFerrofluid(ramp, dt); break;
        default:           drawSpectrum(ramp, dt);
      }
    }
    paintGridToCanvas();
  }

  let rafId = null;
  let lastTs = 0;
  let fpsFrames = 0;
  let fpsAccum = 0;
  let meterTick = 0;

  function tick(ts) {
    rafId = null;
    if (state.isOffscreen || state.isDocHidden) return;
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    renderFrame(state.reducedMotion ? rawDt * 0.55 : rawDt);

    fpsFrames++;
    fpsAccum += rawDt;
    if (fpsAccum >= 0.5) {
      state.fps = Math.round(fpsFrames / fpsAccum);
      hudFps.textContent = `${state.fps} fps`;
      fpsFrames = 0;
      fpsAccum = 0;
    }

    meterTick++;
    if (meterTick % 2 === 0) {
      meterLow.style.width = `${Math.round(state.bandLow * 100)}%`;
      meterMid.style.width = `${Math.round(state.bandMid * 100)}%`;
      meterHigh.style.width = `${Math.round(state.bandHigh * 100)}%`;
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId !== null || state.isOffscreen || state.isDocHidden) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if ('contentVisibility' in document.documentElement.style) {
    stageWrapper.addEventListener('contentvisibilityautostatechange', (e) => {
      state.isOffscreen = !!e.skipped;
      if (state.isOffscreen) stopLoop();
      else startLoop();
    });
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        state.isOffscreen = !entries.some((entry) => entry.isIntersecting);
        if (state.isOffscreen) stopLoop();
        else startLoop();
      },
      { rootMargin: '180px' }
    );
    io.observe(stageWrapper);
  }

  document.addEventListener('visibilitychange', () => {
    state.isDocHidden = document.hidden;
    if (state.isDocHidden) stopLoop();
    else startLoop();
  });

  // ==========================================================================
  // 10. UI BUILDERS & EVENT WIRING
  // ==========================================================================
  function updatePressedButtons(container, activeVal, dataAttr) {
    container.querySelectorAll('button').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset[dataAttr] === activeVal));
    });
  }

  function buildPatternButtons() {
    patternButtonsEl.innerHTML = '';
    PATTERNS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.pattern = p.id;
      btn.setAttribute('aria-pressed', String(state.pattern === p.id));
      btn.className = 'btn mode-btn';
      btn.innerHTML = `<span class="mono key-index">${p.short}</span><span>${p.name}</span>`;
      btn.addEventListener('click', () => selectPattern(p.id));
      patternButtonsEl.appendChild(btn);
    });
  }

  function renderThemeSwatches() {
    themeButtonsEl.innerHTML = '';
    THEMES.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.theme = t.id;
      btn.setAttribute('aria-pressed', String(state.themeId === t.id));
      btn.className = 'btn mode-btn';
      const dots = t.swatches
        .map((c) => `<span class="swatch-dot" style="background:${c}"></span>`)
        .join('');
      btn.innerHTML = `<span class="swatch-group" aria-hidden="true">${dots}</span><span>${t.name}</span>`;
      btn.addEventListener('click', () => applyTheme(t.id));
      themeButtonsEl.appendChild(btn);
    });
  }

  function setScopeMode(mode, shouldAnnounce = true) {
    state.scopeMode = mode === 'xy' ? 'xy' : 'yt';
    scopeModeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.scopeMode === state.scopeMode));
    });
    if (scopeTrail) scopeTrail.fill(0);
    if (state.pattern === 'waveform') {
      hudPattern.textContent = state.scopeMode === 'xy' ? 'OSCILLOSCOPE X-Y' : 'OSCILLOSCOPE Y-T';
    }
    saveSettings();
    if (shouldAnnounce) {
      announce(`Oscilloscope switched to ${state.scopeMode === 'xy' ? 'X-Y vector' : 'Y-T time'} mode`);
    }
  }

  scopeModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => setScopeMode(btn.dataset.scopeMode));
  });

  function selectPattern(id, shouldAnnounce = true) {
    const found = PATTERNS.find((p) => p.id === id);
    if (!found) return;
    state.pattern = found.id;
    hudPattern.textContent =
      found.id === 'waveform'
        ? state.scopeMode === 'xy'
          ? 'OSCILLOSCOPE X-Y'
          : 'OSCILLOSCOPE Y-T'
        : found.name.toUpperCase();
    scopeModeGroup.classList.toggle('is-hidden', found.id !== 'waveform');
    updatePressedButtons(patternButtonsEl, found.id, 'pattern');
    if (scopeTrail) scopeTrail.fill(0);
    if (orbitTrail) orbitTrail.fill(0);
    if (fireGrid) fireGrid.fill(0);
    terrainHistory = [];
    saveSettings();
    if (shouldAnnounce) announce(`Pattern switched to ${found.name}`);
    if (state.isFrozen) {
      state.isFrozen = false;
      freezeBtn.setAttribute('aria-pressed', 'false');
      freezeBtn.textContent = 'Freeze';
    }
  }

  function syncSliderCSS(el) {
    el.style.setProperty('--attr-min', el.min || '0');
    el.style.setProperty('--attr-max', el.max || '100');
    el.style.setProperty('--control-value', el.value);
  }

  function bindSlider(el, onChange) {
    syncSliderCSS(el);
    el.addEventListener('input', () => {
      syncSliderCSS(el);
      onChange(parseFloat(el.value));
      saveSettings();
    });
  }

  function densityLabelFor(val) {
    return val >= 18 ? 'Ultra' : val >= 15 ? 'Fine' : val >= 12 ? 'Medium' : 'Chunky';
  }

  // Restore saved slider & control values
  densitySlider.value = String(state.densityVal);
  densityReadout.textContent = densityLabelFor(state.densityVal);
  gainSlider.value = String(state.gain);
  gainReadout.textContent = `${state.gain.toFixed(1)}×`;
  smoothSlider.value = String(state.smoothing);
  smoothReadout.textContent = `${Math.round(state.smoothing * 100)}%`;
  speedSlider.value = String(state.speed);
  speedReadout.textContent = `${state.speed.toFixed(1)}×`;
  charsetSelect.value = state.charsetKey;
  grooveSelect.value = state.groove;
  crtBtn.setAttribute('aria-pressed', String(state.crtGlow));
  crtOverlay.classList.toggle('is-active', state.crtGlow);
  mirrorBtn.setAttribute('aria-pressed', String(state.mirror));
  invertBtn.setAttribute('aria-pressed', String(state.invertRamp));
  rawAudioBtn.setAttribute('aria-pressed', String(state.rawAudio));
  monitorBtn.setAttribute('aria-pressed', String(state.monitorInput));

  bindSlider(densitySlider, (val) => {
    state.densityVal = val;
    state.fontSize = Math.max(8, Math.min(20, 26 - Math.round(val)));
    resizeCanvas();
    const label = densityLabelFor(val);
    densityReadout.textContent = label;
    densitySlider.setAttribute('aria-valuetext', `${label} (${cols} by ${rows} grid)`);
  });

  bindSlider(gainSlider, (val) => {
    state.gain = val;
    const txt = `${val.toFixed(1)}×`;
    gainReadout.textContent = txt;
    gainSlider.setAttribute('aria-valuetext', `${txt} sensitivity`);
  });

  bindSlider(smoothSlider, (val) => {
    state.smoothing = val;
    const pct = `${Math.round(val * 100)}%`;
    smoothReadout.textContent = pct;
    smoothSlider.setAttribute('aria-valuetext', `${pct} smoothing`);
  });

  bindSlider(speedSlider, (val) => {
    state.speed = val;
    const txt = `${val.toFixed(1)}×`;
    speedReadout.textContent = txt;
    speedSlider.setAttribute('aria-valuetext', `${txt} speed`);
  });

  syncSliderCSS(seekSlider);
  seekSlider.addEventListener('pointerdown', () => { isSeeking = true; });
  seekSlider.addEventListener('input', () => {
    syncSliderCSS(seekSlider);
    fileTimeCurrent.textContent = formatTime(parseFloat(seekSlider.value));
  });
  seekSlider.addEventListener('change', () => {
    if (fileAudioEl && Number.isFinite(fileAudioEl.duration)) {
      fileAudioEl.currentTime = parseFloat(seekSlider.value);
    }
    isSeeking = false;
  });

  // Audio source & device picker listeners
  sourceButtons.forEach((btn) => {
    btn.addEventListener('click', () => setSource(btn.dataset.source));
  });

  deviceSelect.addEventListener('change', () => {
    state.selectedDeviceId = deviceSelect.value;
    saveSettings();
    const label = deviceSelect.options[deviceSelect.selectedIndex]?.text || 'Audio Input';
    announce(`Selected audio input ${label}`);
    if (state.isPlaying && state.source === 'device') {
      startDeviceInput();
    }
  });

  refreshDevicesBtn.addEventListener('click', () => {
    populateAudioDevices(true);
  });

  rawAudioBtn.addEventListener('click', () => {
    state.rawAudio = !state.rawAudio;
    rawAudioBtn.setAttribute('aria-pressed', String(state.rawAudio));
    saveSettings();
    announce(state.rawAudio ? 'Raw audio enabled' : 'Voice processing enabled');
    if (state.isPlaying && state.source === 'device') {
      startDeviceInput();
    }
  });

  monitorBtn.addEventListener('click', () => {
    state.monitorInput = !state.monitorInput;
    monitorBtn.setAttribute('aria-pressed', String(state.monitorInput));
    updateMasterMonitorGain();
    announce(state.monitorInput ? 'Input speaker monitoring enabled' : 'Input speaker monitoring muted');
  });

  grooveSelect.addEventListener('change', () => {
    state.groove = grooveSelect.value;
    saveSettings();
    if (state.isPlaying && state.source === 'synth') {
      statusSubtitle.textContent = `Synthesizer playing: ${grooveSelect.options[grooveSelect.selectedIndex].text}`;
    }
    announce(`Synth groove set to ${grooveSelect.options[grooveSelect.selectedIndex].text}`);
  });

  audioFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) loadAudioFile(file);
  });

  playToggleBtn.addEventListener('click', () => {
    if (state.isPlaying) stopAudio();
    else startAudio();
  });

  muteBtn.addEventListener('click', () => {
    state.isMuted = !state.isMuted;
    muteBtn.setAttribute('aria-pressed', String(state.isMuted));
    muteBtn.setAttribute('aria-label', state.isMuted ? 'Unmute speaker output' : 'Mute speaker output');
    volOnIcon.classList.toggle('is-hidden', state.isMuted);
    volOffIcon.classList.toggle('is-hidden', !state.isMuted);
    updateMasterMonitorGain();
    announce(state.isMuted ? 'Audio muted' : 'Audio unmuted');
  });

  charsetSelect.addEventListener('change', () => {
    state.charsetKey = charsetSelect.value;
    saveSettings();
    announce(`Character set changed to ${charsetSelect.options[charsetSelect.selectedIndex].text}`);
  });

  crtBtn.addEventListener('click', () => {
    state.crtGlow = !state.crtGlow;
    crtBtn.setAttribute('aria-pressed', String(state.crtGlow));
    crtOverlay.classList.toggle('is-active', state.crtGlow);
    saveSettings();
    if (state.isFrozen) paintGridToCanvas();
    announce(state.crtGlow ? 'CRT glow enabled' : 'CRT glow disabled');
  });

  mirrorBtn.addEventListener('click', () => {
    state.mirror = !state.mirror;
    mirrorBtn.setAttribute('aria-pressed', String(state.mirror));
    saveSettings();
    announce(state.mirror ? 'Mirror symmetry enabled' : 'Mirror symmetry disabled');
  });

  invertBtn.addEventListener('click', () => {
    state.invertRamp = !state.invertRamp;
    invertBtn.setAttribute('aria-pressed', String(state.invertRamp));
    saveSettings();
    announce(state.invertRamp ? 'Glyph ramp inverted' : 'Glyph ramp normal');
  });

  freezeBtn.addEventListener('click', () => {
    state.isFrozen = !state.isFrozen;
    freezeBtn.setAttribute('aria-pressed', String(state.isFrozen));
    freezeBtn.textContent = state.isFrozen ? 'Resume' : 'Freeze';
    announce(state.isFrozen ? 'Frame frozen' : 'Frame resumed');
  });

  copyAsciiBtn.addEventListener('click', async () => {
    const text = charBuffer.map((row) => row.join('')).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      const orig = copyAsciiBtn.textContent;
      copyAsciiBtn.textContent = 'Copied!';
      announce('ASCII frame copied to clipboard');
      setTimeout(() => { copyAsciiBtn.textContent = orig; }, 1400);
    } catch (_) {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ascii-${state.pattern}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      announce('ASCII frame downloaded as text file');
    }
  });

  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (!document.fullscreenElement) {
        await stageWrapper.requestFullscreen();
        fullscreenBtn.textContent = 'Exit';
      } else {
        await document.exitFullscreen();
        fullscreenBtn.textContent = 'Expand';
      }
    } catch (_) {
      const wrap = canvas.parentElement;
      const isExpanded = wrap.dataset.expanded === 'true';
      wrap.dataset.expanded = String(!isExpanded);
      wrap.style.height = isExpanded ? '' : '75dvh';
      fullscreenBtn.textContent = isExpanded ? 'Expand' : 'Compact';
      resizeCanvas();
    }
  });

  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.textContent = document.fullscreenElement ? 'Exit' : 'Expand';
    resizeCanvas();
  });

  randomizeBtn.addEventListener('click', () => {
    const nextPattern = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const nextTheme = THEMES[Math.floor(Math.random() * THEMES.length)];
    const charKeys = Object.keys(CHARSETS);
    const nextChar = charKeys[Math.floor(Math.random() * charKeys.length)];

    selectPattern(nextPattern.id, false);
    applyTheme(nextTheme.id, false);
    state.charsetKey = nextChar;
    charsetSelect.value = nextChar;
    state.mirror = Math.random() > 0.55;
    mirrorBtn.setAttribute('aria-pressed', String(state.mirror));
    saveSettings();
    announce(`Shuffled to ${nextPattern.name} with ${nextTheme.name}`);
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    stageWrapper.addEventListener(evt, (e) => {
      e.preventDefault();
      stageWrapper.classList.add('is-dragging');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    stageWrapper.addEventListener(evt, (e) => {
      e.preventDefault();
      stageWrapper.classList.remove('is-dragging');
    });
  });

  stageWrapper.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file && file.type.startsWith('audio/')) {
      loadAudioFile(file);
    } else if (file) {
      statusSubtitle.textContent = 'Unsupported file type — please drop an audio file (MP3, WAV, OGG, FLAC)';
    }
  });

  document.addEventListener('keydown', (e) => {
    const active = document.activeElement;
    const tag = active && active.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === ' ') {
      if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return;
      e.preventDefault();
      if (state.isPlaying) stopAudio();
      else startAudio();
      return;
    }

    if (e.key >= '1' && e.key <= '9') {
      const p = PATTERNS[parseInt(e.key, 10) - 1];
      if (p) selectPattern(p.id);
      return;
    }

    const k = e.key.toLowerCase();
    if (k === 't') {
      const idx = THEMES.findIndex((t) => t.id === state.themeId);
      applyTheme(THEMES[(idx + 1) % THEMES.length].id);
    } else if (k === 'c') {
      const keys = Object.keys(CHARSETS);
      const next = keys[(keys.indexOf(state.charsetKey) + 1) % keys.length];
      state.charsetKey = next;
      charsetSelect.value = next;
      saveSettings();
      announce(`Character set changed to ${next}`);
    } else if (k === 'f') {
      freezeBtn.click();
    } else if (k === 'm') {
      muteBtn.click();
    } else if (k === 's') {
      crtBtn.click();
    } else if (k === 'x' && state.pattern === 'waveform') {
      setScopeMode(state.scopeMode === 'xy' ? 'yt' : 'xy');
    }
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    state.reducedMotion = e.matches;
  });

  const ro = new ResizeObserver(() => resizeCanvas());
  ro.observe(canvas.parentElement);

  // ==========================================================================
  // 11. INITIALIZE
  // ==========================================================================
  syncSchemeUI();
  buildPatternButtons();
  renderThemeSwatches();
  setScopeMode(state.scopeMode, false);
  setSource(state.source, false);
  applyTheme(state.themeId, false);
  selectPattern(state.pattern, false);
  resizeCanvas();
  startLoop();
})();
