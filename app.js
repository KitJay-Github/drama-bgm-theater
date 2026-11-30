/* =========================================================
   短剧 BGM 放映厅
   内置 BGM：Kevin MacLeod (incompetech.com)
   授权：Creative Commons Attribution 4.0 (CC BY 4.0)
   完整署名见页面「音乐来源与授权」及仓库 CREDITS.md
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

  const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";
  const ARTIST_URL = "https://incompetech.com/";

  const SCENES = [
    {
      id: "arrival",
      custom: false,
      no: "01",
      title: "霸总出场",
      en: "THE ARRIVAL",
      glyph: "霸",
      scene: "SCENE 01 · 逆光登场",
      mood: "电影感 · 压迫",
      description: "史诗管弦乐从小到大层层压近，像大门推开前的低气压。适合总裁登场、全场噤声的逆光时刻。",
      tags: ["史诗管弦", "压迫推进"],
      bpm: 128,
      durationHint: 185,
      audio: "audio/01-rynos-theme.mp3",
      trackTitle: "Rynos Theme",
      composer: "Kevin MacLeod",
      sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600016",
      accent: "#ff5a36",
      accent2: "#ffb45c",
    },
    {
      id: "sweet",
      custom: false,
      no: "02",
      title: "甜宠心动",
      en: "HEARTBEAT",
      glyph: "甜",
      scene: "SCENE 02 · 心动慢放",
      mood: "轻盈感 · 心动",
      description: "尤克里里、马林巴和轻快打击乐，把心动调成慢动作。适合对视、靠近，以及那句还没说完的话。",
      tags: ["尤克里里", "轻快明亮"],
      bpm: 96,
      durationHint: 205,
      audio: "audio/02-carefree.mp3",
      trackTitle: "Carefree",
      composer: "Kevin MacLeod",
      sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037",
      accent: "#ff7f9f",
      accent2: "#ffc48a",
    },
    {
      id: "heartache",
      custom: false,
      no: "03",
      title: "虐恋回忆",
      en: "RAIN MEMORY",
      glyph: "念",
      scene: "SCENE 03 · 雨夜回忆",
      mood: "氛围感 · 遗憾",
      description: "钢琴独奏把情绪一点点放低，适合雨夜回忆、错过，以及屏幕前忽然安静下来的瞬间。",
      tags: ["钢琴独奏", "克制悲伤"],
      bpm: 72,
      durationHint: 96,
      audio: "audio/03-heartbreaking.mp3",
      trackTitle: "Heartbreaking",
      composer: "Kevin MacLeod",
      sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100208",
      accent: "#8aa4ff",
      accent2: "#c8b8ff",
    },
    {
      id: "comeback",
      custom: false,
      no: "04",
      title: "复仇逆袭",
      en: "COMEBACK",
      glyph: "逆",
      scene: "SCENE 04 · 黑化开大",
      mood: "驱动力 · 反击",
      description: "重铜管和打击乐在 7/4 拍里一路推进，像重新握紧的拳头。适合黑化、反击，把失去的东西一件件拿回来。",
      tags: ["重铜管", "压迫反击"],
      bpm: 155,
      durationHint: 165,
      audio: "audio/04-volatile-reaction.mp3",
      trackTitle: "Volatile Reaction",
      composer: "Kevin MacLeod",
      sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400039",
      accent: "#ffb02e",
      accent2: "#ff6438",
    },
    {
      id: "reveal",
      custom: false,
      no: "05",
      title: "悬疑反转",
      en: "THE REVEAL",
      glyph: "谜",
      scene: "SCENE 05 · 真相之前",
      mood: "紧张感 · 悬疑",
      description: "长笛、单簧管与弦乐贴着低音悄悄行进。适合录音曝光、身份揭晓，还有门被推开之前的那口呼吸。",
      tags: ["暗流弦乐", "悬疑行进"],
      bpm: 104,
      durationHint: 249,
      audio: "audio/05-river-of-io.mp3",
      trackTitle: "River of Io",
      composer: "Kevin MacLeod",
      sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600065",
      accent: "#58d9c9",
      accent2: "#7ca4ff",
    },
    {
      id: "bright",
      custom: false,
      no: "06",
      title: "热血燃点",
      en: "BURN BRIGHT",
      glyph: "燃",
      scene: "SCENE 06 · 逆风翻盘",
      mood: "高燃点 · 前进",
      description: "失真吉他、鼓组和合成器把气氛推到临界点。适合逆风翻盘、站上赛场，以及所有不服输的瞬间。",
      tags: ["失真吉他", "高燃推进"],
      bpm: 69,
      durationHint: 224,
      audio: "audio/06-take-the-lead.mp3",
      trackTitle: "Take the Lead",
      composer: "Kevin MacLeod",
      sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100695",
      accent: "#ffd35a",
      accent2: "#ff7b3c",
    },
  ];

  const CUSTOM_PALETTES = [
    { accent: "#c4a7ff", accent2: "#ff9c82" },
    { accent: "#8fd8c6", accent2: "#f6d27c" },
    { accent: "#ff9f7a", accent2: "#f5b8d0" },
    { accent: "#9fbcff", accent2: "#d9b8ff" },
  ];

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
    sceneGrid: $("sceneGrid"),
    sceneCount: $("sceneCount"),
    importBtn: $("importBtn"),
    fileInput: $("fileInput"),
    toast: $("toast"),
    audio: $("bgmAudio"),
    visualizer: $("visualizer"),
  };

  const state = {
    tracks: [],
    current: null,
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
    const savedVolume = window.localStorage.getItem("drama-bgm-volume");
    if (savedVolume !== null) {
      const parsed = Number(savedVolume);
      if (Number.isFinite(parsed)) state.volume = clamp(parsed / 100, 0, 1);
    }
  } catch (error) {
    /* localStorage can be unavailable in private mode; defaults are fine. */
  }

  if (state.volume === 0) state.muted = true;
  state.volumeBeforeMute = state.volume > 0 ? state.volume : 0.8;

  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  let mediaSource = null;
  let frequencyData = null;
  let audioGraphFailed = false;

  let cardMap = new Map();
  let seekActive = false;
  let toastTimer = null;
  let lastUiUpdate = 0;

  const reduceMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reduceMotion = Boolean(reduceMotionQuery && reduceMotionQuery.matches);

  const visual = {
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    bars: 84,
    levels: new Float32Array(84),
    colorA: parseHex(SCENES[0].accent),
    colorB: parseHex(SCENES[0].accent2),
  };

  /* ---------------------------------------------------------
     提示与主题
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

  function applyTheme(track) {
    const accent = track.accent || "#ff5a36";
    const accent2 = track.accent2 || "#ffb45c";
    els.player.style.setProperty("--accent", accent);
    els.player.style.setProperty("--accent-2", accent2);
    els.player.style.setProperty("--accent-soft", rgba(accent, 0.32));
    els.player.style.setProperty("--accent-glow", rgba(accent, 0.14));
    visual.colorA = parseHex(accent);
    visual.colorB = parseHex(accent2);
  }

  /* ---------------------------------------------------------
     音频输出
     --------------------------------------------------------- */

  function outputGain() {
    if (state.muted) return 0;
    return Math.pow(state.volume, 1.35);
  }

  function ensureAudio() {
    if (audioGraphFailed) return false;

    if (!audioCtx) {
      const AudioConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioConstructor) {
        audioGraphFailed = true;
        showToast("当前浏览器不支持 Web Audio，频谱将不可用");
        return false;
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
          els.audio.volume = state.muted ? 0 : state.volume;
          showToast("频谱不可用，但仍可正常播放 BGM");
        }
      } catch (error) {
        audioGraphFailed = true;
        showToast("音频引擎初始化失败，请刷新页面重试");
        return false;
      }
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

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

  function loadTrackSource(track) {
    state.loading = false;
    state.error = false;
    state.playToken += 1;

    try {
      els.audio.pause();
    } catch (error) {
      /* ignore */
    }

    if (els.audio.dataset.trackId !== track.id) {
      els.audio.dataset.trackId = track.id;
      els.audio.src = track.audio;
      try {
        els.audio.load();
      } catch (error) {
        state.error = true;
      }
    }

    try {
      els.audio.currentTime = 0;
    } catch (error) {
      /* metadata may not be ready yet */
    }
  }

  function playbackErrorMessage(error) {
    if (!error) return "BGM 加载失败，请检查网络后重试";
    if (error.name === "NotAllowedError") return "浏览器阻止了播放，请再点一次播放键";
    if (error.name === "NotSupportedError") return "这个音频格式无法播放，请换一个文件";
    if (error.name === "NotFoundError") return "找不到音频文件，请检查网络后重试";
    return "BGM 加载失败，请检查网络后重试";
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
    if (!state.current) return;
    if (!ensureAudio()) return;

    if (els.audio.dataset.trackId !== state.current.id || !els.audio.src) {
      loadTrackSource(state.current);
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
    if (!state.current) return;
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

  function selectTrack(track, autoplay) {
    if (!track) return;

    state.playToken += 1;
    state.isPlaying = false;
    state.loading = false;
    state.started = false;
    state.error = false;

    state.current = track;
    loadTrackSource(track);
    updateStageUI(track);
    updateStateUI();
    updateProgressUI();

    if (autoplay) startPlayback();
  }

  function handleTrackAction(track) {
    if (!track) return;

    if (!state.current || state.current.id !== track.id) {
      selectTrack(track, true);
      return;
    }

    if (state.isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function togglePlayPause() {
    if (!state.current) return;
    if (state.isPlaying) pausePlayback();
    else startPlayback();
  }

  function changeTrack(direction) {
    if (!state.tracks.length) return;
    const currentIndex = state.current ? state.tracks.findIndex((track) => track.id === state.current.id) : 0;
    const nextIndex = (currentIndex + direction + state.tracks.length) % state.tracks.length;
    const wasPlaying = state.isPlaying;
    selectTrack(state.tracks[nextIndex], wasPlaying);
  }

  function seekTo(ratio) {
    if (!state.current) return;
    const duration = els.audio.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    try {
      els.audio.currentTime = clamp(ratio, 0, 1) * Math.max(0, duration - 0.06);
    } catch (error) {
      return;
    }
    updateProgressUI();
  }

  /* ---------------------------------------------------------
     UI
     --------------------------------------------------------- */

  function restartClass(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function updateChips(track) {
    const chips = [];
    if (track.custom) {
      chips.push(["TYPE", track.fileType || "AUDIO"]);
      chips.push(["MODE", "LOOP"]);
      chips.push(["SOURCE", "LOCAL"]);
    } else {
      chips.push(["BPM", String(track.bpm)]);
      chips.push(["授权", "CC BY 4.0"]);
      (track.tags || []).forEach((tag) => chips.push(["", tag]));
    }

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

  function creditLink(text, href) {
    const link = document.createElement("a");
    link.textContent = text;
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function updateTrackCredit(track) {
    els.trackCredit.replaceChildren();

    if (track.custom) {
      els.trackCredit.textContent = "BGM · 本地导入音频 · 仅在你的浏览器中播放";
      return;
    }

    els.trackCredit.append(
      document.createTextNode("BGM · "),
      creditLink(`“${track.trackTitle}”`, track.sourceUrl),
      document.createTextNode(` — ${track.composer} · `),
      creditLink("CC BY 4.0", LICENSE_URL)
    );
  }

  function updateStageUI(track) {
    if (!track) return;

    const index = state.tracks.findIndex((item) => item.id === track.id);
    const total = state.tracks.length;

    applyTheme(track);
    els.player.classList.toggle("is-custom", Boolean(track.custom));
    els.nowIndex.textContent = `${String(Math.max(0, index) + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    els.playerMood.textContent = track.custom ? "本地导入" : track.mood;
    els.sceneKicker.textContent = track.scene || "MY SOUNDTRACK · 本地导入";
    els.trackTitle.textContent = track.title;
    els.trackDesc.textContent = track.description;
    els.trackTitle.title = track.custom && track.fileName ? track.fileName : "";
    els.discScene.textContent = track.custom ? "MY BGM" : `SCENE ${track.no || "??"}`;
    els.discGlyph.textContent = track.glyph || "♪";
    updateChips(track);
    updateTrackCredit(track);

    restartClass(els.trackTitle, "is-swapping");
    restartClass(els.trackDesc, "is-swapping");
  }

  function updateStateUI() {
    const playerState = state.isPlaying ? "playing" : state.started ? "paused" : "idle";
    els.player.dataset.state = playerState;

    const title = state.current ? state.current.title : "";
    const track = state.current;
    els.playToggle.setAttribute("aria-label", `${state.isPlaying ? "暂停" : "播放"}${title ? ` ${title}` : ""} BGM`);
    els.playToggle.setAttribute("title", state.isPlaying ? "暂停" : "播放");
    els.playToggle.setAttribute("aria-pressed", String(state.isPlaying));

    if (track) {
      if (state.error) {
        els.discStatus.textContent = "音频加载失败 · 点击重试";
      } else if (state.isPlaying && state.loading) {
        els.discStatus.textContent = track.custom ? "正在载入本地音乐…" : "正在载入 BGM…";
      } else if (state.isPlaying) {
        els.discStatus.textContent = track.custom
          ? "本地音乐 · 循环播放中"
          : `正在播放 · ${track.bpm} BPM · CC BY 4.0`;
      } else if (state.started) {
        els.discStatus.textContent = "已暂停 · 点击继续";
      } else {
        els.discStatus.textContent = track.custom ? "待播放 · 本地音乐，点击入戏" : "待播放 · 按下播放键入戏";
      }
    }

    document.title = state.isPlaying && track ? `▶ ${track.title} · 免费授权 BGM` : "免费授权 BGM · 短剧 BGM";
    updateCards();
  }

  function updateCards() {
    state.tracks.forEach((track) => {
      const card = cardMap.get(track.id);
      if (!card) return;

      const isCurrent = Boolean(state.current && state.current.id === track.id);
      const isPlaying = isCurrent && state.isPlaying;
      const isError = isCurrent && state.error;

      card.classList.toggle("is-current", isCurrent);
      card.classList.toggle("is-playing", isPlaying);

      const detail = track.custom ? "" : `（${track.trackTitle}）`;
      card.setAttribute("aria-label", `${isPlaying ? "暂停" : "播放"} ${track.title} BGM${detail}`);

      const stateLabel = card.querySelector(".card-state");
      if (stateLabel) {
        let label = "";
        if (isCurrent && isError) label = "加载失败";
        else if (isCurrent && isPlaying) label = "正在播放";
        else if (isCurrent && state.started) label = "已暂停";
        stateLabel.textContent = label;
      }
    });
  }

  function currentDuration() {
    const audioDuration = els.audio.duration;
    if (Number.isFinite(audioDuration) && audioDuration > 0) return audioDuration;
    return state.current && Number.isFinite(state.current.durationHint) ? state.current.durationHint : 0;
  }

  function updateProgressUI() {
    if (!state.current) return;

    const duration = currentDuration();
    const currentTime = Number.isFinite(els.audio.currentTime) ? els.audio.currentTime : 0;
    const elapsed = duration > 0 ? clamp(currentTime, 0, duration) : 0;
    const ratio = duration > 0 ? elapsed / duration : 0;

    if (!seekActive) {
      els.seek.value = String(Math.round(ratio * 1000));
      els.seek.style.setProperty("--fill", `${(ratio * 100).toFixed(2)}%`);
    }

    els.timeCurrent.textContent = formatTime(elapsed);
    els.timeLabel.textContent = `循环 / ${formatTime(duration)}`;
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
     场景卡片
     --------------------------------------------------------- */

  function createCard(track, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "scene-card";
    card.dataset.trackId = track.id;
    card.style.setProperty("--i", String(index));
    card.style.setProperty("--accent", track.accent || "#ff5a36");
    card.style.setProperty("--accent-2", track.accent2 || "#ffb45c");
    card.style.setProperty("--accent-soft", rgba(track.accent || "#ff5a36", 0.32));
    card.style.setProperty("--accent-glow", rgba(track.accent || "#ff5a36", 0.14));
    card.classList.toggle("is-custom", Boolean(track.custom));

    card.innerHTML = `
      <span class="card-glow" aria-hidden="true"></span>
      <span class="card-top">
        <span class="card-index"></span>
        <span class="card-en"></span>
        <span class="card-action">
          <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="card-play">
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

    card.querySelector(".card-index").textContent = track.custom ? "MY" : track.no;
    card.querySelector(".card-en").textContent = track.en || "LOCAL FILE";
    card.querySelector(".card-title").textContent = track.title;
    card.querySelector(".card-sub").textContent = track.custom
      ? "本地音乐 · 循环播放"
      : `${track.trackTitle} · ${track.tags[0] || ""}`;
    card.querySelector(".card-foot-main").textContent = track.custom ? "LOCAL" : `${track.bpm} BPM`;
    card.querySelector(".card-foot-sub").textContent = track.custom
      ? `${track.fileType || "AUDIO"} · MY BGM`
      : "CC BY 4.0";
    card.querySelector(".card-glyph").textContent = track.glyph || "♪";
    card.setAttribute("aria-label", `播放 ${track.title} BGM${track.custom ? "" : `（${track.trackTitle}）`}`);

    els.sceneGrid.appendChild(card);
    cardMap.set(track.id, card);
    return card;
  }

  function renderSceneCards() {
    els.sceneGrid.replaceChildren();
    cardMap = new Map();
    state.tracks.forEach((track, index) => createCard(track, index));
    updateTrackCounters();
  }

  function updateTrackCounters() {
    els.sceneCount.textContent = `${String(state.tracks.length).padStart(2, "0")} TRACKS`;
  }

  function handleImportedFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const audioFiles = files.filter(
      (file) => file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|oga|flac|webm|opus)$/i.test(file.name)
    );

    if (!audioFiles.length) {
      showToast("没有识别到音频文件，请选择 MP3 / WAV / M4A 等格式");
      els.fileInput.value = "";
      return;
    }

    if (!ensureAudio()) return;

    const customCount = state.tracks.filter((track) => track.custom).length;
    let firstImported = null;

    audioFiles.forEach((file, index) => {
      const extension = (file.name.split(".").pop() || "AUDIO").toUpperCase();
      const title = file.name.replace(/\.[^.]+$/, "").trim() || "本地 BGM";
      const palette = CUSTOM_PALETTES[(customCount + index) % CUSTOM_PALETTES.length];
      const url = URL.createObjectURL(file);

      const track = {
        id: `local-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
        custom: true,
        no: "MY",
        title,
        fileName: file.name,
        fileType: extension,
        scene: "MY SOUNDTRACK · 本地导入",
        mood: "本地音乐 · 自定义",
        description: `你导入的本地 ${extension} 音频，循环播放。文件只保存在当前浏览器里，不会上传。`,
        tags: ["本地音乐", "循环播放"],
        glyph: "♪",
        accent: palette.accent,
        accent2: palette.accent2,
        audio: url,
        bpm: null,
        durationHint: 0,
      };

      state.tracks.push(track);
      createCard(track, state.tracks.length - 1);
      if (!firstImported) firstImported = track;
    });

    updateTrackCounters();
    if (firstImported) {
      selectTrack(firstImported, true);
      showToast(`已导入 ${audioFiles.length} 首本地 BGM，正在播放`);
    }
    els.fileInput.value = "";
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

    if (analyser && active) {
      analyser.getByteFrequencyData(frequencyData);
    }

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
      window.localStorage.setItem("drama-bgm-volume", String(Math.round(state.volume * 100)));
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
      changeTrack(event.key === "ArrowRight" ? 1 : -1);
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

    els.sceneGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".scene-card");
      if (!card) return;
      const track = state.tracks.find((item) => item.id === card.dataset.trackId);
      if (track) handleTrackAction(track);
    });

    els.importBtn.addEventListener("click", () => {
      ensureAudio();
      els.fileInput.click();
    });

    els.fileInput.addEventListener("change", () => {
      handleImportedFiles(els.fileInput.files);
    });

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
      els.timeCurrent.textContent = formatTime(ratio * currentDuration());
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
      if (!state.current) return;
      state.isPlaying = false;
      state.loading = false;
      state.error = true;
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
      state.tracks.forEach((track) => {
        if (track.custom && track.audio) URL.revokeObjectURL(track.audio);
      });
    });
  }

  /* ---------------------------------------------------------
     循环刷新
     --------------------------------------------------------- */

  function frame(now) {
    drawVisualizer(now || performance.now());
    if (now - lastUiUpdate > 90) {
      lastUiUpdate = now;
      updateProgressUI();
    }
    window.requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------
     启动
     --------------------------------------------------------- */

  function init() {
    state.tracks = SCENES.slice();
    state.current = state.tracks[0];
    state.started = false;

    renderSceneCards();
    bindEvents();
    loadTrackSource(state.current);
    updateStageUI(state.current);
    updateStateUI();
    updateVolumeUI();
    updateProgressUI();
    resizeVisualizer();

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
