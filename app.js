(() => {
  "use strict";

  // =========================================================================
  // 1. CONFIGURATION & CONSTANTS
  // =========================================================================
  const STORAGE_KEYS = {
    warningAccepted: "voltx9_warning_accepted_v1",
    prefs: "voltx9_prefs_v1"
  };

  const SKINS = {
    tactical: {
      name: "Tactical",
      accent: "#ffd000",
      accent2: "#ff9100",
      arcCore: "#fffef0",
      arcRgb: [255, 208, 0],
      haloStroke: "rgba(255, 208, 0, 0.16)",
      haloStrokeDim: "rgba(255, 208, 0, 0.12)",
      midStroke: "rgba(255, 208, 0, 0.78)",
      coronaOuter: "rgba(255, 208, 0, 0.09)",
      coronaMid: "rgba(255, 208, 0, 0.20)",
      coronaInner: "rgba(255, 254, 240, 0.74)",
      sparkColor: "#ffa828",
      sparkHotColor: "#fffce8",
      themeColor: "#05070d"
    },
    volt: {
      name: "Volt",
      accent: "#00e5ff",
      accent2: "#0ea5e9",
      arcCore: "#f0fdff",
      arcRgb: [0, 229, 255],
      haloStroke: "rgba(0, 229, 255, 0.16)",
      haloStrokeDim: "rgba(0, 229, 255, 0.12)",
      midStroke: "rgba(0, 229, 255, 0.78)",
      coronaOuter: "rgba(0, 229, 255, 0.09)",
      coronaMid: "rgba(0, 229, 255, 0.20)",
      coronaInner: "rgba(240, 253, 255, 0.74)",
      sparkColor: "#6ef2ff",
      sparkHotColor: "#fffce8",
      themeColor: "#05070d"
    },
    plasma: {
      name: "Plasma",
      accent: "#d946ef",
      accent2: "#8b5cf6",
      arcCore: "#fdf4ff",
      arcRgb: [217, 70, 239],
      haloStroke: "rgba(217, 70, 239, 0.16)",
      haloStrokeDim: "rgba(217, 70, 239, 0.12)",
      midStroke: "rgba(217, 70, 239, 0.78)",
      coronaOuter: "rgba(217, 70, 239, 0.09)",
      coronaMid: "rgba(217, 70, 239, 0.20)",
      coronaInner: "rgba(253, 244, 255, 0.74)",
      sparkColor: "#e879f9",
      sparkHotColor: "#fffce8",
      themeColor: "#05070d"
    }
  };

  function detectMobileProfile() {
    const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    return Boolean(coarse || window.innerWidth < 768);
  }

  let isMobileProfile = detectMobileProfile();

  const INTENSITIES = {
    light: {
      label: "NHẸ",
      voltageBase: 500,
      voltageJitter: 28,
      voltageText: (v) => `${v}`,
      unit: "kV",
      drainPerSec: 4.5,
      boltCount: 2,
      mobileBoltCount: 1,
      displacement: 15,
      branchChance: 0.22,
      sparksPerFrame: 2,
      mobileSparksPerFrame: 1,
      freqBase: 92,
      freqMod: 18,
      filterFreq: 2100,
      filterQ: 1.4,
      gain: 0.26,
      crackleHz: 22,
      // Long single pattern (~1.2s) so vibrate() is not called frequently
      vibratePattern: [55, 45, 45, 45, 55, 45, 45, 45, 55, 45, 45, 45, 55, 45, 45, 45, 55, 45, 45, 45, 55, 45, 45, 45],
      vibrateRepeatMs: 1220,
      jitterAmp: "1.6px",
      jitterSpeed: "84ms",
      strobeIntervalMs: 105,
      strobePeak: 0.34,
      pulseOnMs: 280,
      pulseOffMs: 260,
      // Max ~3 toggles/sec for low-end Android camera drivers
      torchPeriodMs: 340
    },
    heavy: {
      label: "MẠNH",
      voltageBase: 985,
      voltageJitter: 24,
      voltageText: (v) => `${Math.min(999, Math.max(950, v))}`,
      unit: "kV",
      drainPerSec: 9.5,
      boltCount: 3,
      mobileBoltCount: 2,
      displacement: 22,
      branchChance: 0.34,
      sparksPerFrame: 3,
      mobileSparksPerFrame: 2,
      freqBase: 118,
      freqMod: 32,
      filterFreq: 3100,
      filterQ: 1.15,
      gain: 0.42,
      crackleHz: 32,
      // Long single pattern (~1.4s)
      vibratePattern: [75, 25, 55, 20, 90, 25, 75, 25, 55, 20, 90, 25, 75, 25, 55, 20, 90, 25, 75, 25, 55, 20, 90, 25],
      vibrateRepeatMs: 1420,
      jitterAmp: "2.8px",
      jitterSpeed: "62ms",
      strobeIntervalMs: 78,
      strobePeak: 0.52,
      pulseOnMs: 230,
      pulseOffMs: 170,
      // Max ~3.3 toggles/sec
      torchPeriodMs: 300
    },
    overload: {
      label: "QUÁ TẢI",
      voltageBase: 1500,
      voltageJitter: 120,
      voltageText: (_v, tick) => (tick % 8 < 5 ? "MAX" : "1.5M"),
      unit: "V",
      drainPerSec: 17.5,
      boltCount: 3,
      mobileBoltCount: 2,
      displacement: 28,
      branchChance: 0.45,
      sparksPerFrame: 4,
      mobileSparksPerFrame: 2,
      freqBase: 142,
      freqMod: 54,
      filterFreq: 4200,
      filterQ: 0.9,
      gain: 0.58,
      crackleHz: 42,
      // Long single pattern (~1.6s)
      vibratePattern: [100, 18, 70, 14, 110, 18, 70, 14, 100, 18, 70, 14, 110, 18, 70, 14, 100, 18, 70, 14, 110, 18, 70, 14, 100, 18, 70, 14, 110, 18, 70, 14],
      vibrateRepeatMs: 1620,
      jitterAmp: "4.0px",
      jitterSpeed: "48ms",
      strobeIntervalMs: 58,
      strobePeak: 0.68,
      pulseOnMs: 190,
      pulseOffMs: 110,
      // Max ~3.8 toggles/sec
      torchPeriodMs: 260
    }
  };

  const MODE_LABELS = {
    momentary: "GIỮ",
    lock: "KHÓA",
    pulse: "XUNG"
  };

  // =========================================================================
  // 2. DOM REFERENCES
  // =========================================================================
  const dom = {
    body: document.body,
    metaThemeColor: document.getElementById("metaThemeColor"),
    strobeOverlay: document.getElementById("strobeOverlay"),
    deviceWrapper: document.getElementById("deviceWrapper"),
    stunDevice: document.getElementById("stunDevice"),
    electrodeZone: document.getElementById("electrodeZone"),
    arcCanvas: document.getElementById("arcCanvas"),
    ledStatusBadge: document.getElementById("ledStatusBadge"),
    ledSpec: document.getElementById("ledSpec"),
    ledVoltage: document.getElementById("ledVoltage"),
    ledUnit: document.getElementById("ledUnit"),
    ledChargeText: document.getElementById("ledChargeText"),
    capBarFill: document.getElementById("capBarFill"),
    safetyRow: document.querySelector(".safety-row"),
    safetyHint: document.getElementById("safetyHint"),
    safetySwitch: document.getElementById("safetySwitch"),
    triggerBtn: document.getElementById("triggerBtn"),
    triggerLabel: document.getElementById("triggerLabel"),
    triggerSub: document.getElementById("triggerSub"),
    badgeVibrate: document.getElementById("badgeVibrate"),
    badgeTorch: document.getElementById("badgeTorch"),
    btnSound: document.getElementById("btnSound"),
    btnVibrate: document.getElementById("btnVibrate"),
    btnStrobe: document.getElementById("btnStrobe"),
    btnTorch: document.getElementById("btnTorch"),
    toast: document.getElementById("toast"),
    warningModal: document.getElementById("warningModal"),
    btnAcceptWarning: document.getElementById("btnAcceptWarning"),
    skinBtns: Array.from(document.querySelectorAll("[data-skin-select]")),
    intensityBtns: Array.from(document.querySelectorAll("[data-intensity-select]")),
    modeBtns: Array.from(document.querySelectorAll("[data-mode-select]"))
  };

  // =========================================================================
  // 3. STATE MANAGEMENT
  // =========================================================================
  const state = {
    warningAccepted: false,
    safetyOn: true,
    mode: "momentary", // momentary | lock | pulse
    intensity: "heavy", // light | heavy | overload
    skin: "tactical", // tactical | volt | plasma
    soundEnabled: true,
    vibrateEnabled: true,
    strobeEnabled: true,
    torchEnabled: false,
    triggerHeld: false,
    lockEngaged: false,
    pulseEngaged: false,
    pulsePhaseOn: false,
    firing: false,
    cooldown: false,
    charge: 100,
    displayTick: 0,
    toastTimer: null,
    activePointerId: null,
    lastFrameTime: 0,
    arcFramesRendered: 0
  };

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }

  function loadPreferences() {
    state.warningAccepted = safeStorageGet(STORAGE_KEYS.warningAccepted) === "1";
    const raw = safeStorageGet(STORAGE_KEYS.prefs);
    if (!raw) return;
    try {
      const prefs = JSON.parse(raw);
      if (prefs.skin && SKINS[prefs.skin]) state.skin = prefs.skin;
      if (prefs.intensity && INTENSITIES[prefs.intensity]) state.intensity = prefs.intensity;
      if (prefs.mode && MODE_LABELS[prefs.mode]) state.mode = prefs.mode;
      if (typeof prefs.soundEnabled === "boolean") state.soundEnabled = prefs.soundEnabled;
      if (typeof prefs.vibrateEnabled === "boolean") state.vibrateEnabled = prefs.vibrateEnabled;
      if (typeof prefs.strobeEnabled === "boolean") state.strobeEnabled = prefs.strobeEnabled;
      // Intentionally do NOT auto-restore torchEnabled to avoid surprise camera permission prompts.
    } catch {
      // Ignore malformed stored preferences
    }
  }

  function savePreferences() {
    safeStorageSet(
      STORAGE_KEYS.prefs,
      JSON.stringify({
        skin: state.skin,
        intensity: state.intensity,
        mode: state.mode,
        soundEnabled: state.soundEnabled,
        vibrateEnabled: state.vibrateEnabled,
        strobeEnabled: state.strobeEnabled
      })
    );
  }

  function showToast(message, durationMs = 2600) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
      state.toastTimer = null;
    }, durationMs);
  }

  // =========================================================================
  // 4. WEB AUDIO ENGINE (SYNTHESIZED ARC CRACKLE & BUZZ — ZERO EXTERNAL FILES)
  // =========================================================================
  const AudioEngine = (() => {
    let ctx = null;
    let masterGain = null;
    let oscSaw = null;
    let oscSq = null;
    let oscMixGain = null;
    let lfo = null;
    let lfoGain = null;
    let noiseSrc = null;
    let noiseFilter = null;
    let noiseGain = null;
    let pulseGain = null;
    let crackleTimer = null;
    let isPlaying = false;

    function createNoiseBuffer(audioCtx) {
      const sampleRate = audioCtx.sampleRate;
      const length = Math.round(sampleRate * 0.6);
      const buffer = audioCtx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Inject sharp micro-spikes for electric arc snapping texture
        const spike = Math.random() > 0.965 ? (Math.random() > 0.5 ? 1 : -1) * 1.4 : 0;
        data[i] = Math.max(-1, Math.min(1, white * 0.65 + spike));
      }
      return buffer;
    }

    function ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 0;

        // Soft limiter/compressor to prevent digital clipping on mobile speakers
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -10;
        compressor.knee.value = 12;
        compressor.ratio.value = 6;
        compressor.attack.value = 0.002;
        compressor.release.value = 0.06;

        pulseGain = ctx.createGain();
        pulseGain.gain.value = 1;

        oscMixGain = ctx.createGain();
        oscMixGain.gain.value = 0.62;

        oscSaw = ctx.createOscillator();
        oscSaw.type = "sawtooth";
        oscSaw.frequency.value = 115;

        oscSq = ctx.createOscillator();
        oscSq.type = "square";
        oscSq.frequency.value = 230;

        const sqTrim = ctx.createGain();
        sqTrim.gain.value = 0.34;

        lfo = ctx.createOscillator();
        lfo.type = "sawtooth";
        lfo.frequency.value = 34;

        lfoGain = ctx.createGain();
        lfoGain.gain.value = 28;

        noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = createNoiseBuffer(ctx);
        noiseSrc.loop = true;

        noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.value = 3100;
        noiseFilter.Q.value = 1.15;

        const highpass = ctx.createBiquadFilter();
        highpass.type = "highpass";
        highpass.frequency.value = 680;

        noiseGain = ctx.createGain();
        noiseGain.gain.value = 0.55;

        // Connections
        lfo.connect(lfoGain);
        lfoGain.connect(oscSaw.frequency);
        lfoGain.connect(oscSq.frequency);

        oscSaw.connect(oscMixGain);
        oscSq.connect(sqTrim);
        sqTrim.connect(oscMixGain);

        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(highpass);
        highpass.connect(noiseGain);

        oscMixGain.connect(pulseGain);
        noiseGain.connect(pulseGain);
        pulseGain.connect(masterGain);
        masterGain.connect(compressor);
        compressor.connect(ctx.destination);

        oscSaw.start();
        oscSq.start();
        lfo.start();
        noiseSrc.start();
      }
      return ctx;
    }

    function unlock() {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
    }

    function playClick(freq = 640, duration = 0.045, volume = 0.14) {
      if (!state.soundEnabled) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 0.42), now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    function applyPreset() {
      if (!ctx) return;
      const preset = INTENSITIES[state.intensity];
      const now = ctx.currentTime;
      oscSaw.frequency.setTargetAtTime(preset.freqBase, now, 0.02);
      oscSq.frequency.setTargetAtTime(preset.freqBase * 2.04, now, 0.02);
      lfo.frequency.setTargetAtTime(preset.crackleHz, now, 0.02);
      lfoGain.gain.setTargetAtTime(preset.freqMod, now, 0.02);
      noiseFilter.frequency.setTargetAtTime(preset.filterFreq, now, 0.02);
      noiseFilter.Q.setTargetAtTime(preset.filterQ, now, 0.02);
      if (isPlaying && state.soundEnabled) {
        masterGain.gain.setTargetAtTime(preset.gain, now, 0.015);
      }
    }

    function startCrackleLoop() {
      stopCrackleLoop();
      const tick = () => {
        if (!isPlaying || !ctx || !state.soundEnabled) return;
        const preset = INTENSITIES[state.intensity];
        const now = ctx.currentTime;
        // Rapid stuttering envelope + randomized pitch snaps
        const chop = Math.random() > 0.14 ? 0.55 + Math.random() * 0.6 : 0.12;
        pulseGain.gain.cancelScheduledValues(now);
        pulseGain.gain.setTargetAtTime(chop, now, 0.003);

        const jitterHz = preset.freqBase + (Math.random() - 0.5) * preset.freqMod * 1.4;
        oscSaw.frequency.setTargetAtTime(jitterHz, now, 0.005);
        noiseFilter.frequency.setTargetAtTime(
          preset.filterFreq * (0.72 + Math.random() * 0.72),
          now,
          0.006
        );

        const minInterval = isMobileProfile ? 42 : 20;
        const interval = Math.max(minInterval, (1000 / preset.crackleHz) * (0.75 + Math.random() * 0.7));
        crackleTimer = setTimeout(tick, interval);
      };
      tick();
    }

    function stopCrackleLoop() {
      if (crackleTimer) {
        clearTimeout(crackleTimer);
        crackleTimer = null;
      }
    }

    function start() {
      if (!state.soundEnabled) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      isPlaying = true;
      applyPreset();
      const preset = INTENSITIES[state.intensity];
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(preset.gain, now + 0.015);
      startCrackleLoop();
    }

    function stop() {
      stopCrackleLoop();
      if (!isPlaying && (!ctx || !masterGain)) return;
      isPlaying = false;
      if (!ctx || !masterGain) return;
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.018);
      pulseGain.gain.setTargetAtTime(1, now, 0.015);
    }

    return {
      unlock,
      playClick,
      applyPreset,
      start,
      stop,
      getState: () => (ctx ? ctx.state : "uninitialized"),
      isPlaying: () => isPlaying
    };
  })();

  // =========================================================================
  // 5. HAPTICS ENGINE (LOW-OVERHEAD VIBRATION API + CSS JITTER FALLBACK)
  // =========================================================================
  const HapticsEngine = (() => {
    const apiSupported = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
    let hardwareLikelyWorking = apiSupported;
    let repeatTimer = null;
    let isVibrating = false;
    let vibrateCallCount = 0;
    let vibrateStopCount = 0;

    function updateBadge() {
      const el = dom.badgeVibrate;
      if (!el) return;
      const label = el.querySelector(".hw-label");
      el.classList.remove("is-ready", "is-sim", "is-warn");
      if (!state.vibrateEnabled) {
        el.classList.add("is-warn");
        label.textContent = "Rung: đang tắt";
      } else if (hardwareLikelyWorking) {
        el.classList.add("is-ready");
        label.textContent = "Rung: phần cứng";
      } else {
        el.classList.add("is-sim");
        label.textContent = "Rung: mô phỏng CSS";
      }
    }

    function vibrateSafe(pattern) {
      if (!apiSupported) return false;
      try {
        vibrateCallCount += 1;
        const ok = navigator.vibrate(pattern);
        if (!ok && pattern !== 0 && !(Array.isArray(pattern) && pattern.length === 0)) {
          hardwareLikelyWorking = false;
          updateBadge();
        }
        return Boolean(ok);
      } catch {
        hardwareLikelyWorking = false;
        updateBadge();
        return false;
      }
    }

    function start() {
      if (repeatTimer) {
        clearInterval(repeatTimer);
        repeatTimer = null;
      }
      const preset = INTENSITIES[state.intensity];
      dom.deviceWrapper.style.setProperty("--jitter-amp", preset.jitterAmp);
      dom.deviceWrapper.style.setProperty("--jitter-speed", preset.jitterSpeed);

      if (!state.vibrateEnabled) {
        stop();
        return;
      }

      // Always run CSS translate3d jitter so desktop & iOS Safari feel electric recoil
      dom.deviceWrapper.classList.add("is-shaking");

      if (apiSupported) {
        isVibrating = vibrateSafe(preset.vibratePattern);
        // Only resend at the full pattern duration (~1.2–1.6s), never per frame
        repeatTimer = setInterval(() => {
          if (!state.firing || !state.vibrateEnabled) {
            stop();
            return;
          }
          isVibrating = vibrateSafe(INTENSITIES[state.intensity].vibratePattern);
        }, preset.vibrateRepeatMs);
      }
    }

    function stop() {
      if (repeatTimer) {
        clearInterval(repeatTimer);
        repeatTimer = null;
      }
      dom.deviceWrapper.classList.remove("is-shaking");
      if (apiSupported && isVibrating) {
        isVibrating = false;
        vibrateStopCount += 1;
        try {
          navigator.vibrate(0);
        } catch {
          // Ignore
        }
      }
    }

    function tap() {
      if (!state.vibrateEnabled) return;
      vibrateSafe(18);
    }

    return {
      isSupported: () => apiSupported,
      getStats: () => ({ vibrateCallCount, vibrateStopCount }),
      updateBadge,
      start,
      stop,
      tap
    };
  })();

  // =========================================================================
  // 6. CAMERA TORCH API ENGINE (SLOW-DRIVER SAFE, DEFAULT OFF)
  // =========================================================================
  const TorchEngine = (() => {
    const TORCH_TIMEOUT_MS = 250;
    let stream = null;
    let track = null;
    let torchSupported = false;
    let activeFlash = false;
    let strobeTimer = null;
    let constraintBusy = false;
    let desiredTorchState = false;
    let steadyFallback = false;
    let lastError = null;

    const mediaSupported =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function");

    function updateBadge() {
      const el = dom.badgeTorch;
      if (!el) return;
      const label = el.querySelector(".hw-label");
      el.classList.remove("is-ready", "is-sim", "is-warn");

      if (torchSupported && stream && state.torchEnabled) {
        el.classList.add("is-ready");
        label.textContent = steadyFallback ? "Flash: sáng tĩnh" : "Flash: camera thật";
      } else if (!mediaSupported) {
        el.classList.add("is-sim");
        label.textContent = "Flash: chớp màn hình";
      } else if (lastError === "denied") {
        el.classList.add("is-warn");
        label.textContent = "Flash: từ chối quyền";
      } else if (lastError === "unsupported") {
        el.classList.add("is-sim");
        label.textContent = "Flash: không hỗ trợ";
      } else {
        label.textContent = "Flash: đang tắt";
      }
    }

    function switchToSteadyFallback() {
      if (steadyFallback) return;
      steadyFallback = true;
      if (strobeTimer) {
        clearInterval(strobeTimer);
        strobeTimer = null;
      }
      updateBadge();
      showToast("Đèn Flash phản hồi chậm — giữ sáng tĩnh khi chích.");
      if (state.firing && track && torchSupported) {
        desiredTorchState = true;
      }
    }

    function applyConstraintsWithTimeout(on) {
      let timerId = null;
      const timeoutPromise = new Promise((_, reject) => {
        timerId = setTimeout(() => reject(new Error("torch_timeout")), TORCH_TIMEOUT_MS);
      });
      return Promise.race([
        track.applyConstraints({ advanced: [{ torch: on }] }),
        timeoutPromise
      ]).finally(() => {
        if (timerId) clearTimeout(timerId);
      });
    }

    async function applyTorch(on) {
      desiredTorchState = Boolean(on);
      if (!track || !torchSupported || constraintBusy) return;
      if (activeFlash === desiredTorchState) return;
      constraintBusy = true;
      const started = performance.now();
      try {
        await applyConstraintsWithTimeout(desiredTorchState);
        const elapsed = performance.now() - started;
        activeFlash = desiredTorchState;
        if (!steadyFallback && elapsed > TORCH_TIMEOUT_MS) {
          switchToSteadyFallback();
        }
      } catch (err) {
        const wasTimeout = err && err.message === "torch_timeout";
        if (!steadyFallback && (wasTimeout || desiredTorchState)) {
          switchToSteadyFallback();
        }
      } finally {
        constraintBusy = false;
      }
    }

    function stopPulse() {
      if (strobeTimer) {
        clearInterval(strobeTimer);
        strobeTimer = null;
      }
      if (track && torchSupported) {
        applyTorch(false);
      }
    }

    function startPulse() {
      stopPulse();
      if (!state.torchEnabled || !track || !torchSupported) return;
      applyTorch(true);
      if (steadyFallback) return;

      const preset = INTENSITIES[state.intensity];
      // Clamp interval >= 250ms (max <= 4 toggles/sec) so low-end drivers don't stall
      const safePeriod = Math.max(250, preset.torchPeriodMs);
      let on = true;
      strobeTimer = setInterval(() => {
        if (!state.firing || !state.torchEnabled || !track || !torchSupported || steadyFallback) {
          if (strobeTimer) {
            clearInterval(strobeTimer);
            strobeTimer = null;
          }
          if (state.firing && steadyFallback) applyTorch(true);
          return;
        }
        on = !on;
        applyTorch(on);
      }, safePeriod);
    }

    async function enable() {
      lastError = null;
      if (!mediaSupported) {
        lastError = "unsupported";
        state.torchEnabled = false;
        updateBadge();
        showToast("Trình duyệt không hỗ trợ đèn Flash camera — dùng chớp màn hình.");
        return false;
      }

      if (stream && track && torchSupported) {
        state.torchEnabled = true;
        updateBadge();
        if (state.firing) startPulse();
        return true;
      }

      try {
        const nextStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
        const nextTrack = nextStream.getVideoTracks()[0];
        if (!nextTrack) {
          nextStream.getTracks().forEach((t) => t.stop());
          throw new Error("No video track");
        }

        const caps = typeof nextTrack.getCapabilities === "function" ? nextTrack.getCapabilities() : {};
        if (!caps || !("torch" in caps) || !caps.torch) {
          nextStream.getTracks().forEach((t) => t.stop());
          lastError = "unsupported";
          state.torchEnabled = false;
          updateBadge();
          showToast("Thiết bị không có đèn Flash hỗ trợ Web — đã chuyển về chớp màn hình.");
          return false;
        }

        stream = nextStream;
        track = nextTrack;
        torchSupported = true;
        activeFlash = false;
        steadyFallback = false;
        state.torchEnabled = true;
        updateBadge();
        showToast("Đã bật đèn Flash camera thật!");
        if (state.firing) startPulse();
        return true;
      } catch (err) {
        const isDenied = err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
        lastError = isDenied ? "denied" : "unsupported";
        state.torchEnabled = false;
        updateBadge();
        if (isDenied) {
          showToast("Bạn đã từ chối quyền Camera — dùng chớp màn hình thay thế.");
        } else {
          showToast("Không truy cập được đèn Flash — dùng chớp màn hình thay thế.");
        }
        return false;
      }
    }

    function release(keepEnabledFlag = false) {
      if (strobeTimer) {
        clearInterval(strobeTimer);
        strobeTimer = null;
      }
      if (track) {
        try {
          track.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
        } catch {
          // Ignore
        }
      }
      if (stream) {
        try {
          stream.getTracks().forEach((t) => t.stop());
        } catch {
          // Ignore
        }
      }
      stream = null;
      track = null;
      torchSupported = false;
      activeFlash = false;
      desiredTorchState = false;
      steadyFallback = false;
      if (!keepEnabledFlag) {
        state.torchEnabled = false;
      }
      updateBadge();
    }

    return {
      isSupported: () => mediaSupported,
      isActive: () => Boolean(stream && torchSupported),
      isSteadyFallback: () => steadyFallback,
      updateBadge,
      enable,
      release,
      startPulse,
      stopPulse
    };
  })();

  // =========================================================================
  // 7. SCREEN STROBE CONTROLLER (COMPOSITOR-ONLY OPACITY)
  // =========================================================================
  const StrobeEngine = (() => {
    let lastToggle = 0;
    let on = false;
    let visible = false;

    function update(now, isFiring) {
      if (!isFiring || !state.strobeEnabled) {
        if (visible || on) {
          on = false;
          visible = false;
          dom.strobeOverlay.style.opacity = "0";
        }
        return;
      }
      const preset = INTENSITIES[state.intensity];
      if (now - lastToggle >= preset.strobeIntervalMs) {
        lastToggle = now;
        on = !on;
        visible = true;
        const opacity = on ? preset.strobePeak * (0.7 + Math.random() * 0.3) : 0.04;
        dom.strobeOverlay.style.opacity = opacity.toFixed(2);
      }
    }

    function stop() {
      on = false;
      if (visible) {
        visible = false;
        dom.strobeOverlay.style.opacity = "0";
      }
    }

    return { update, stop, isActive: () => visible };
  })();

  // =========================================================================
  // 8. CANVAS ARC & PARTICLE ENGINE (MOBILE-OPTIMIZED, OBJECT POOL, NO BLUR)
  // =========================================================================
  const ArcRenderer = (() => {
    const canvas = dom.arcCanvas;
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    const MAX_POOL = 36;
    const pool = Array.from({ length: MAX_POOL }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      decay: 0.06,
      size: 1.5,
      hot: true
    }));
    const boltPoints = [];
    const branchPoints = [];

    let cssWidth = 300;
    let cssHeight = 120;
    let dpr = 1;
    let glowPower = 0;
    let activeParticleCount = 0;
    let lastArcDraw = 0;
    let leftTip = { x: 100, y: 60 };
    let rightTip = { x: 200, y: 60 };

    function maxParticlesForProfile() {
      return isMobileProfile ? 18 : MAX_POOL;
    }

    function measure() {
      isMobileProfile = detectMobileProfile();
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      // Strict DPR cap: 1 on mobile/touch, max 1.5 on desktop
      dpr = isMobileProfile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      cssWidth = rect.width;
      cssHeight = rect.height;
      const targetW = Math.round(cssWidth * dpr);
      const targetH = Math.round(cssHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Compute exact prong tip anchors from SVG overlay
      const svgEl = dom.electrodeZone.querySelector(".prongs-svg");
      if (svgEl) {
        const sRect = svgEl.getBoundingClientRect();
        const scale = Math.min(sRect.width / 260, sRect.height / 96);
        const offsetX = sRect.left - rect.left + (sRect.width - 260 * scale) / 2;
        const offsetY = sRect.top - rect.top + (sRect.height - 96 * scale);
        leftTip = { x: offsetX + 98 * scale, y: offsetY + 37 * scale };
        rightTip = { x: offsetX + 162 * scale, y: offsetY + 37 * scale };
      } else {
        leftTip = { x: cssWidth * 0.42, y: cssHeight * 0.52 };
        rightTip = { x: cssWidth * 0.58, y: cssHeight * 0.52 };
      }
    }

    function midpointDisplace(ax, ay, bx, by, depth, disp, out) {
      if (depth <= 0) {
        out.push(bx, by);
        return;
      }
      const mx = (ax + bx) * 0.5;
      const my = (ay + by) * 0.5;
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const offset = (Math.random() - 0.5) * 2 * disp;
      const cx = mx + nx * offset;
      const cy = my + ny * offset;

      midpointDisplace(ax, ay, cx, cy, depth - 1, disp * 0.55, out);
      midpointDisplace(cx, cy, bx, by, depth - 1, disp * 0.55, out);
    }

    function buildBolt(ax, ay, bx, by, depth, disp, out) {
      out.length = 0;
      out.push(ax, ay);
      midpointDisplace(ax, ay, bx, by, depth, disp, out);
    }

    function traceFlat(pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) {
        ctx.lineTo(pts[i], pts[i + 1]);
      }
    }

    // Layered strokes only — ZERO shadowBlur, ZERO ctx.filter
    function strokeLayeredBolt(pts, skin, primary) {
      traceFlat(pts);
      ctx.strokeStyle = primary ? skin.haloStroke : skin.haloStrokeDim;
      ctx.lineWidth = primary ? 10 : 6.5;
      ctx.stroke();

      traceFlat(pts);
      ctx.strokeStyle = skin.midStroke;
      ctx.lineWidth = primary ? 4.2 : 2.6;
      ctx.stroke();

      traceFlat(pts);
      ctx.strokeStyle = skin.arcCore;
      ctx.lineWidth = primary ? 1.7 : 1.1;
      ctx.stroke();
    }

    function drawCoronaCircles(x, y, radius, skin) {
      ctx.fillStyle = skin.coronaOuter;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = skin.coronaMid;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = skin.coronaInner;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }

    function spawnSparks(count) {
      const cap = maxParticlesForProfile();
      if (activeParticleCount >= cap) return;
      const midX = (leftTip.x + rightTip.x) * 0.5;
      const midY = (leftTip.y + rightTip.y) * 0.5;
      const speedCap = state.intensity === "overload" ? 5.6 : 4.2;

      let spawned = 0;
      for (let i = 0; i < cap && spawned < count; i++) {
        const p = pool[i];
        if (p.active) continue;
        const originRoll = Math.random();
        p.active = true;
        p.x = originRoll < 0.36 ? leftTip.x : originRoll < 0.72 ? rightTip.x : midX + (Math.random() - 0.5) * 28;
        p.y = originRoll < 0.72 ? leftTip.y + (Math.random() - 0.5) * 5 : midY + (Math.random() - 0.5) * 10;
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.35;
        const speed = 1.4 + Math.random() * speedCap;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 0.4;
        p.life = 1;
        p.decay = 0.05 + Math.random() * 0.055;
        p.size = 1.4 + Math.random() * 1.6;
        p.hot = Math.random() > 0.45;
        activeParticleCount += 1;
        spawned += 1;
      }
    }

    function updateAndDrawParticles(dtScale, skin) {
      if (activeParticleCount === 0) return;
      const cap = MAX_POOL;

      // Pass 1: hot white-yellow sparks
      ctx.beginPath();
      for (let i = 0; i < cap; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.x += p.vx * dtScale;
        p.y += p.vy * dtScale;
        p.vy += 0.18 * dtScale;
        p.life -= p.decay * dtScale;
        if (p.life <= 0) {
          p.active = false;
          activeParticleCount -= 1;
          continue;
        }
        if (p.hot) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 1.5, p.y - p.vy * 1.5);
        }
      }
      ctx.strokeStyle = skin.sparkHotColor;
      ctx.lineWidth = 1.7;
      ctx.stroke();

      // Pass 2: skin-colored sparks
      ctx.beginPath();
      for (let i = 0; i < cap; i++) {
        const p = pool[i];
        if (!p.active || p.hot) continue;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 1.6, p.y - p.vy * 1.6);
      }
      ctx.strokeStyle = skin.sparkColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function clearCanvas() {
      ctx.clearRect(0, 0, cssWidth, cssHeight);
    }

    function render(now, dtMs, isFiring) {
      // Cap redraw to ~33–36fps on mobile to keep GPU cool and frame times steady
      const minInterval = isMobileProfile ? 28 : 0;
      if (minInterval > 0 && now - lastArcDraw < minInterval) return;
      const arcDt = lastArcDraw > 0 ? Math.min(80, now - lastArcDraw) : dtMs;
      lastArcDraw = now;

      const dtScale = Math.min(2.4, Math.max(0.6, arcDt / 16.67));
      const skin = SKINS[state.skin];
      const preset = INTENSITIES[state.intensity];

      if (isFiring) {
        glowPower = Math.min(1, glowPower + 0.34 * dtScale);
      } else {
        glowPower = Math.max(0, glowPower - 0.16 * dtScale);
      }

      if (glowPower <= 0.01 && activeParticleCount === 0) {
        clearCanvas();
        return;
      }

      clearCanvas();

      if (isFiring) {
        state.arcFramesRendered += 1;

        // Simple two-circle tip coronas (no per-frame radial gradient allocation)
        const tipRadius = (isMobileProfile ? 18 : 22) + Math.random() * 5;
        drawCoronaCircles(leftTip.x, leftTip.y, tipRadius, skin);
        drawCoronaCircles(rightTip.x, rightTip.y, tipRadius, skin);

        const bolts = isMobileProfile ? preset.mobileBoltCount : preset.boltCount;
        const primaryDepth = isMobileProfile ? 3 : 4;
        const secondaryDepth = isMobileProfile ? 2 : 3;
        const branchDepth = isMobileProfile ? 2 : 3;

        for (let i = 0; i < bolts; i++) {
          const jitterY1 = (Math.random() - 0.5) * 8;
          const jitterY2 = (Math.random() - 0.5) * 8;
          buildBolt(
            leftTip.x,
            leftTip.y + jitterY1,
            rightTip.x,
            rightTip.y + jitterY2,
            i === 0 ? primaryDepth : secondaryDepth,
            preset.displacement * (i === 0 ? 1 : 1.15),
            boltPoints
          );
          strokeLayeredBolt(boltPoints, skin, i === 0);

          if (i === 0 && Math.random() < preset.branchChance) {
            const pairCount = boltPoints.length / 2;
            const pickIdx = Math.floor(1 + Math.random() * Math.max(1, pairCount - 2)) * 2;
            const px = boltPoints[pickIdx];
            const py = boltPoints[pickIdx + 1];
            buildBolt(
              px,
              py,
              px + (Math.random() - 0.5) * 34,
              py - (12 + Math.random() * 20),
              branchDepth,
              preset.displacement * 0.6,
              branchPoints
            );
            strokeLayeredBolt(branchPoints, skin, false);
          }
        }

        spawnSparks(isMobileProfile ? preset.mobileSparksPerFrame : preset.sparksPerFrame);
      } else if (glowPower > 0.05) {
        drawCoronaCircles(leftTip.x, leftTip.y, 13 * glowPower, skin);
        drawCoronaCircles(rightTip.x, rightTip.y, 13 * glowPower, skin);
      }

      updateAndDrawParticles(dtScale, skin);
    }

    function hasActivity() {
      return glowPower > 0.01 || activeParticleCount > 0;
    }

    function resetIdle() {
      glowPower = 0;
      activeParticleCount = 0;
      for (let i = 0; i < MAX_POOL; i++) pool[i].active = false;
      clearCanvas();
    }

    return {
      measure,
      render,
      hasActivity,
      resetIdle,
      getStats: () => ({
        dpr,
        width: canvas.width,
        height: canvas.height,
        poolSize: maxParticlesForProfile(),
        poolActive: activeParticleCount
      })
    };
  })();

  // =========================================================================
  // 9. STATE TRANSITIONS, UI SYNC & ANTI-STUCK GUARANTEES
  // =========================================================================
  function shouldFireNow() {
    if (state.safetyOn || state.cooldown) return false;
    if (state.mode === "momentary") return state.triggerHeld;
    if (state.mode === "lock") return state.lockEngaged;
    if (state.mode === "pulse") return state.pulseEngaged && state.pulsePhaseOn;
    return false;
  }

  let pulseLoopTimer = null;

  function stopPulseScheduler() {
    if (pulseLoopTimer) {
      clearTimeout(pulseLoopTimer);
      pulseLoopTimer = null;
    }
    state.pulsePhaseOn = false;
  }

  function startPulseScheduler() {
    stopPulseScheduler();
    const step = () => {
      if (!state.pulseEngaged || state.safetyOn || state.mode !== "pulse") {
        stopPulseScheduler();
        syncFiringState();
        return;
      }
      const preset = INTENSITIES[state.intensity];
      state.pulsePhaseOn = !state.pulsePhaseOn;
      syncFiringState();
      pulseLoopTimer = setTimeout(step, state.pulsePhaseOn ? preset.pulseOnMs : preset.pulseOffMs);
    };
    state.pulsePhaseOn = true;
    syncFiringState();
    pulseLoopTimer = setTimeout(step, INTENSITIES[state.intensity].pulseOnMs);
  }

  function syncFiringState() {
    const nextFiring = shouldFireNow();
    if (nextFiring === state.firing) {
      updateTriggerText();
      return;
    }
    state.firing = nextFiring;
    dom.body.dataset.firing = nextFiring ? "true" : "false";
    dom.triggerBtn.classList.toggle("is-active", nextFiring || state.triggerHeld);
    dom.triggerBtn.setAttribute("aria-pressed", String(nextFiring));

    if (nextFiring) {
      AudioEngine.start();
      HapticsEngine.start();
      TorchEngine.startPulse();
      ensureLoop();
    } else {
      AudioEngine.stop();
      HapticsEngine.stop();
      StrobeEngine.stop();
      TorchEngine.stopPulse();
      ensureLoop();
    }
    updateDisplayUI();
    updateTriggerText();
  }

  function hardStopAll(reason) {
    state.triggerHeld = false;
    state.lockEngaged = false;
    state.pulseEngaged = false;
    state.activePointerId = null;
    stopPulseScheduler();
    syncFiringState();
    AudioEngine.stop();
    HapticsEngine.stop();
    StrobeEngine.stop();
    TorchEngine.stopPulse();
    if (reason === "hidden" || reason === "pagehide") {
      // Release camera stream cleanly when leaving/hiding the tab
      TorchEngine.release(false);
      updateControlButtons();
    }
    updateTriggerText();
  }

  function updateTriggerText() {
    if (state.safetyOn) {
      dom.triggerLabel.textContent = "ĐANG KHÓA";
      dom.triggerSub.textContent = "Gạt mở để kích hoạt";
      return;
    }
    if (state.cooldown) {
      dom.triggerLabel.textContent = "ĐANG NẠP";
      dom.triggerSub.textContent = "Tụ điện quá tải, chờ hồi...";
      return;
    }
    if (state.firing) {
      dom.triggerLabel.textContent = "ĐANG CHÍCH!";
      if (state.mode === "lock") dom.triggerSub.textContent = "Chạm lại để tắt";
      else if (state.mode === "pulse") dom.triggerSub.textContent = "Phát xung — chạm để dừng";
      else dom.triggerSub.textContent = "Thả tay để ngắt điện";
      return;
    }
    if (state.mode === "lock") {
      dom.triggerLabel.textContent = "BẬT LIÊN TỤC";
      dom.triggerSub.textContent = "Chạm để khóa giữ tự động";
    } else if (state.mode === "pulse") {
      dom.triggerLabel.textContent = state.pulseEngaged ? "ĐANG XUNG" : "BẬT XUNG";
      dom.triggerSub.textContent = state.pulseEngaged ? "Chạm để dừng xung" : "Chạm để phát xung nhịp";
    } else {
      dom.triggerLabel.textContent = "NHẤN GIỮ";
      dom.triggerSub.textContent = "Giữ để phóng tia điện";
    }
  }

  function updateDisplayUI() {
    const preset = INTENSITIES[state.intensity];
    dom.ledSpec.textContent = `${preset.label} • ${MODE_LABELS[state.mode]}`;

    dom.ledStatusBadge.classList.remove("is-armed", "is-firing", "is-cooldown");
    if (state.safetyOn) {
      dom.ledStatusBadge.textContent = "SAFE";
      dom.ledVoltage.textContent = "000";
      dom.ledUnit.textContent = "kV";
    } else if (state.cooldown) {
      dom.ledStatusBadge.textContent = "NẠP LẠI";
      dom.ledStatusBadge.classList.add("is-cooldown");
      dom.ledVoltage.textContent = "---";
      dom.ledUnit.textContent = "kV";
    } else if (state.firing) {
      dom.ledStatusBadge.textContent = state.intensity === "overload" ? "OVERLOAD" : "DISCHARGE";
      dom.ledStatusBadge.classList.add("is-firing");
      const v = Math.round(preset.voltageBase + (Math.random() - 0.5) * preset.voltageJitter * 2);
      const vText = preset.voltageText(v, state.displayTick);
      dom.ledVoltage.textContent = vText;
      dom.ledUnit.textContent = vText === "MAX" ? "" : preset.unit;
    } else {
      dom.ledStatusBadge.textContent = "ARMED";
      dom.ledStatusBadge.classList.add("is-armed");
      const vText = state.intensity === "overload" ? "MAX" : String(preset.voltageBase);
      dom.ledVoltage.textContent = vText;
      dom.ledUnit.textContent = vText === "MAX" ? "" : preset.unit;
    }

    const roundedCharge = Math.round(state.charge);
    dom.ledChargeText.textContent = `${roundedCharge}%`;
    dom.capBarFill.style.width = `${roundedCharge}%`;
    dom.capBarFill.classList.toggle("is-low", roundedCharge <= 25 || state.cooldown);
  }

  function updateControlButtons() {
    dom.body.dataset.skin = state.skin;
    dom.body.dataset.intensity = state.intensity;
    dom.body.dataset.mode = state.mode;
    dom.body.dataset.safety = state.safetyOn ? "on" : "off";

    if (dom.metaThemeColor && SKINS[state.skin]) {
      dom.metaThemeColor.setAttribute("content", SKINS[state.skin].themeColor);
    }

    dom.safetySwitch.classList.toggle("is-safe", state.safetyOn);
    dom.safetySwitch.setAttribute("aria-checked", String(state.safetyOn));
    dom.safetyHint.textContent = state.safetyOn ? "ĐANG KHÓA" : "SẴN SÀNG";

    dom.skinBtns.forEach((btn) => {
      const active = btn.dataset.skinSelect === state.skin;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    dom.intensityBtns.forEach((btn) => {
      const active = btn.dataset.intensitySelect === state.intensity;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    dom.modeBtns.forEach((btn) => {
      const active = btn.dataset.modeSelect === state.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    dom.btnSound.classList.toggle("is-on", state.soundEnabled);
    dom.btnSound.setAttribute("aria-pressed", String(state.soundEnabled));

    dom.btnVibrate.classList.toggle("is-on", state.vibrateEnabled);
    dom.btnVibrate.setAttribute("aria-pressed", String(state.vibrateEnabled));

    dom.btnStrobe.classList.toggle("is-on", state.strobeEnabled);
    dom.btnStrobe.setAttribute("aria-pressed", String(state.strobeEnabled));

    dom.btnTorch.classList.toggle("is-on", state.torchEnabled);
    dom.btnTorch.setAttribute("aria-pressed", String(state.torchEnabled));

    HapticsEngine.updateBadge();
    TorchEngine.updateBadge();
    updateDisplayUI();
    updateTriggerText();
  }

  function nudgeSafety() {
    dom.safetyRow.classList.remove("is-nudge");
    void dom.safetyRow.offsetWidth;
    dom.safetyRow.classList.add("is-nudge");
    showToast("Gạt công tắc KHÓA AN TOÀN để mở khóa!", 1700);
    AudioEngine.playClick(190, 0.06, 0.16);
    HapticsEngine.tap();
  }

  // =========================================================================
  // 10. EVENT HANDLERS
  // =========================================================================
  function bindEvents() {
    // Warning modal dismiss
    dom.btnAcceptWarning.addEventListener("click", () => {
      state.warningAccepted = true;
      safeStorageSet(STORAGE_KEYS.warningAccepted, "1");
      dom.warningModal.classList.add("is-hidden");
      AudioEngine.unlock();
      AudioEngine.playClick(760, 0.05, 0.1);
    });

    // Block context menu on device chassis & trigger (mobile long-press protection)
    dom.stunDevice.addEventListener("contextmenu", (e) => e.preventDefault());
    dom.triggerBtn.addEventListener("contextmenu", (e) => e.preventDefault());
    dom.triggerBtn.addEventListener("selectstart", (e) => e.preventDefault());

    // First-gesture audio unlock
    document.addEventListener("pointerdown", () => AudioEngine.unlock(), { once: true, passive: true });

    // Safety switch
    dom.safetySwitch.addEventListener("click", () => {
      AudioEngine.unlock();
      state.safetyOn = !state.safetyOn;
      if (state.safetyOn) {
        hardStopAll("safety");
        AudioEngine.playClick(340, 0.05, 0.16);
      } else {
        AudioEngine.playClick(920, 0.05, 0.14);
      }
      HapticsEngine.tap();
      updateControlButtons();
    });

    // Trigger pointer handling
    dom.triggerBtn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      AudioEngine.unlock();

      if (state.safetyOn) {
        nudgeSafety();
        return;
      }

      if (state.mode === "lock") {
        state.lockEngaged = !state.lockEngaged;
        if (state.lockEngaged && state.cooldown) {
          showToast("Tụ điện đang nạp lại...", 1400);
        }
        AudioEngine.playClick(state.lockEngaged ? 820 : 380, 0.04, 0.12);
        syncFiringState();
        return;
      }

      if (state.mode === "pulse") {
        state.pulseEngaged = !state.pulseEngaged;
        if (state.pulseEngaged) {
          startPulseScheduler();
          AudioEngine.playClick(860, 0.04, 0.12);
        } else {
          stopPulseScheduler();
          syncFiringState();
          AudioEngine.playClick(360, 0.04, 0.12);
        }
        return;
      }

      // Momentary hold mode
      state.activePointerId = e.pointerId;
      state.triggerHeld = true;
      try {
        dom.triggerBtn.setPointerCapture(e.pointerId);
      } catch {
        // Ignore browsers without pointer capture
      }
      syncFiringState();
    });

    function releaseMomentary(e) {
      if (state.mode !== "momentary") return;
      if (e && state.activePointerId !== null && e.pointerId !== undefined && e.pointerId !== state.activePointerId) {
        return;
      }
      if (!state.triggerHeld) return;
      state.triggerHeld = false;
      state.activePointerId = null;
      syncFiringState();
    }

    dom.triggerBtn.addEventListener("pointerup", releaseMomentary);
    dom.triggerBtn.addEventListener("pointercancel", releaseMomentary);
    dom.triggerBtn.addEventListener("lostpointercapture", () => {
      if (state.mode === "momentary" && state.triggerHeld) {
        state.triggerHeld = false;
        state.activePointerId = null;
        syncFiringState();
      }
    });

    // Global safety nets so trigger can never stick if pointer leaves button
    window.addEventListener("pointerup", releaseMomentary);
    window.addEventListener("pointercancel", releaseMomentary);
    window.addEventListener("blur", () => hardStopAll("blur"));
    window.addEventListener("pagehide", () => hardStopAll("pagehide"));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) hardStopAll("hidden");
    });

    // Desktop keyboard support (Space/Enter to fire, S for safety, Escape to stop)
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (!state.warningAccepted) {
        if (e.key === "Enter" || e.key === " ") {
          dom.btnAcceptWarning.click();
        }
        return;
      }
      if (e.key === "Escape") {
        hardStopAll("escape");
        return;
      }
      if (e.key.toLowerCase() === "s") {
        dom.safetySwitch.click();
        return;
      }
      if (e.key === " " && document.activeElement.tagName !== "BUTTON") {
        e.preventDefault();
        if (state.safetyOn) {
          nudgeSafety();
          return;
        }
        if (state.mode === "momentary") {
          state.triggerHeld = true;
          syncFiringState();
        } else if (state.mode === "lock") {
          state.lockEngaged = !state.lockEngaged;
          syncFiringState();
        } else {
          state.pulseEngaged = !state.pulseEngaged;
          if (state.pulseEngaged) startPulseScheduler();
          else {
            stopPulseScheduler();
            syncFiringState();
          }
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.key === " " && state.mode === "momentary" && state.triggerHeld) {
        state.triggerHeld = false;
        syncFiringState();
      }
    });

    // Skin selector
    dom.skinBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextSkin = btn.dataset.skinSelect;
        if (!SKINS[nextSkin] || nextSkin === state.skin) return;
        state.skin = nextSkin;
        savePreferences();
        AudioEngine.playClick(720, 0.035, 0.09);
        updateControlButtons();
      });
    });

    // Intensity selector
    dom.intensityBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.intensitySelect;
        if (!INTENSITIES[next] || next === state.intensity) return;
        state.intensity = next;
        savePreferences();
        AudioEngine.playClick(next === "overload" ? 1050 : next === "heavy" ? 780 : 540, 0.04, 0.11);
        if (state.firing) {
          AudioEngine.applyPreset();
          HapticsEngine.start();
          TorchEngine.startPulse();
        }
        updateControlButtons();
      });
    });

    // Mode selector
    dom.modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.modeSelect;
        if (!MODE_LABELS[next] || next === state.mode) return;
        state.mode = next;
        state.triggerHeld = false;
        state.lockEngaged = false;
        state.pulseEngaged = false;
        stopPulseScheduler();
        savePreferences();
        AudioEngine.playClick(660, 0.035, 0.1);
        syncFiringState();
        updateControlButtons();
      });
    });

    // Effect toggles
    dom.btnSound.addEventListener("click", () => {
      AudioEngine.unlock();
      state.soundEnabled = !state.soundEnabled;
      savePreferences();
      if (!state.soundEnabled) {
        AudioEngine.stop();
      } else {
        AudioEngine.playClick(700, 0.04, 0.12);
        if (state.firing) AudioEngine.start();
      }
      updateControlButtons();
    });

    dom.btnVibrate.addEventListener("click", () => {
      state.vibrateEnabled = !state.vibrateEnabled;
      savePreferences();
      if (!state.vibrateEnabled) {
        HapticsEngine.stop();
      } else {
        HapticsEngine.tap();
        if (state.firing) HapticsEngine.start();
      }
      updateControlButtons();
    });

    dom.btnStrobe.addEventListener("click", () => {
      state.strobeEnabled = !state.strobeEnabled;
      savePreferences();
      if (!state.strobeEnabled) StrobeEngine.stop();
      AudioEngine.playClick(state.strobeEnabled ? 760 : 420, 0.035, 0.09);
      updateControlButtons();
    });

    dom.btnTorch.addEventListener("click", async () => {
      AudioEngine.unlock();
      if (state.torchEnabled || TorchEngine.isActive()) {
        TorchEngine.release(false);
        showToast("Đã tắt đèn Flash camera.", 1600);
        updateControlButtons();
        return;
      }
      dom.btnTorch.disabled = true;
      await TorchEngine.enable();
      dom.btnTorch.disabled = false;
      updateControlButtons();
    });

    // Re-measure HiDPI canvas on resize or layout shifts
    window.addEventListener("resize", () => ArcRenderer.measure(), { passive: true });
    window.addEventListener("orientationchange", () => setTimeout(() => ArcRenderer.measure(), 120), { passive: true });
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => ArcRenderer.measure());
      ro.observe(dom.electrodeZone);
    }
  }

  // =========================================================================
  // 11. DEMAND-DRIVEN ANIMATION LOOP (STOPS COMPLETELY WHEN IDLE)
  // =========================================================================
  let lastHudTick = 0;
  let rafId = null;

  function needsLoop() {
    return (
      state.firing ||
      state.cooldown ||
      state.charge < 99.95 ||
      ArcRenderer.hasActivity() ||
      StrobeEngine.isActive()
    );
  }

  function ensureLoop() {
    if (rafId !== null) return;
    if (!needsLoop()) return;
    state.lastFrameTime = 0;
    rafId = requestAnimationFrame(frame);
  }

  function frame(now) {
    rafId = null;
    if (!state.lastFrameTime) state.lastFrameTime = now;
    const dtMs = Math.min(80, Math.max(0, now - state.lastFrameTime));
    const dtSec = dtMs / 1000;
    state.lastFrameTime = now;

    // Capacitor battery drain & recharge physics
    const preset = INTENSITIES[state.intensity];
    if (state.firing) {
      state.charge = Math.max(0, state.charge - preset.drainPerSec * dtSec);
      if (state.charge <= 0) {
        state.cooldown = true;
        showToast("Tụ điện cạn — đang tự nạp lại!", 1600);
        syncFiringState();
      }
    } else if (state.charge < 100) {
      const rechargeRate = state.cooldown ? 24 : 20;
      state.charge = Math.min(100, state.charge + rechargeRate * dtSec);
      if (state.cooldown && state.charge >= 26) {
        state.cooldown = false;
        syncFiringState();
      }
    }

    ArcRenderer.render(now, dtMs, state.firing);
    StrobeEngine.update(now, state.firing);

    if (now - lastHudTick >= (isMobileProfile ? 90 : 75)) {
      lastHudTick = now;
      state.displayTick += 1;
      updateDisplayUI();
    }

    if (needsLoop()) {
      rafId = requestAnimationFrame(frame);
    } else {
      ArcRenderer.resetIdle();
      StrobeEngine.stop();
      state.lastFrameTime = 0;
      updateDisplayUI();
    }
  }

  // =========================================================================
  // 12. PWA SERVICE WORKER REGISTRATION & INITIALIZATION
  // =========================================================================
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      return;
    }
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
        // Silent fallback if SW registration is blocked
      });
    });
  }

  function exposeDebugState() {
    Object.defineProperty(window, "__STUN_GUN_STATE__", {
      configurable: true,
      get() {
        const arcStats = ArcRenderer.getStats();
        const vibStats = HapticsEngine.getStats();
        return {
          warningAccepted: state.warningAccepted,
          safetyOn: state.safetyOn,
          mode: state.mode,
          intensity: state.intensity,
          skin: state.skin,
          soundEnabled: state.soundEnabled,
          vibrateEnabled: state.vibrateEnabled,
          strobeEnabled: state.strobeEnabled,
          torchEnabled: state.torchEnabled,
          torchSteadyFallback: TorchEngine.isSteadyFallback(),
          firing: state.firing,
          cooldown: state.cooldown,
          charge: Math.round(state.charge * 10) / 10,
          rafRunning: rafId !== null,
          isMobileProfile,
          arcFramesRendered: state.arcFramesRendered,
          arcDpr: arcStats.dpr,
          arcCanvasWidth: arcStats.width,
          arcCanvasHeight: arcStats.height,
          particlePoolSize: arcStats.poolSize,
          particlePoolActive: arcStats.poolActive,
          vibrateCallCount: vibStats.vibrateCallCount,
          vibrateStopCount: vibStats.vibrateStopCount,
          audioState: AudioEngine.getState(),
          audioPlaying: AudioEngine.isPlaying(),
          vibrateSupported: HapticsEngine.isSupported(),
          torchSupported: TorchEngine.isSupported()
        };
      }
    });
  }

  function init() {
    loadPreferences();
    if (state.warningAccepted) {
      dom.warningModal.classList.add("is-hidden");
    }
    bindEvents();
    updateControlButtons();
    ArcRenderer.measure();
    registerServiceWorker();
    exposeDebugState();
  }

  init();
})();
