/* =========================================================
   压迫感 / 反派气场 · 30 秒循环试听台
   本页不包含任何内置音频。用户选择文件后仅在浏览器内播放。
   ========================================================= */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const rounded = Math.floor(seconds);
    return `${String(Math.floor(rounded / 60)).padStart(2, "0")}:${String(rounded % 60).padStart(2, "0")}`;
  };

  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return "--";
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  function parseHex(hex) {
    const clean = String(hex || "").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((char) => char + char).join("") : clean;
    const int = Number.parseInt(full, 16);
    if (!Number.isFinite(int)) return [255, 90, 54];
    return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
  }

  function rgba(hex, alpha) {
    const [r, g, b] = parseHex(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function rgbaRgb(rgb, alpha) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }

  const PREVIEW_SECONDS = 30;

  const GLYPHS = {
    ARCONJO: "A",
    HEMIAN: "H",
    "DESTROY(毁灭)": "毁",
    "囚笼": "囚",
    "RED ALERT": "R",
  };

  const TRACK_STYLES = [
    { accent: "#ff5a36", accent2: "#ffb45c" },
    { accent: "#ff9a6a", accent2: "#ffd19b" },
    { accent: "#ffb02e", accent2: "#ff6438" },
    { accent: "#8aa4ff", accent2: "#c8b8ff" },
    { accent: "#58d9c9", accent2: "#7ca4ff" },
  ];

  const MOOD_TEXTS = {
    default: {
      word: "压迫",
      en: "PRESSURE",
      line: "空气先一步跪下，声音还没到场。",
    },
    ARCONJO: {
      word: "威压",
      en: "ARCONJO",
      line: "他还没开口，房间里的声音已经先低了半度。",
    },
    HEMIAN: {
      word: "沉默",
      en: "HEMIAN",
      line: "沉默不是空白，是风暴把呼吸收了起来。",
    },
    "DESTROY(毁灭)": {
      word: "毁灭",
      en: "DESTROY",
      line: "有些登场不需要台词，世界自己会碎。",
    },
    "囚笼": {
      word: "囚笼",
      en: "THE CAGE",
      line: "门已经落锁，连逃跑的念头都被看穿。",
    },
    "RED ALERT": {
      word: "警戒",
      en: "RED ALERT",
      line: "红色亮起，所有人同时想起谁才是主角。",
    },
  };

  const CATEGORIES = [
    {
      id: "villain",
      no: "01",
      name: "压迫感 / 反派气场",
      en: "PRESSURE / VILLAIN",
      accent: "#ff5a36",
      accent2: "#ffb45c",
      tracks: ["ARCONJO", "HEMIAN", "DESTROY(毁灭)", "囚笼", "RED ALERT"],
    },
  ];

  const TOTAL_TRACKS = CATEGORIES.reduce((total, category) => total + category.tracks.length, 0);

  const els = {
    player: $("player"),
    nowIndex: $("nowIndex"),
    playerMood: $("playerMood"),
    sceneKicker: $("sceneKicker"),
    trackTitle: $("trackTitle"),
    trackDesc: $("trackDesc"),
    trackCredit: $("trackCredit"),
    trackChips: $("trackChips"),
    discScene: $("discScene"),
    discGlyph: $("discGlyph"),
    discStatus: $("discStatus"),
    playToggle: $("playToggle"),
    timeCurrent: $("timeCurrent"),
    timeLabel: $("timeLabel"),
    seek: $("seek"),
    muteBtn: $("muteBtn"),
    volume: $("volume"),
    slotGrid: $("slotGrid"),
    loadedCount: $("loadedCount"),
    replaceFileBtn: $("replaceFileBtn"),
    clearAllBtn: $("clearAllBtn"),
    batchLoadBtn: $("batchLoadBtn"),
    batchFileInput: $("batchFileInput"),
    slotFileInput: $("slotFileInput"),
    toast: $("toast"),
    audio: $("auditionAudio"),
    visualizer: $("visualizer"),
    moodBackdrop: $("moodBackdrop"),
    moodWord: $("moodWord"),
    moodEn: $("moodEn"),
    moodLine: $("moodLine"),
  };

  const state = {
    slots: [],
    currentId: null,
    isPlaying: false,
    started: false,
    loading: false,
    error: false,
    volume: 0.8,
    muted: false,
    volumeBeforeMute: 0.8,
    webAudio: false,
    playToken: 0,
  };

  try {
    const savedVolume = window.localStorage.getItem("hg-audition-volume");
    if (savedVolume !== null) {
      const parsed = Number(savedVolume);
      if (Number.isFinite(parsed)) state.volume = clamp(parsed / 100, 0, 1);
    }
  } catch (error) {
    /* Use defaults when storage is unavailable. */
  }

  if (state.volume === 0) state.muted = true;
  state.volumeBeforeMute = state.volume > 0 ? state.volume : 0.8;

  let pendingSlotId = null;
  let cardMap = new Map();
  let seekActive = false;
  let toastTimer = null;
  let lastUiUpdate = 0;

  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  let mediaSource = null;
  let frequencyData = null;
  let audioGraphFailed = false;

  const reduceMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reduceMotion = Boolean(reduceMotionQuery && reduceMotionQuery.matches);

  const defaultAccent = CATEGORIES[0].accent;
  const defaultAccent2 = CATEGORIES[0].accent2;

  const visual = {
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    bars: 84,
    levels: new Float32Array(84),
    colorA: parseHex(defaultAccent),
    colorB: parseHex(defaultAccent2),
  };

  /* ---------------------------------------------------------
     工具与 UI
     --------------------------------------------------------- */

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
      toastTimer = null;
    }, 3200);
  }

  function currentSlot() {
    return state.slots.find((slot) => slot.id === state.currentId) || null;
  }

  function loadedSlots() {
    return state.slots.filter((slot) => Boolean(slot.url));
  }

  function previewLimit() {
    const duration = els.audio.duration;
    if (Number.isFinite(duration) && duration > 0) return Math.min(PREVIEW_SECONDS, duration);
    return PREVIEW_SECONDS;
  }

  function enforcePreviewLoop() {
    if (!state.isPlaying || !currentSlot()) return;
    const limit = previewLimit();
    if (!Number.isFinite(limit) || limit <= 0) return;
    if (els.audio.currentTime >= limit - 0.03) {
      try {
        els.audio.currentTime = 0;
      } catch (error) {
        /* wait for metadata */
      }
    }
  }

  function updateMoodBackdrop(slot) {
    if (!els.moodBackdrop) return;
    const mood = slot ? MOOD_TEXTS[slot.title] || MOOD_TEXTS.default : MOOD_TEXTS.default;
    els.moodWord.textContent = mood.word;
    els.moodEn.textContent = mood.en;
    els.moodLine.textContent = mood.line;
    els.moodBackdrop.classList.toggle("is-active", Boolean(slot));
    restartClass(els.moodBackdrop, "is-swapping");
  }

  function isAudioFile(file) {
    return Boolean(
      file &&
        (file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|oga|flac|webm|opus)$/i.test(file.name))
    );
  }

  function applyTheme(accent, accent2) {
    els.player.style.setProperty("--accent", accent);
    els.player.style.setProperty("--accent-2", accent2);
    els.player.style.setProperty("--accent-soft", rgba(accent, 0.32));
    els.player.style.setProperty("--accent-glow", rgba(accent, 0.14));
    visual.colorA = parseHex(accent);
    visual.colorB = parseHex(accent2);
  }

  function restartClass(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function setChips(chips) {
    els.trackChips.replaceChildren();
    chips.forEach(([label, value]) => {
      const li = document.createElement("li");
      if (label) {
        const b = document.createElement("b");
        b.textContent = label;
        li.appendChild(b);
      }
      li.appendChild(document.createTextNode(value));
      els.trackChips.appendChild(li);
    });
  }

  function updateStageUI(slot) {
    if (!slot) {
      applyTheme(defaultAccent, defaultAccent2);
      els.nowIndex.textContent = `-- / ${String(TOTAL_TRACKS).padStart(2, "0")}`;
      els.playerMood.textContent = "PRESSURE / VILLAIN";
      els.sceneKicker.textContent = `LOCAL AUDITION · ${TOTAL_TRACKS} SLOTS`;
      els.trackTitle.textContent = "准备试听";
      els.trackDesc.textContent = "点击下方任意槽位，从电脑中选择对应的音频文件。每首只循环播放前 30 秒，也可以一次把 5 首全部载入。";
      els.trackTitle.title = "";
      els.discScene.textContent = "AUDITION";
      els.discGlyph.textContent = "♪";
      setChips([["LOCAL", "仅本机"], ["PREVIEW", "30 秒循环"], ["UPLOAD", "不上传"]]);
      els.trackCredit.textContent = "LOCAL FILE · 尚未载入音频";
      els.trackCredit.title = "";
      updateMoodBackdrop(null);
      restartClass(els.trackTitle, "is-swapping");
      restartClass(els.trackDesc, "is-swapping");
      return;
    }

    applyTheme(slot.accent, slot.accent2);
    els.nowIndex.textContent = `${slot.no} / ${String(TOTAL_TRACKS).padStart(2, "0")}`;
    els.playerMood.textContent = "PRESSURE / VILLAIN";
    els.sceneKicker.textContent = `LOCAL SLOT ${slot.no} · ${slot.categoryName}`;
    els.trackTitle.textContent = slot.title;
    els.trackTitle.title = slot.file.name;
    els.trackDesc.textContent = `已载入本地文件「${slot.file.name}」。只循环前 30 秒，可暂停、拖动进度，或继续载入其他槽位进行对比。`;
    els.discScene.textContent = `SLOT ${slot.no}`;
    els.discGlyph.textContent = slot.glyph;
    setChips([
      ["TYPE", slot.fileType],
      ["SIZE", formatBytes(slot.fileSize)],
      ["PREVIEW", "30 秒循环"],
    ]);
    els.trackCredit.textContent = `LOCAL FILE · ${slot.file.name}`;
    els.trackCredit.title = slot.file.name;
    updateMoodBackdrop(slot);
    restartClass(els.trackTitle, "is-swapping");
    restartClass(els.trackDesc, "is-swapping");
  }

  function updateToolbar() {
    const loaded = loadedSlots().length;
    const slot = currentSlot();
    els.loadedCount.textContent = String(loaded).padStart(2, "0");
    els.replaceFileBtn.disabled = !slot;
    els.clearAllBtn.disabled = loaded === 0;
    els.seek.disabled = !slot;
  }

  function updateStateUI() {
    const slot = currentSlot();
    const playerState = state.isPlaying ? "playing" : state.started ? "paused" : "idle";
    els.player.dataset.state = playerState;

    if (!slot) {
      els.playToggle.setAttribute("aria-label", "请先载入音频");
      els.playToggle.setAttribute("title", "请先载入音频");
      els.playToggle.setAttribute("aria-pressed", "false");
      els.discStatus.textContent = "待载入 · 点击下方卡片选择音频";
    } else {
      lsSetPlayLabels(slot);
      if (state.error) {
        els.discStatus.textContent = "本地音频加载失败 · 请更换文件";
      } else if (state.isPlaying && state.loading) {
        els.discStatus.textContent = "正在载入本地音频…";
      } else if (state.isPlaying) {
        els.discStatus.textContent = "本地试听 · 前 30 秒循环中";
      } else if (state.started) {
        els.discStatus.textContent = "已暂停 · 点击继续";
      } else {
        els.discStatus.textContent = "已载入 · 点击播放开始试听";
      }
    }

    document.title = state.isPlaying && slot ? `▶ ${slot.title} · 红果短剧 BGM 放映厅` : "红果短剧 BGM 放映厅 · 压迫感 30 秒循环试听";
    updateCards();
    updateToolbar();
  }

  function lsSetPlayLabels(slot) {
    const action = state.isPlaying ? "暂停" : "播放";
    els.playToggle.setAttribute("aria-label", `${action} ${slot.title}`);
    els.playToggle.setAttribute("title", `${action} ${slot.title}`);
    els.playToggle.setAttribute("aria-pressed", String(state.isPlaying));
  }

  function updateCards() {
    state.slots.forEach((slot) => {
      const card = cardMap.get(slot.id);
      if (!card) return;

      const empty = !slot.url;
      const isCurrent = state.currentId === slot.id;
      const isPlaying = isCurrent && state.isPlaying;
      const isError = isCurrent && state.error;

      card.classList.toggle("is-empty", empty);
      card.classList.toggle("is-loaded", !empty);
      card.classList.toggle("is-current", isCurrent);
      card.classList.toggle("is-playing", isPlaying);

      const sub = card.querySelector(".card-sub");
      const footMain = card.querySelector(".card-foot-main");
      const footSub = card.querySelector(".card-foot-sub");
      const stateLabel = card.querySelector(".card-state");
      const enLabel = card.querySelector(".card-en");

      if (empty) {
        sub.textContent = "点击载入本地音频";
        footMain.textContent = "LOCAL SLOT";
        footSub.textContent = "等待载入";
        stateLabel.textContent = "待载入";
        enLabel.textContent = slot.categoryEn;
        card.setAttribute("aria-label", `载入「${slot.title}」的本地音频`);
      } else {
        sub.textContent = slot.file.name;
        footMain.textContent = slot.fileType;
        footSub.textContent = formatBytes(slot.fileSize);
        if (isError) stateLabel.textContent = "加载失败";
        else if (isPlaying) stateLabel.textContent = "正在播放";
        else if (isCurrent && state.started) stateLabel.textContent = "已暂停";
        else stateLabel.textContent = "已载入";
        enLabel.textContent = slot.categoryEn;
        card.setAttribute("aria-label", isPlaying ? `暂停「${slot.title}」` : `播放「${slot.title}」`);
      }
    });
  }

  function updateProgressUI() {
    const slot = currentSlot();
    if (!slot) {
      els.timeCurrent.textContent = "00:00";
      els.timeLabel.textContent = "循环 / 00:30";
      els.seek.value = "0";
      els.seek.style.setProperty("--fill", "0%");
      els.seek.disabled = true;
      els.seek.setAttribute("aria-valuetext", "尚未载入音频");
      return;
    }

    const duration = previewLimit();
    const currentTime = Number.isFinite(els.audio.currentTime) ? els.audio.currentTime : 0;
    const elapsed = duration > 0 ? clamp(currentTime, 0, duration) : 0;
    const ratio = duration > 0 ? elapsed / duration : 0;

    if (!seekActive) {
      els.seek.value = String(Math.round(ratio * 1000));
      els.seek.style.setProperty("--fill", `${(ratio * 100).toFixed(2)}%`);
    }

    els.timeCurrent.textContent = formatTime(elapsed);
    els.timeLabel.textContent = `循环 / ${formatTime(duration)}`;
    els.seek.disabled = els.audio.readyState < 1;
    els.seek.setAttribute("aria-valuetext", `${formatTime(elapsed)} / ${formatTime(duration)}`);
  }

  function updateVolumeUI() {
    const value = Math.round(state.volume * 100);
    els.volume.value = String(value);
    els.volume.style.setProperty("--fill", `${value}%`);
    els.muteBtn.classList.toggle("is-muted", state.muted);
    els.muteBtn.setAttribute("aria-label", state.muted ? "取消静音" : "静音");
    els.muteBtn.setAttribute("aria-pressed", String(state.muted));
  }

  /* ---------------------------------------------------------
     音频输出
     --------------------------------------------------------- */

  function outputGain() {
    if (state.muted) return 0;
    return Math.pow(state.volume, 1.35);
  }

  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return true;
    }

    if (audioGraphFailed) return true;

    const AudioConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioConstructor) {
      audioGraphFailed = true;
      state.webAudio = false;
      applyVolume();
      return true;
    }

    try {
      audioCtx = new AudioConstructor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = outputGain();

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.82;
      frequencyData = new Uint8Array(analyser.frequencyBinCount);

      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);

      try {
        mediaSource = audioCtx.createMediaElementSource(els.audio);
        mediaSource.connect(masterGain);
        els.audio.volume = 1;
        state.webAudio = true;
      } catch (error) {
        state.webAudio = false;
        applyVolume();
      }
    } catch (error) {
      audioGraphFailed = true;
      state.webAudio = false;
      applyVolume();
      return true;
    }

    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return true;
  }

  function applyVolume() {
    if (masterGain && audioCtx) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.setTargetAtTime(outputGain(), audioCtx.currentTime, 0.025);
      els.audio.volume = state.webAudio ? 1 : state.muted ? 0 : state.volume;
    } else {
      els.audio.volume = state.muted ? 0 : state.volume;
    }
  }

  /* ---------------------------------------------------------
     播放
     --------------------------------------------------------- */

  function loadSlotSource(slot) {
    state.playToken += 1;
    state.loading = false;
    state.error = false;

    try {
      els.audio.pause();
    } catch (error) {
      /* ignore */
    }

    els.audio.dataset.slotId = slot.id;
    els.audio.src = slot.url;
    try {
      els.audio.load();
      els.audio.currentTime = 0;
    } catch (error) {
      state.error = true;
    }
  }

  function playbackErrorMessage(error) {
    if (!error) return "本地音频加载失败，请更换文件后重试";
    if (error.name === "NotSupportedError") return "这个音频格式无法播放，请换一个文件";
    if (error.name === "NotAllowedError") return "浏览器阻止了播放，请再点一次播放键";
    if (error.name === "NotFoundError") return "找不到本地音频，请重新选择文件";
    return "本地音频加载失败，请更换文件后重试";
  }

  function handlePlayFailure(token, error) {
    if (token !== state.playToken) return;
    if (error && error.name === "AbortError") {
      state.isPlaying = false;
      state.loading = false;
      updateStateUI();
      return;
    }
    state.isPlaying = false;
    state.loading = false;
    state.error = true;
    updateStateUI();
    updateProgressUI();
    showToast(playbackErrorMessage(error));
  }

  function startPlayback() {
    const slot = currentSlot();
    if (!slot) {
      const first = loadedSlots()[0];
      if (first) {
        selectSlot(first, true);
      } else {
        showToast("请先点击下方槽位载入本地音频");
      }
      return;
    }

    if (!slot.url) return;
    if (!ensureAudio()) return;

    if (els.audio.dataset.slotId !== slot.id || !els.audio.src) {
      loadSlotSource(slot);
    }

    const limit = previewLimit();
    if (Number.isFinite(limit) && els.audio.currentTime >= limit - 0.05) {
      try {
        els.audio.currentTime = 0;
      } catch (error) {
        /* metadata may still be loading */
      }
    }

    state.started = true;
    state.isPlaying = true;
    state.loading = true;
    state.error = false;
    state.playToken += 1;
    const token = state.playToken;

    updateStateUI();
    updateProgressUI();

    let playResult;
    try {
      playResult = els.audio.play();
    } catch (error) {
      handlePlayFailure(token, error);
      return;
    }

    if (playResult && typeof playResult.then === "function") {
      playResult
        .then(() => {
          if (token !== state.playToken) return;
          state.loading = false;
          state.isPlaying = true;
          updateStateUI();
          updateProgressUI();
        })
        .catch((error) => handlePlayFailure(token, error));
    }
  }

  function pausePlayback() {
    if (!currentSlot()) return;
    state.playToken += 1;
    state.isPlaying = false;
    state.loading = false;
    state.error = false;
    try {
      els.audio.pause();
    } catch (error) {
      /* ignore */
    }
    updateStateUI();
    updateProgressUI();
  }

  function selectSlot(slot, autoplay) {
    if (!slot) return;
    if (!slot.url) {
      openSlotPicker(slot.id);
      return;
    }

    const sourceChanged = els.audio.dataset.slotId !== slot.id;
    state.playToken += 1;
    state.isPlaying = false;
    state.loading = false;
    state.started = false;
    state.error = false;
    state.currentId = slot.id;

    try {
      els.audio.pause();
    } catch (error) {
      /* ignore */
    }

    if (sourceChanged) {
      loadSlotSource(slot);
    } else {
      try {
        els.audio.currentTime = 0;
      } catch (error) {
        /* ignore */
      }
    }

    updateStageUI(slot);
    updateStateUI();
    updateProgressUI();

    if (autoplay) startPlayback();
  }

  function handleSlotAction(slot) {
    if (!slot) return;
    if (!slot.url) {
      openSlotPicker(slot.id);
      return;
    }

    if (state.currentId !== slot.id) {
      selectSlot(slot, true);
      return;
    }

    if (state.isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function togglePlayPause() {
    if (!currentSlot()) {
      const first = loadedSlots()[0];
      if (first) selectSlot(first, true);
      else showToast("请先点击下方槽位载入本地音频");
      return;
    }
    if (state.isPlaying) pausePlayback();
    else startPlayback();
  }

  function changeLoadedSlot(direction) {
    const loaded = loadedSlots();
    if (!loaded.length) {
      showToast("请先点击下方槽位载入本地音频");
      return;
    }
    const index = loaded.findIndex((slot) => slot.id === state.currentId);
    let nextIndex;
    if (index === -1) {
      nextIndex = direction > 0 ? 0 : loaded.length - 1;
    } else {
      nextIndex = (index + direction + loaded.length) % loaded.length;
    }
    selectSlot(loaded[nextIndex], true);
  }

  function seekTo(ratio) {
    if (!currentSlot()) return;
    const duration = previewLimit();
    if (!Number.isFinite(duration) || duration <= 0) return;
    try {
      els.audio.currentTime = clamp(ratio, 0, 1) * Math.max(0, duration - 0.06);
    } catch (error) {
      return;
    }
    updateProgressUI();
  }

  /* ---------------------------------------------------------
     文件槽位
     --------------------------------------------------------- */

  function openSlotPicker(slotId) {
    pendingSlotId = slotId;
    els.slotFileInput.value = "";
    els.slotFileInput.click();
  }

  function assignFileToSlot(slot, file) {
    if (!slot || !isAudioFile(file)) {
      showToast("没有识别到音频文件，请选择 MP3 / WAV / M4A 等格式");
      return false;
    }

    if (slot.url) URL.revokeObjectURL(slot.url);
    const extension = (file.name.split(".").pop() || "AUDIO").toUpperCase();
    slot.file = file;
    slot.fileType = extension;
    slot.fileSize = file.size;
    slot.url = URL.createObjectURL(file);

    if (state.currentId === slot.id) {
      try {
        els.audio.pause();
      } catch (error) {
        /* ignore */
      }
      els.audio.dataset.slotId = "";
    }
    return true;
  }

  function handleSingleFile(file) {
    if (!file || !pendingSlotId) {
      pendingSlotId = null;
      els.slotFileInput.value = "";
      return;
    }
    const slot = state.slots.find((item) => item.id === pendingSlotId);
    if (assignFileToSlot(slot, file)) {
      updateCards();
      updateToolbar();
      selectSlot(slot, true);
      showToast(`已载入「${slot.title}」，开始试听`);
    }
    pendingSlotId = null;
    els.slotFileInput.value = "";
  }

  function handleBatchFiles(fileList) {
    const files = Array.from(fileList || []).filter(isAudioFile);
    if (!files.length) {
      showToast("没有识别到音频文件，请选择 MP3 / WAV / M4A 等格式");
      els.batchFileInput.value = "";
      return;
    }

    const emptySlots = state.slots.filter((slot) => !slot.url);
    if (!emptySlots.length) {
      showToast(`${TOTAL_TRACKS} 个槽位都已载入，可先清空或更换当前音频`);
      els.batchFileInput.value = "";
      return;
    }

    const targetSlots = emptySlots.slice(0, files.length);
    const sortedFiles = files
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
    const assigned = [];

    targetSlots.forEach((slot, index) => {
      if (assignFileToSlot(slot, sortedFiles[index])) assigned.push(slot);
    });

    updateCards();
    updateToolbar();

    if (!currentSlot() && assigned.length) {
      selectSlot(assigned[0], true);
      showToast(`已载入 ${assigned.length} 首，正在试听「${assigned[0].title}」`);
    } else {
      showToast(`已载入 ${assigned.length} 首，点击卡片继续试听`);
    }

    if (files.length > targetSlots.length) {
      showToast(`只载入了前 ${targetSlots.length} 首，其余文件超出空槽位`);
    }

    els.batchFileInput.value = "";
  }

  function clearAllSlots() {
    state.playToken += 1;
    state.isPlaying = false;
    state.loading = false;
    state.started = false;
    state.error = false;
    state.currentId = null;

    try {
      els.audio.pause();
      els.audio.removeAttribute("src");
      els.audio.dataset.slotId = "";
      els.audio.load();
    } catch (error) {
      /* ignore */
    }

    state.slots.forEach((slot) => {
      if (slot.url) URL.revokeObjectURL(slot.url);
      slot.file = null;
      slot.url = null;
      slot.fileType = null;
      slot.fileSize = 0;
    });
    pendingSlotId = null;
    els.slotFileInput.value = "";
    els.batchFileInput.value = "";

    updateStageUI(null);
    updateStateUI();
    updateProgressUI();
    showToast("已清空全部本地音频");
  }

  /* ---------------------------------------------------------
     卡片
     --------------------------------------------------------- */

  function createCard(slot) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "scene-card audition-card is-empty";
    card.dataset.slotId = slot.id;
    card.style.setProperty("--i", String(slot.index));
    card.style.setProperty("--accent", slot.accent);
    card.style.setProperty("--accent-2", slot.accent2);
    card.style.setProperty("--accent-soft", rgba(slot.accent, 0.32));
    card.style.setProperty("--accent-glow", rgba(slot.accent, 0.14));
    card.classList.toggle("is-long", slot.isLongTitle);

    card.innerHTML = `
      <span class="card-glow" aria-hidden="true"></span>
      <span class="card-top">
        <span class="card-index"></span>
        <span class="card-en"></span>
        <span class="card-action">
          <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="card-play">
            <svg class="card-icon card-icon--plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            <svg class="card-icon card-icon--play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.3v13.4L19 12 8 5.3Z"/></svg>
            <svg class="card-icon card-icon--pause" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5" width="3.6" height="14" rx="1.8"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.8"/></svg>
          </span>
        </span>
      </span>
      <span class="card-body">
        <span class="card-title"></span>
        <span class="card-sub"></span>
      </span>
      <span class="card-foot">
        <span class="card-foot-main"></span>
        <span class="card-foot-sub"></span>
        <span class="card-state"></span>
      </span>
      <span class="card-glyph" aria-hidden="true"></span>
    `;

    card.querySelector(".card-index").textContent = slot.no;
    card.querySelector(".card-title").textContent = slot.title;
    card.querySelector(".card-title").title = slot.title;
    card.querySelector(".card-glyph").textContent = slot.glyph;
    els.slotGrid.appendChild(card);
    cardMap.set(slot.id, card);
    return card;
  }

  function renderCatalog() {
    els.slotGrid.replaceChildren();
    cardMap = new Map();
    let globalIndex = 0;

    state.slots = [];

    CATEGORIES.forEach((category) => {
      category.tracks.forEach((title) => {
        globalIndex += 1;
        const trackStyle = TRACK_STYLES[(globalIndex - 1) % TRACK_STYLES.length];
        state.slots.push({
          id: `slot-${String(globalIndex).padStart(2, "0")}`,
          index: globalIndex - 1,
          no: String(globalIndex).padStart(2, "0"),
          title,
          glyph: GLYPHS[title] || "♪",
          categoryName: category.name,
          categoryEn: category.en,
          accent: trackStyle.accent,
          accent2: trackStyle.accent2,
          isLongTitle: title.length > 10 || (/[\u4e00-\u9fa5]/.test(title) && title.length > 6),
          file: null,
          url: null,
          fileType: null,
          fileSize: 0,
        });
      });
    });

    let slotCursor = 0;
    CATEGORIES.forEach((category) => {
      if (CATEGORIES.length > 1) {
        const header = document.createElement("header");
        header.className = "slot-category";
        header.style.setProperty("--cat-accent", category.accent);

        const left = document.createElement("div");
        left.className = "slot-category-left";

        const no = document.createElement("span");
        no.className = "slot-category-no";
        no.textContent = category.no;

        const copy = document.createElement("div");
        copy.className = "slot-category-copy";
        const heading = document.createElement("h3");
        heading.textContent = category.name;
        const sub = document.createElement("p");
        sub.textContent = `${category.en} · ${category.tracks.length} TRACKS`;
        copy.append(heading, sub);
        left.append(no, copy);

        const count = document.createElement("span");
        count.className = "slot-category-count";
        count.textContent = `${category.tracks.length} 首`;

        header.append(left, count);
        els.slotGrid.appendChild(header);
      }

      category.tracks.forEach(() => {
        const slot = state.slots[slotCursor];
        slotCursor += 1;
        createCard(slot);
      });
    });

    updateCards();
  }

  /* ---------------------------------------------------------
     可视化
     --------------------------------------------------------- */

  function resizeVisualizer() {
    if (!els.visualizer) return;
    const rect = els.visualizer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    visual.ctx = els.visualizer.getContext("2d");
    visual.dpr = Math.min(window.devicePixelRatio || 1, 2);
    visual.width = rect.width;
    visual.height = rect.height;
    els.visualizer.width = Math.round(rect.width * visual.dpr);
    els.visualizer.height = Math.round(rect.height * visual.dpr);
    visual.ctx.setTransform(visual.dpr, 0, 0, visual.dpr, 0, 0);
  }

  function drawVisualizer(nowMs) {
    const canvas = visual.ctx;
    if (!canvas || !visual.width || !visual.height) return;

    const width = visual.width;
    const height = visual.height;
    const cx = width / 2;
    const cy = height / 2;
    const size = Math.min(width, height);
    const baseRadius = size * 0.246;
    const maxLength = size * 0.15;
    const now = nowMs / 1000;
    const active = state.isPlaying;
    const count = visual.bars;
    const rotation = reduceMotion ? 0 : now * (active ? 0.075 : 0.022);

    canvas.clearRect(0, 0, width, height);

    const glow = canvas.createRadialGradient(cx, cy, size * 0.02, cx, cy, size * 0.47);
    glow.addColorStop(0, rgbaRgb(visual.colorA, active ? 0.13 : 0.055));
    glow.addColorStop(0.58, rgbaRgb(visual.colorA, active ? 0.035 : 0.012));
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    canvas.fillStyle = glow;
    canvas.fillRect(0, 0, width, height);

    if (analyser && active) analyser.getByteFrequencyData(frequencyData);

    const nyquist = audioCtx ? audioCtx.sampleRate / 2 : 22050;
    const minHz = 42;
    const maxHz = 12000;
    const logRange = Math.log(maxHz / minHz);

    for (let index = 0; index < count; index += 1) {
      let target;

      if (active && analyser) {
        const hz = minHz * Math.exp((index / (count - 1)) * logRange);
        const bin = clamp(Math.round((hz / nyquist) * frequencyData.length), 0, frequencyData.length - 1);
        const rawA = frequencyData[bin] || 0;
        const rawB = frequencyData[Math.min(frequencyData.length - 1, bin + 1)] || 0;
        const rawC = frequencyData[Math.max(0, bin - 1)] || 0;
        target = Math.pow((rawA + rawB + rawC) / 765, 1.45) * 1.2;
      } else {
        const breathe = 0.5 + 0.5 * Math.sin(now * 1.3 + index * 0.43);
        target = 0.028 + breathe * 0.038;
        if (state.started) target *= 0.7;
      }

      target = clamp(target, 0, 1);
      visual.levels[index] += (target - visual.levels[index]) * (active ? 0.34 : 0.07);
      const level = clamp(visual.levels[index], 0, 1);

      const angle = (index / count) * Math.PI * 2 + rotation - Math.PI / 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const inner = baseRadius - 2;
      const outer = baseRadius + 1.5 + level * maxLength;

      const blend = 0.5 + 0.5 * Math.sin(angle * 0.5 + now * 0.18);
      const r = Math.round(visual.colorA[0] + (visual.colorB[0] - visual.colorA[0]) * blend);
      const g = Math.round(visual.colorA[1] + (visual.colorB[1] - visual.colorA[1]) * blend);
      const b = Math.round(visual.colorA[2] + (visual.colorB[2] - visual.colorA[2]) * blend);
      const alpha = (active ? 0.22 + level * 0.72 : 0.13 + level * 0.28).toFixed(3);

      canvas.beginPath();
      canvas.moveTo(cx + cos * inner, cy + sin * inner);
      canvas.lineTo(cx + cos * outer, cy + sin * outer);
      canvas.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      canvas.lineWidth = 1.1 + level * 1.5;
      canvas.lineCap = "round";
      canvas.stroke();

      if (active && level > 0.34) {
        canvas.beginPath();
        canvas.arc(cx + cos * outer, cy + sin * outer, 1.2 + level * 1.2, 0, Math.PI * 2);
        canvas.fillStyle = `rgba(${r}, ${g}, ${b}, ${(0.25 + level * 0.55).toFixed(3)})`;
        canvas.fill();
      }
    }

    canvas.beginPath();
    canvas.arc(cx, cy, baseRadius + maxLength + size * 0.03, 0, Math.PI * 2);
    canvas.setLineDash([1.5, 8]);
    canvas.strokeStyle = `rgba(248, 237, 221, ${active ? 0.08 : 0.045})`;
    canvas.lineWidth = 1;
    canvas.stroke();
    canvas.setLineDash([]);
  }

  /* ---------------------------------------------------------
     音量
     --------------------------------------------------------- */

  function setVolume(value) {
    state.volume = clamp(value, 0, 1);
    if (state.volume > 0) {
      state.muted = false;
      state.volumeBeforeMute = state.volume;
    } else {
      state.muted = true;
    }
    applyVolume();
    updateVolumeUI();
    persistVolume();
  }

  function toggleMute() {
    if (state.muted) {
      state.muted = false;
      if (state.volume === 0) state.volume = state.volumeBeforeMute || 0.8;
    } else {
      state.volumeBeforeMute = state.volume > 0 ? state.volume : 0.8;
      state.muted = true;
    }
    applyVolume();
    updateVolumeUI();
    persistVolume();
  }

  function persistVolume() {
    try {
      window.localStorage.setItem("hg-audition-volume", String(Math.round(state.volume * 100)));
    } catch (error) {
      /* ignore */
    }
  }

  /* ---------------------------------------------------------
     键盘与事件
     --------------------------------------------------------- */

  function isTypingTarget(target) {
    if (!target) return false;
    const tagName = target.tagName;
    return tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || target.isContentEditable;
  }

  function handleKeydown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const targetTag = event.target && event.target.tagName;
    const isRange = targetTag === "INPUT" && event.target.type === "range";
    if (isTypingTarget(event.target) && !(isRange && event.code === "Space")) return;

    if (event.code === "Space") {
      if (!isRange && (targetTag === "BUTTON" || targetTag === "A")) return;
      event.preventDefault();
      togglePlayPause();
      return;
    }

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      changeLoadedSlot(event.key === "ArrowRight" ? 1 : -1);
      return;
    }

    if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      toggleMute();
    }
  }

  function bindEvents() {
    els.playToggle.addEventListener("click", () => {
      if (!ensureAudio()) return;
      togglePlayPause();
    });

    els.slotGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".scene-card");
      if (!card) return;
      const slot = state.slots.find((item) => item.id === card.dataset.slotId);
      if (slot) handleSlotAction(slot);
    });

    els.batchLoadBtn.addEventListener("click", () => {
      els.batchFileInput.value = "";
      els.batchFileInput.click();
    });

    els.batchFileInput.addEventListener("change", () => {
      handleBatchFiles(els.batchFileInput.files);
    });

    els.slotFileInput.addEventListener("change", () => {
      handleSingleFile(els.slotFileInput.files[0]);
    });

    els.replaceFileBtn.addEventListener("click", () => {
      const slot = currentSlot();
      if (slot) openSlotPicker(slot.id);
    });

    els.clearAllBtn.addEventListener("click", clearAllSlots);

    els.muteBtn.addEventListener("click", toggleMute);

    els.volume.addEventListener("input", () => {
      setVolume(Number(els.volume.value) / 100);
    });

    els.seek.addEventListener("pointerdown", () => {
      seekActive = true;
    });

    els.seek.addEventListener("keydown", () => {
      seekActive = true;
    });

    els.seek.addEventListener("input", () => {
      seekActive = true;
      const ratio = Number(els.seek.value) / 1000;
      els.seek.style.setProperty("--fill", `${(ratio * 100).toFixed(2)}%`);
      const duration = previewLimit();
      els.timeCurrent.textContent = formatTime(ratio * duration);
    });

    els.seek.addEventListener("change", () => {
      seekTo(Number(els.seek.value) / 1000);
      seekActive = false;
      updateProgressUI();
    });

    window.addEventListener("pointerup", () => {
      window.setTimeout(() => {
        if (seekActive) {
          seekActive = false;
          updateProgressUI();
        }
      }, 60);
    });

    els.seek.addEventListener("blur", () => {
      if (seekActive) {
        seekActive = false;
        updateProgressUI();
      }
    });

    els.audio.addEventListener("loadedmetadata", updateProgressUI);
    els.audio.addEventListener("durationchange", updateProgressUI);

    els.audio.addEventListener("playing", () => {
      if (!state.isPlaying) return;
      state.loading = false;
      state.error = false;
      state.started = true;
      updateStateUI();
      updateProgressUI();
    });

    els.audio.addEventListener("waiting", () => {
      if (!state.isPlaying) return;
      state.loading = true;
      updateStateUI();
    });

    els.audio.addEventListener("error", () => {
      if (!currentSlot() || !els.audio.src) return;
      state.isPlaying = false;
      state.loading = false;
      state.error = true;
      updateStateUI();
      updateProgressUI();
    });

    els.audio.addEventListener("ended", () => {
      if (!currentSlot()) return;
      if (state.isPlaying) {
        try {
          els.audio.currentTime = 0;
        } catch (error) {
          return;
        }
        const loopPromise = els.audio.play();
        if (loopPromise && typeof loopPromise.catch === "function") {
          loopPromise.catch(() => {
            state.isPlaying = false;
            state.loading = false;
            updateStateUI();
          });
        }
        return;
      }
      state.started = true;
      updateStateUI();
      updateProgressUI();
    });

    document.addEventListener("keydown", handleKeydown);

    if (reduceMotionQuery) {
      const onMotionChange = (event) => {
        reduceMotion = event.matches;
      };
      if (typeof reduceMotionQuery.addEventListener === "function") {
        reduceMotionQuery.addEventListener("change", onMotionChange);
      } else if (typeof reduceMotionQuery.addListener === "function") {
        reduceMotionQuery.addListener(onMotionChange);
      }
    }

    window.addEventListener("resize", resizeVisualizer);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => resizeVisualizer());
      observer.observe(els.visualizer);
    }

    window.addEventListener("beforeunload", () => {
      try {
        els.audio.pause();
      } catch (error) {
        /* ignore */
      }
      state.slots.forEach((slot) => {
        if (slot.url) URL.revokeObjectURL(slot.url);
      });
    });
  }

  /* ---------------------------------------------------------
     循环刷新与启动
     --------------------------------------------------------- */

  function frame(now) {
    enforcePreviewLoop();
    drawVisualizer(now || performance.now());
    if (now - lastUiUpdate > 90) {
      lastUiUpdate = now;
      updateProgressUI();
    }
    window.requestAnimationFrame(frame);
  }

  function init() {
    renderCatalog();
    bindEvents();
    updateStageUI(null);
    updateStateUI();
    updateVolumeUI();
    updateProgressUI();
    applyVolume();
    resizeVisualizer();
    window.setInterval(enforcePreviewLoop, 120);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(resizeVisualizer).catch(() => {});
    }

    window.requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
