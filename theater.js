/* =========================================================
   短剧 BGM 放映厅（曲风版）
   七首内置曲目：每首仅循环前 30 秒
   播放 / 切歌 / 进度 / 音量
   曲目切换时同步更换主题文本、竖排英文、配色与背景图。
   ========================================================= */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const pad2 = (value) => String(value).padStart(2, "0");

  /* 每首曲目只循环播放前 30 秒（不足 30 秒的整首循环） */
  const PREVIEW_SECONDS = 30;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const rounded = Math.floor(seconds);
    return `${pad2(Math.floor(rounded / 60))}:${pad2(rounded % 60)}`;
  };

  const hexToRgba = (hex, alpha) => {
    const clean = String(hex || "").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((char) => char + char).join("") : clean;
    const int = Number.parseInt(full, 16);
    if (!Number.isFinite(int)) return `rgba(255, 82, 48, ${alpha})`;
    return `rgba(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}, ${alpha})`;
  };

  const shadeHex = (hex, factor) => {
    const clean = String(hex || "").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((char) => char + char).join("") : clean;
    const int = Number.parseInt(full, 16);
    if (!Number.isFinite(int)) return "rgb(160, 42, 22)";
    const red = Math.round((((int >> 16) & 255) * factor));
    const green = Math.round((((int >> 8) & 255) * factor));
    const blue = Math.round(((int & 255) * factor));
    return `rgb(${red}, ${green}, ${blue})`;
  };

  const mixHex = (hex, target, amount) => {
    const parse = (value) => {
      const clean = String(value || "").replace("#", "");
      const full = clean.length === 3 ? clean.split("").map((char) => char + char).join("") : clean;
      const int = Number.parseInt(full, 16);
      if (!Number.isFinite(int)) return [255, 82, 48];
      return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
    };
    const from = parse(hex);
    const to = parse(target);
    const channel = (index) => Math.round(from[index] + (to[index] - from[index]) * amount);
    return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
  };

  /* ---------------------------------------------------------
     曲目数据：曲风 / 主题文本 / 配色 / 背景图
     --------------------------------------------------------- */

  const TRACKS = [
    {
      id: "destroy",
      title: "DESTROY",
      en: "DESTROY",
      word: "毁灭",
      genre: "史诗压迫",
      genreEn: "EPIC OPPRESSION",
      tagline: "世界先碎，主角后到。",
      desc: "低频像地壳在移位，铜管一层层压上来。反派真正登场的那一刻，连空气都是道具。",
      tags: ["压迫感", "反派登场", "重低音"],
      accent: "#ff5230",
      accent2: "#ffb45c",
      bg: "assets/genres/destroy-bg.jpg",
      thumb: "assets/genres/destroy-thumb.jpg",
      src: "audio/destroy.mp3",
      credit: "DESTROY毁灭.mp3",
      duration: 134.82,
    },
    {
      id: "cage",
      title: "囚笼",
      en: "THE CAGE",
      word: "囚笼",
      genre: "暗黑悬疑",
      genreEn: "DARK SUSPENSE",
      tagline: "门锁落下，比台词更响。",
      desc: "冷光、走廊、看不见的监视。真相被锁住的时候，连呼吸都要放轻。",
      tags: ["悬疑", "压抑", "冷色调"],
      accent: "#7f97ff",
      accent2: "#c3b4ff",
      bg: "assets/genres/cage-bg.jpg",
      thumb: "assets/genres/cage-thumb.jpg",
      src: "audio/cage.mp3",
      credit: "囚笼.mp3",
      duration: 73.74,
    },
    {
      id: "red-alert",
      title: "RED ALERT",
      en: "RED ALERT",
      word: "警戒",
      genre: "电子警戒",
      genreEn: "ELECTRO ALERT",
      tagline: "红色亮起，全场只剩心跳。",
      desc: "电子脉冲高频逼近，像倒计时贴着耳朵跳。适合追逃、反转前夜、系统崩坏的瞬间。",
      tags: ["电子", "紧迫", "追击"],
      accent: "#ff3357",
      accent2: "#3fe6d8",
      bg: "assets/genres/red-alert-bg.jpg",
      thumb: "assets/genres/red-alert-thumb.jpg",
      src: "audio/red-alert.mp3",
      credit: "RED ALERT.mp3",
      duration: 14.16,
    },
    {
      id: "judgment",
      title: "审判时刻",
      en: "JUDGMENT",
      word: "审判",
      genre: "仪式审判",
      genreEn: "RITUAL JUDGMENT",
      tagline: "天平落下的那一下，所有人都要回答。",
      desc: "庄严的仪式感一寸寸推上来，像宣判前最后的静默。适合对质、揭穿身份、当众审判。",
      tags: ["庄严", "对峙", "宣判"],
      accent: "#ffc76e",
      accent2: "#b98cff",
      bg: "assets/genres/judgment-bg.jpg",
      thumb: "assets/genres/judgment-thumb.jpg",
      src: "audio/judgment.mp3",
      credit: "审判时刻.mp3",
      duration: 134.4,
    },
    {
      id: "settlement",
      title: "结算画面",
      en: "RESULT",
      word: "结算",
      genre: "街机结算",
      genreEn: "ARCADE RESULT",
      tagline: "这一局结束，下一局马上开始。",
      desc: "轻快、带点像素味的小品，像成绩单翻页那一声。适合打脸爽点收尾、翻盘过场。",
      tags: ["轻快", "爽点", "过场"],
      accent: "#4ceec6",
      accent2: "#ffd166",
      bg: "assets/genres/settlement-bg.jpg",
      thumb: "assets/genres/settlement-thumb.jpg",
      src: "audio/settlement.mp3",
      credit: "结算画面.mp3",
      duration: 115.02,
    },
    {
      id: "life-goes-on",
      title: "Life Goes On",
      en: "LIFE GOES ON",
      word: "继续",
      genre: "温柔生活",
      genreEn: "SLICE OF LIGHT",
      tagline: "灯还亮着，日子就还得往下走。",
      desc: "暖调、松弛，像午后浮在光里的灰尘。和解、日常、留白式的结尾，都能交给它。",
      tags: ["治愈", "日常", "留白"],
      accent: "#ffab72",
      accent2: "#ffe0b0",
      bg: "assets/genres/life-goes-on-bg.jpg",
      thumb: "assets/genres/life-goes-on-thumb.jpg",
      src: "audio/life-goes-on.mp3",
      credit: "Life Goes On.mp3",
      duration: 161.88,
    },
    {
      id: "life-struggle",
      title: "Life Struggle",
      en: "LIFE STRUGGLE",
      word: "挣扎",
      genre: "雨夜逆袭",
      genreEn: "RAINY ANTHEM",
      tagline: "雨还没停，脚步已经先动了。",
      desc: "情绪一点点堆到燃点，副歌像把伞收起来走进雨里。适合底层挣扎、绝地反击、逆风翻盘。",
      tags: ["热血", "逆境", "逆袭"],
      accent: "#ffb03a",
      accent2: "#4fd8c8",
      bg: "assets/genres/life-struggle-bg.jpg",
      thumb: "assets/genres/life-struggle-thumb.jpg",
      src: "audio/life-struggle.mp3",
      credit: "Life Struggle.mp3",
      duration: 288.13,
    },
  ];

  const TOTAL = TRACKS.length;

  const els = {
    stage: $("stage"),
    stageArt: $("stageArt"),
    artA: $("artA"),
    artB: $("artB"),
    bgA: $("bgA"),
    bgB: $("bgB"),
    cueNo: $("cueNo"),
    cueGenre: $("cueGenre"),
    cueEn: $("cueEn"),
    stageChip: $("stageChip"),
    stageDur: $("stageDur"),
    stageWord: $("stageWord"),
    stageEn: $("stageEn"),
    stageHint: $("stageHint"),
    stageKicker: $("stageKicker"),
    stageState: $("stageState"),
    stageTitle: $("stageTitle"),
    stageGenre: $("stageGenre"),
    stageTagline: $("stageTagline"),
    stageDesc: $("stageDesc"),
    stageTags: $("stageTags"),
    heroWatermark: $("heroWatermark"),
    trackTabs: $("trackTabs"),
    captionLeft: $("captionLeft"),
    captionRight: $("captionRight"),
    playBtn: $("playBtn"),
    prevBtn: $("prevBtn"),
    nextBtn: $("nextBtn"),
    seek: $("seek"),
    curTime: $("curTime"),
    endTime: $("endTime"),
    muteBtn: $("muteBtn"),
    volume: $("volume"),
    volumeNum: $("volumeNum"),
    startBtn: $("startBtn"),
    startBtnText: $("startBtnText"),
    transportNote: $("transportNote"),
    trackGrid: $("trackGrid"),
    mini: $("mini"),
    miniArt: $("miniArt"),
    miniTitle: $("miniTitle"),
    miniGenre: $("miniGenre"),
    miniPlay: $("miniPlay"),
    miniNext: $("miniNext"),
    miniFill: $("miniFill"),
    audio: $("audio"),
    toast: $("toast"),
  };

  const state = {
    index: 0,
    playing: false,
    started: false,
    error: false,
    loading: false,
    volume: 0.8,
    muted: false,
    volumeBeforeMute: 0.8,
    seeking: false,
    token: 0,
  };

  const cardEls = new Map();
  const tabEls = new Map();
  let stopBtn = null;
  let toastTimer = null;
  let progressRaf = null;
  let audioCtx = null;
  let gainNode = null;
  let useWebAudio = false;
  let mediaSource = null;

  /* ---------------------------------------------------------
     存储
     --------------------------------------------------------- */

  const STORE_VOLUME = "drama-bgm-theater-volume";

  try {
    const savedVolume = window.localStorage.getItem(STORE_VOLUME);
    if (savedVolume !== null) {
      const parsed = Number(savedVolume);
      if (Number.isFinite(parsed)) state.volume = clamp(parsed / 100, 0, 1);
    }
  } catch (error) {
    /* storage unavailable */
  }

  if (state.volume === 0) state.muted = true;
  state.volumeBeforeMute = state.volume > 0 ? state.volume : 0.8;

  function persistSettings() {
    try {
      window.localStorage.setItem(STORE_VOLUME, String(Math.round(state.volume * 100)));
    } catch (error) {
      /* storage unavailable */
    }
  }

  /* ---------------------------------------------------------
     小工具
     --------------------------------------------------------- */

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
      toastTimer = null;
    }, 3000);
  }

  function restartClass(element, className) {
    if (!element) return;
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function setText(element, text) {
    if (element && element.textContent !== text) element.textContent = text;
  }

  /* ---------------------------------------------------------
     30 秒循环预览
     --------------------------------------------------------- */

  function previewSecondsOf(track) {
    const length = Number.isFinite(track && track.duration) && track.duration > 0 ? track.duration : PREVIEW_SECONDS;
    return Math.min(PREVIEW_SECONDS, length);
  }

  function previewLimit() {
    const track = TRACKS[state.index];
    const duration = Number.isFinite(els.audio.duration) && els.audio.duration > 0 ? els.audio.duration : track.duration;
    if (!Number.isFinite(duration) || duration <= 0) return PREVIEW_SECONDS;
    return Math.min(PREVIEW_SECONDS, duration);
  }

  function enforcePreviewLoop() {
    if (!state.playing || state.seeking) return;
    const limit = previewLimit();
    if (!Number.isFinite(limit) || limit <= 0) return;
    if (els.audio.currentTime >= limit - 0.04) {
      try {
        els.audio.currentTime = 0;
      } catch (error) {
        /* metadata may still be loading */
      }
    }
  }

  /* 双层图片交叉淡入，避免切换背景时闪白 */
  function createSwitcher(layers, defaultUrl) {
    let active = layers.find((layer) => layer.classList.contains("is-on")) || layers[0];
    active.dataset.url = defaultUrl;

    return (url) => {
      if (!url) return;
      if (active.dataset.url === url) return;
      const next = active === layers[0] ? layers[1] : layers[0];
      if (next.dataset.url === url && next.classList.contains("is-on")) {
        active.classList.remove("is-on");
        active = next;
        return;
      }

      const commit = () => {
        if (next.dataset.url !== url) return;
        next.classList.add("is-on");
        if (active !== next) active.classList.remove("is-on");
        active = next;
      };

      next.dataset.url = url;
      if (next.getAttribute("src") === url && next.complete && next.naturalWidth > 0) {
        commit();
        return;
      }

      next.addEventListener("load", commit, { once: true });
      next.addEventListener("error", commit, { once: true });
      next.src = url;
    };
  }

  const swapBackdrop = createSwitcher([els.bgA, els.bgB], TRACKS[0].bg);
  const swapCover = createSwitcher([els.artA, els.artB], TRACKS[0].bg);

  function preloadAround(index) {
    [index + 1, index - 1].forEach((offset) => {
      const track = TRACKS[(offset + TOTAL) % TOTAL];
      const image = new Image();
      image.decoding = "async";
      image.src = track.bg;
    });
  }

  function renderTheme(track, index) {
    const accentSoft = hexToRgba(track.accent, 0.3);
    const accentGlow = hexToRgba(track.accent, 0.15);
    const root = document.body;

    root.style.setProperty("--accent", track.accent);
    root.style.setProperty("--accent-2", track.accent2);
    root.style.setProperty("--accent-deep", shadeHex(track.accent, 0.56));
    root.style.setProperty("--accent-light", mixHex(track.accent, "#fff3e2", 0.34));
    root.style.setProperty("--accent-soft", accentSoft);
    root.style.setProperty("--accent-glow", accentGlow);
    root.dataset.theme = track.id;

    swapBackdrop(track.bg);
    swapCover(track.bg);

    setText(els.cueNo, pad2(index + 1));
    setText(els.cueGenre, track.genre);
    setText(els.cueEn, track.genreEn);

    setText(els.stageChip, `曲风 ${pad2(index + 1)} · ${track.genre}`);
    setText(els.stageDur, formatTime(previewSecondsOf(track)));
    setText(els.stageWord, track.word);
    setText(els.stageEn, track.en);
    setText(els.stageHint, `点击播放 · 循环前 ${Math.round(previewSecondsOf(track))} 秒`);
    setText(els.stageKicker, `NOW IN THEATER · ${pad2(index + 1)} / ${pad2(TOTAL)}`);
    setText(els.stageTitle, track.title);
    setText(els.stageGenre, `${track.genre} · ${track.genreEn}`);
    setText(els.stageTagline, track.tagline);
    setText(els.stageDesc, track.desc);
    setText(els.captionRight, `${pad2(index + 1)} / ${pad2(TOTAL)} · ${track.genreEn}`);
    setText(els.heroWatermark, track.word);
    restartClass(els.heroWatermark, "is-swapping");

    if (els.stageTags) {
      els.stageTags.replaceChildren();
      track.tags.forEach((tag) => {
        const item = document.createElement("li");
        item.textContent = tag;
        els.stageTags.appendChild(item);
      });
    }

    setText(els.miniTitle, track.title);
    setText(els.miniGenre, `${track.genre} · ${track.genreEn}`);
    setText(els.transportNote, `内置音频 · ${track.credit} · 每首仅循环前 ${Math.round(previewSecondsOf(track))} 秒，不会上传任何文件。`);
    els.miniArt.src = track.thumb;

    restartClass(els.stageWord, "is-swapping");
    restartClass(els.stageEn, "is-swapping");
    restartClass(els.stageTitle, "is-swapping");
    restartClass(els.stageTagline, "is-swapping");
    restartClass(els.stageDesc, "is-swapping");
    restartClass(els.stageGenre, "is-swapping");

    els.stageTitle.title = `${track.title} · ${track.credit}`;
    updateMediaSession(track);
    updateDocumentTitle();
  }

  function updateDocumentTitle() {
    const track = TRACKS[state.index];
    document.title = state.playing
      ? `▶ ${track.title} · 短剧 BGM 放映厅`
      : "短剧 BGM 放映厅 · 七种曲风 30 秒循环";
  }

  function updateMediaSession(track) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: `${track.title} · ${track.word}`,
        artist: `${track.genre} · 短剧 BGM 放映厅`,
        album: "BGM 放映厅 · 曲风版",
        artwork: [{ src: track.thumb, sizes: "720x450", type: "image/jpeg" }],
      });
    } catch (error) {
      /* MediaMetadata unsupported */
    }
  }

  /* ---------------------------------------------------------
     卡片
     --------------------------------------------------------- */

  function buildCards() {
    els.trackGrid.replaceChildren();
    cardEls.clear();

    TRACKS.forEach((track, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "track-card";
      card.dataset.trackId = track.id;
      card.style.setProperty("--accent", track.accent);
      card.style.setProperty("--accent-2", track.accent2);
      card.style.setProperty("--accent-soft", hexToRgba(track.accent, 0.3));
      card.style.setProperty("--accent-glow", hexToRgba(track.accent, 0.15));

      card.innerHTML = `
        <img class="track-card__bg" alt="" loading="lazy" decoding="async">
        <span class="track-card__scrim" aria-hidden="true"></span>
        <span class="track-card__top">
          <span class="track-card__no"></span>
          <span class="track-card__genre"></span>
        </span>
        <span class="track-card__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span class="track-card__body">
          <span class="track-card__title"></span>
          <span class="track-card__tagline"></span>
        </span>
        <span class="track-card__foot">
          <span class="track-card__en"></span>
          <span class="track-card__dur"></span>
          <span class="track-card__play" aria-hidden="true">
            <svg class="icon-play" viewBox="0 0 24 24"><path d="M8 5.3v13.4L19 12 8 5.3Z"/></svg>
            <svg class="icon-pause" viewBox="0 0 24 24"><rect x="7" y="5" width="3.6" height="14" rx="1.8"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.8"/></svg>
          </span>
        </span>
      `;

      card.querySelector(".track-card__bg").src = track.thumb;
      card.querySelector(".track-card__no").textContent = pad2(index + 1);
      card.querySelector(".track-card__genre").textContent = track.genre;
      card.querySelector(".track-card__title").textContent = track.title;
      card.querySelector(".track-card__tagline").textContent = track.tagline;
      card.querySelector(".track-card__en").textContent = track.genreEn;
      card.querySelector(".track-card__dur").textContent = formatTime(previewSecondsOf(track));

      els.trackGrid.appendChild(card);
      cardEls.set(track.id, card);
    });
  }

  function updateCards() {
    TRACKS.forEach((track, index) => {
      const card = cardEls.get(track.id);
      if (!card) return;
      const isCurrent = index === state.index;
      const isPlaying = isCurrent && state.playing;
      card.classList.toggle("is-current", isCurrent);
      card.classList.toggle("is-playing", isPlaying);
      card.setAttribute(
        "aria-label",
        `${isPlaying ? "暂停" : "播放"}「${track.title}」· ${track.genre} 曲风`,
      );
      card.setAttribute("aria-pressed", String(isPlaying));
    });
  }

  /* ---------------------------------------------------------
     顶部 7 个曲目按钮 + 停止按钮
     --------------------------------------------------------- */

  function buildTabs() {
    if (!els.trackTabs) return;
    els.trackTabs.replaceChildren();
    tabEls.clear();
    stopBtn = null;

    TRACKS.forEach((track, index) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "track-tab";
      tab.dataset.trackId = track.id;
      tab.style.setProperty("--accent", track.accent);
      tab.style.setProperty("--accent-2", track.accent2);
      tab.style.setProperty("--accent-soft", hexToRgba(track.accent, 0.3));
      tab.style.setProperty("--accent-glow", hexToRgba(track.accent, 0.15));

      tab.innerHTML = `
        <span class="track-tab__no"></span>
        <span class="track-tab__name"></span>
        <span class="track-tab__genre"></span>
        <span class="track-tab__icon" aria-hidden="true">
          <svg class="icon-play" viewBox="0 0 24 24"><path d="M8 5.3v13.4L19 12 8 5.3Z"/></svg>
          <svg class="icon-pause" viewBox="0 0 24 24"><rect x="7" y="5" width="3.6" height="14" rx="1.8"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.8"/></svg>
        </span>
      `;

      tab.querySelector(".track-tab__no").textContent = pad2(index + 1);
      tab.querySelector(".track-tab__name").textContent = track.title;
      tab.querySelector(".track-tab__genre").textContent = track.genre;
      tab.title = `${track.title} · ${track.genre} · 循环前 ${Math.round(previewSecondsOf(track))} 秒`;

      els.trackTabs.appendChild(tab);
      tabEls.set(track.id, tab);
    });

    stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.className = "track-tab track-tab--stop";
    stopBtn.dataset.stop = "1";
    stopBtn.disabled = true;
    stopBtn.innerHTML = `
      <span class="track-tab__no">STOP</span>
      <span class="track-tab__name">停止播放</span>
      <span class="track-tab__genre">回到 00:00</span>
      <span class="track-tab__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.6"/></svg>
      </span>
    `;
    stopBtn.setAttribute("aria-label", "停止播放并回到待机");
    stopBtn.title = "停止播放";
    els.trackTabs.appendChild(stopBtn);
  }

  function updateTabs() {
    TRACKS.forEach((track, index) => {
      const tab = tabEls.get(track.id);
      if (!tab) return;
      const isCurrent = index === state.index;
      const isPlaying = isCurrent && state.playing;
      tab.classList.toggle("is-current", isCurrent);
      tab.classList.toggle("is-playing", isPlaying);
      tab.setAttribute("aria-pressed", String(isPlaying));
      tab.setAttribute("aria-label", `${isPlaying ? "暂停" : "播放"}「${track.title}」· ${track.genre}`);
    });

    if (stopBtn) {
      stopBtn.disabled = !state.started;
      stopBtn.classList.toggle("is-active", state.started && !state.playing);
    }
  }

  function stopPlayback() {
    if (!state.started) return;
    state.token += 1;
    state.playing = false;
    state.loading = false;
    state.error = false;
    state.started = false;
    stopProgressLoop();
    try {
      els.audio.pause();
      els.audio.currentTime = 0;
    } catch (error) {
      /* ignore */
    }
    updatePlayUI();
    updateProgress();
    showToast("已停止播放 · 顶部保持当前曲风，可重新选曲");
  }

  /* ---------------------------------------------------------
     播放状态 UI
     --------------------------------------------------------- */

  function stageStateName() {
    if (state.error) return "error";
    if (state.playing) return "playing";
    if (state.started) return "paused";
    return "idle";
  }

  function updatePlayUI() {
    const track = TRACKS[state.index];
    const stageState = stageStateName();

    els.stage.dataset.state = stageState;
    document.body.classList.toggle("is-playing", state.playing);
    document.body.classList.toggle("is-started", state.started);
    els.mini.dataset.state = state.playing ? "playing" : "paused";

    const stateText = {
      idle: "待机",
      playing: state.loading ? "缓冲中" : "播放中",
      paused: "已暂停",
      error: "加载失败",
    };
    setText(els.stageState, stateText[stageState]);

    const action = state.playing ? "暂停" : "播放";
    els.playBtn.setAttribute("aria-label", `${action} ${track.title}`);
    els.playBtn.setAttribute("title", `${action} ${track.title}`);
    els.playBtn.setAttribute("aria-pressed", String(state.playing));

    els.miniPlay.setAttribute("aria-label", `${action} ${track.title}`);

    if (state.playing) {
      setText(els.startBtnText, "暂停放映");
    } else if (state.started) {
      setText(els.startBtnText, "继续放映");
    } else {
      setText(els.startBtnText, "开始放映");
    }

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.playbackState = state.playing ? "playing" : state.started ? "paused" : "none";
      } catch (error) {
        /* ignore */
      }
    }

    updateCards();
    updateTabs();
    updateDocumentTitle();
  }

  function updateProgress() {
    if (state.seeking) return;
    const audio = els.audio;
    const duration = previewLimit();
    const current = Number.isFinite(audio.currentTime) && audio.currentTime > 0 ? audio.currentTime : 0;
    const elapsed = clamp(current, 0, duration);
    const ratio = duration > 0 ? elapsed / duration : 0;
    const percent = `${(ratio * 100).toFixed(2)}%`;

    if (!state.seeking) {
      els.seek.value = String(Math.round(ratio * 1000));
      els.seek.style.setProperty("--fill", percent);
      els.miniFill.style.width = percent;
    }

    setText(els.curTime, formatTime(elapsed));
    setText(els.endTime, formatTime(duration));
    els.seek.disabled = !els.audio.src;
    els.seek.setAttribute("aria-valuetext", `${formatTime(elapsed)} / ${formatTime(duration)}（前 30 秒循环）`);
  }

  function updateVolumeUI() {
    const percent = Math.round(state.volume * 100);
    els.volume.value = String(percent);
    els.volume.style.setProperty("--fill", `${percent}%`);
    setText(els.volumeNum, String(percent));
    els.muteBtn.classList.toggle("is-muted", state.muted);
    els.muteBtn.setAttribute("aria-label", state.muted ? "取消静音" : "静音");
    els.muteBtn.setAttribute("aria-pressed", String(state.muted));
  }

  /* ---------------------------------------------------------
     音频输出（WebAudio 音量控制，iOS 也有效）
     --------------------------------------------------------- */

  function gainValue() {
    if (state.muted) return 0;
    return Math.pow(state.volume, 1.35);
  }

  function ensureAudioGraph() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return;
    }

    const AudioConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioConstructor) return;

    try {
      audioCtx = new AudioConstructor();
      gainNode = audioCtx.createGain();
      gainNode.gain.value = gainValue();
      mediaSource = audioCtx.createMediaElementSource(els.audio);
      mediaSource.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      els.audio.volume = 1;
      useWebAudio = true;
    } catch (error) {
      audioCtx = null;
      gainNode = null;
      useWebAudio = false;
    }

    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function applyVolume() {
    const value = gainValue();
    if (useWebAudio && gainNode && audioCtx) {
      try {
        gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
        gainNode.gain.setTargetAtTime(value, audioCtx.currentTime, 0.025);
      } catch (error) {
        gainNode.gain.value = value;
      }
      els.audio.volume = 1;
      return;
    }
    els.audio.volume = state.muted ? 0 : state.volume;
  }

  /* ---------------------------------------------------------
     播放控制
     --------------------------------------------------------- */

  function sourceMatches(track) {
    return els.audio.dataset.trackId === track.id;
  }

  function loadSource(track) {
    els.audio.pause();
    els.audio.dataset.trackId = track.id;
    els.audio.src = track.src;
    els.audio.load();
  }

  function startProgressLoop() {
    if (progressRaf !== null) return;
    const tick = () => {
      enforcePreviewLoop();
      updateProgress();
      progressRaf = window.requestAnimationFrame(tick);
    };
    progressRaf = window.requestAnimationFrame(tick);
  }

  function stopProgressLoop() {
    if (progressRaf !== null) {
      window.cancelAnimationFrame(progressRaf);
      progressRaf = null;
    }
  }

  function play() {
    const track = TRACKS[state.index];
    ensureAudioGraph();

    if (!sourceMatches(track)) {
      loadSource(track);
      state.started = false;
    }

    const audio = els.audio;
    const limit = previewLimit();

    if (state.error || audio.error) {
      loadSource(track);
      state.error = false;
    }

    if (audio.currentTime >= limit - 0.08) {
      try {
        audio.currentTime = 0;
      } catch (error) {
        /* ignore */
      }
    }

    state.started = true;
    state.playing = true;
    state.loading = true;
    state.error = false;
    state.token += 1;
    const token = state.token;

    showMini();
    updatePlayUI();
    updateProgress();
    startProgressLoop();
    preloadAround(state.index);

    let promise;
    try {
      promise = audio.play();
    } catch (error) {
      handlePlaybackFailure(token, error);
      return;
    }

    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          if (token !== state.token) return;
          state.loading = false;
          state.playing = true;
          updatePlayUI();
          updateProgress();
        })
        .catch((error) => handlePlaybackFailure(token, error));
    }
  }

  function pause() {
    state.playing = false;
    state.token += 1;
    stopProgressLoop();
    try {
      els.audio.pause();
    } catch (error) {
      /* ignore */
    }
    updatePlayUI();
    updateProgress();
  }

  function togglePlay() {
    if (state.playing) pause();
    else play();
  }

  function handlePlaybackFailure(token, error) {
    if (token !== state.token) return;
    state.playing = false;
    state.loading = false;
    stopProgressLoop();
    if (error && error.name === "AbortError") {
      updatePlayUI();
      return;
    }
    state.error = true;
    updatePlayUI();
    showToast(
      error && error.name === "NotAllowedError"
        ? "浏览器阻止了自动播放，请再点一次播放按钮"
        : "音频加载失败，请刷新页面重试",
    );
  }

  function selectTrack(index, autoplay) {
    const nextIndex = ((index % TOTAL) + TOTAL) % TOTAL;
    const sameTrack = nextIndex === state.index && sourceMatches(TRACKS[nextIndex]);

    if (sameTrack && autoplay) {
      play();
      return;
    }

    if (state.playing) {
      state.playing = false;
      state.token += 1;
      stopProgressLoop();
      try {
        els.audio.pause();
      } catch (error) {
        /* ignore */
      }
    }

    state.index = nextIndex;
    state.started = false;
    state.error = false;
    state.loading = false;

    if (sourceMatches(TRACKS[nextIndex])) {
      try {
        els.audio.currentTime = 0;
      } catch (error) {
        /* ignore */
      }
    } else {
      loadSource(TRACKS[nextIndex]);
    }

    renderTheme(TRACKS[nextIndex], nextIndex);
    updatePlayUI();
    updateProgress();
    showMini();

    if (autoplay) {
      play();
    }
  }

  function step(direction, autoplay) {
    selectTrack(state.index + direction, autoplay !== false);
  }

  function showMini() {
    if (!document.body.classList.contains("has-mini")) {
      document.body.classList.add("has-mini");
    }
    els.mini.classList.add("is-visible");
  }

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
    persistSettings();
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
    persistSettings();
  }

  function seekTo(ratio) {
    const limit = previewLimit();
    if (!Number.isFinite(limit) || limit <= 0) return;
    const target = clamp(ratio, 0, 1) * Math.max(0, limit - 0.05);
    try {
      els.audio.currentTime = target;
    } catch (error) {
      return;
    }
    updateProgress();
  }

  /* ---------------------------------------------------------
     事件绑定
     --------------------------------------------------------- */

  function handleEnded() {
    if (!state.playing) {
      state.started = true;
      updatePlayUI();
      updateProgress();
      return;
    }

    /* 30 秒预览循环：播完（短曲）从头继续 */
    try {
      els.audio.currentTime = 0;
    } catch (error) {
      return;
    }
    const promise = els.audio.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        state.playing = false;
        stopProgressLoop();
        updatePlayUI();
      });
    }
  }

  function bindEvents() {
    els.playBtn.addEventListener("click", () => {
      ensureAudioGraph();
      togglePlay();
    });

    els.startBtn.addEventListener("click", () => {
      ensureAudioGraph();
      togglePlay();
    });

    els.prevBtn.addEventListener("click", () => {
      ensureAudioGraph();
      step(-1, true);
    });

    els.nextBtn.addEventListener("click", () => {
      ensureAudioGraph();
      step(1, true);
    });

    els.miniPlay.addEventListener("click", () => {
      ensureAudioGraph();
      togglePlay();
    });

    els.miniNext.addEventListener("click", () => {
      ensureAudioGraph();
      step(1, true);
    });

    els.trackGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".track-card");
      if (!card) return;
      const index = TRACKS.findIndex((track) => track.id === card.dataset.trackId);
      if (index < 0) return;
      ensureAudioGraph();
      if (index === state.index) {
        togglePlay();
      } else {
        selectTrack(index, true);
      }
    });

    els.trackTabs.addEventListener("click", (event) => {
      const tab = event.target.closest(".track-tab");
      if (!tab) return;
      ensureAudioGraph();
      if (tab.dataset.stop === "1") {
        stopPlayback();
        return;
      }
      const index = TRACKS.findIndex((track) => track.id === tab.dataset.trackId);
      if (index < 0) return;
      if (index === state.index) {
        togglePlay();
      } else {
        selectTrack(index, true);
      }
    });

    els.muteBtn.addEventListener("click", toggleMute);

    els.volume.addEventListener("input", () => {
      setVolume(Number(els.volume.value) / 100);
    });

    els.seek.addEventListener("pointerdown", () => {
      state.seeking = true;
    });

    els.seek.addEventListener("keydown", () => {
      state.seeking = true;
    });

    els.seek.addEventListener("input", () => {
      state.seeking = true;
      const ratio = Number(els.seek.value) / 1000;
      els.seek.style.setProperty("--fill", `${(ratio * 100).toFixed(2)}%`);
    });

    els.seek.addEventListener("change", () => {
      seekTo(Number(els.seek.value) / 1000);
      state.seeking = false;
      updateProgress();
    });

    window.addEventListener("pointerup", () => {
      if (!state.seeking) return;
      window.setTimeout(() => {
        if (!state.seeking) return;
        state.seeking = false;
        seekTo(Number(els.seek.value) / 1000);
        updateProgress();
      }, 60);
    });

    els.audio.addEventListener("loadedmetadata", () => {
      setText(els.stageDur, formatTime(previewLimit()));
      updateProgress();
    });

    els.audio.addEventListener("durationchange", updateProgress);

    els.audio.addEventListener("timeupdate", enforcePreviewLoop);

    els.audio.addEventListener("playing", () => {
      state.loading = false;
      state.error = false;
      state.playing = true;
      updatePlayUI();
      updateProgress();
    });

    els.audio.addEventListener("waiting", () => {
      if (!state.playing) return;
      state.loading = true;
      updatePlayUI();
    });

    els.audio.addEventListener("pause", () => {
      if (!state.playing) return;
      state.playing = false;
      stopProgressLoop();
      updatePlayUI();
      updateProgress();
    });

    els.audio.addEventListener("ended", handleEnded);

    els.audio.addEventListener("error", () => {
      if (!els.audio.src) return;
      state.playing = false;
      state.loading = false;
      state.error = true;
      stopProgressLoop();
      updatePlayUI();
      updateProgress();
    });

    window.addEventListener("beforeunload", () => {
      try {
        els.audio.pause();
      } catch (error) {
        /* ignore */
      }
    });

    document.addEventListener("keydown", handleKeydown);

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", () => play());
        navigator.mediaSession.setActionHandler("pause", () => pause());
        navigator.mediaSession.setActionHandler("previoustrack", () => step(-1, true));
        navigator.mediaSession.setActionHandler("nexttrack", () => step(1, true));
      } catch (error) {
        /* handlers unsupported */
      }
    }
  }

  function handleKeydown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target;
    const tagName = target && target.tagName;
    const isRange = tagName === "INPUT" && target.type === "range";
    const isTyping =
      tagName === "INPUT" || tagName === "TEXTAREA" || tagName === "SELECT" || (target && target.isContentEditable);

    if (isTyping && !isRange) return;

    if (event.code === "Space" && !isRange) {
      if (tagName === "BUTTON" || tagName === "A") return;
      event.preventDefault();
      togglePlay();
      return;
    }

    if (isRange) return;

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1, true);
      return;
    }

    const key = event.key ? event.key.toLowerCase() : "";
    if (key === "m") {
      event.preventDefault();
      toggleMute();
    }
  }

  /* ---------------------------------------------------------
     启动
     --------------------------------------------------------- */

  function init() {
    buildCards();
    buildTabs();
    bindEvents();
    updateVolumeUI();
    applyVolume();
    renderTheme(TRACKS[0], 0);
    updatePlayUI();
    updateProgress();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
