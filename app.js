/* =========================================================
   红果短剧 · BGM 放映厅
   所有 BGM 均由 Web Audio API 实时合成，无外部音频依赖。
   ========================================================= */

(() => {
  "use strict";

  /* ---------------------------------------------------------
     基础工具
     --------------------------------------------------------- */

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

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

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const rounded = Math.floor(seconds);
    return `${String(Math.floor(rounded / 60)).padStart(2, "0")}:${String(rounded % 60).padStart(2, "0")}`;
  }

  const $ = (id) => document.getElementById(id);

  const els = {
    player: $("player"),
    nowIndex: $("nowIndex"),
    playerMood: $("playerMood"),
    sceneKicker: $("sceneKicker"),
    trackTitle: $("trackTitle"),
    trackDesc: $("trackDesc"),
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
    customAudio: $("customAudio"),
    visualizer: $("visualizer"),
  };

  /* ---------------------------------------------------------
     BGM 编曲数据
     --------------------------------------------------------- */

  function addNote(events, beat, dur, note, inst, opts = {}) {
    events.push({ kind: "note", beat, dur, note, inst, ...opts });
  }

  function addChord(events, beat, dur, notes, inst, opts = {}) {
    events.push({ kind: "chord", beat, dur, notes, inst, ...opts });
  }

  function addDrum(events, beat, inst, opts = {}) {
    events.push({ kind: "drum", beat, inst, ...opts });
  }

  function addTexture(events, beat, dur, inst, opts = {}) {
    events.push({ kind: "texture", beat, dur, inst, ...opts });
  }

  /* 01 / 霸总出场 —— D 小调，电影感弦乐与低音铜管 */
  function buildArrival() {
    const events = [];
    const bars = [
      { notes: [50, 53, 57, 62], bass: 38 },
      { notes: [46, 50, 53, 58], bass: 34 },
      { notes: [53, 57, 60, 65], bass: 41 },
      { notes: [48, 52, 55, 60], bass: 36 },
      { notes: [50, 53, 57, 62], bass: 38 },
      { notes: [46, 50, 53, 58], bass: 34 },
      { notes: [55, 58, 62, 67], bass: 43 },
      { notes: [45, 49, 52, 57], bass: 33 },
    ];
    const melody = [
      [[0, 1.25, 62], [1.25, 0.75, 65], [2, 0.5, 64], [2.5, 1.5, 62]],
      [[0, 1.25, 58], [1.25, 0.75, 62], [2, 0.5, 60], [2.5, 1.5, 58]],
      [[0, 1.25, 57], [1.25, 0.75, 60], [2, 1.75, 65]],
      [[0, 1.75, 64], [1.75, 0.75, 60], [2.5, 1.5, 62]],
      [[0, 1, 62], [1, 0.5, 65], [1.5, 1, 69], [2.5, 1.5, 67]],
      [[0, 1, 65], [1, 0.5, 62], [1.5, 2, 58], [3.5, 0.5, 60]],
      [[0, 1, 67], [1, 0.5, 70], [1.5, 1, 69], [2.5, 1.5, 67]],
      [[0, 1.5, 65], [1.5, 0.5, 64], [2, 2, 62]],
    ];

    bars.forEach((bar, index) => {
      const start = index * 4;

      addChord(events, start, 4, bar.notes, "pad", {
        wave: "sawtooth",
        cutoff: 1050,
        attack: 0.32,
        release: 1.3,
        gain: 0.2,
        wet: 0.55,
      });

      addNote(events, start, 3.7, bar.bass, "bass", {
        variant: "cinematic",
        gain: 0.34,
        wet: 0.08,
      });

      if (index >= 4) {
        [0, 0.75, 1.5, 2.25, 3, 3.5].forEach((offset, step) => {
          addNote(events, start + offset, 0.24, bar.bass + (step % 2 === 0 ? 0 : 12), "bass", {
            variant: "pulse",
            gain: 0.12,
            wet: 0.04,
          });
        });
      }

      melody[index].forEach(([offset, dur, note]) => {
        addNote(events, start + offset, dur, note, "brass", {
          gain: 0.115,
          wet: 0.42,
          pan: -0.06,
        });
      });

      addDrum(events, start, "kick", { gain: index % 2 === 0 ? 0.5 : 0.38, wet: 0.08 });
      if (index % 2 === 1) addDrum(events, start + 2.5, "kick", { gain: 0.3, wet: 0.08 });
      if (index === 0 || index === 4) addDrum(events, start, "crash", { gain: 0.045, wet: 0.32 });

      if (index >= 2) {
        [1, 3].forEach((offset) => {
          addDrum(events, start + offset, "hat", { gain: 0.014, decay: 0.035, pan: 0.15, wet: 0.03 });
        });
      }

      if (index === 7) {
        [3, 3.25, 3.5, 3.75].forEach((offset, step) => {
          addDrum(events, start + offset, "tom", {
            gain: 0.17 + step * 0.03,
            freq: 98 - step * 7,
            wet: 0.16,
          });
        });
      }
    });

    addTexture(events, 28, 4, "riser", { gain: 0.04, wet: 0.4 });
    return events;
  }

  /* 02 / 甜宠心动 —— C 大调，拨弦、音乐盒与轻盈鼓点 */
  function buildSweet() {
    const events = [];
    const bars = [
      { notes: [60, 64, 67, 72], arp: [72, 76, 79, 84], bass: 36 },
      { notes: [59, 62, 67, 71], arp: [67, 71, 74, 79], bass: 43 },
      { notes: [57, 60, 64, 69], arp: [69, 72, 76, 81], bass: 45 },
      { notes: [53, 57, 60, 65], arp: [65, 69, 72, 77], bass: 41 },
      { notes: [60, 64, 67, 72], arp: [72, 76, 79, 84], bass: 36 },
      { notes: [59, 62, 67, 71], arp: [67, 71, 74, 79], bass: 43 },
      { notes: [53, 57, 60, 65], arp: [65, 69, 72, 77], bass: 41 },
      { notes: [55, 59, 62, 67], arp: [67, 71, 74, 79], bass: 43 },
    ];
    const melody = [
      [[0, 0.7, 76], [0.7, 0.7, 79], [1.4, 1, 81], [2.4, 0.5, 79], [2.9, 1.1, 76]],
      [[0, 0.7, 74], [0.7, 0.7, 79], [1.4, 1, 83], [2.4, 0.5, 81], [2.9, 1.1, 79]],
      [[0, 0.5, 84], [0.5, 0.5, 83], [1, 1, 81], [2, 0.5, 76], [2.5, 1.5, 81]],
      [[0, 0.5, 81], [0.5, 0.5, 79], [1, 1, 77], [2, 0.5, 76], [2.5, 1.5, 74]],
      [[0, 0.7, 76], [0.7, 0.7, 79], [1.4, 1, 84], [2.4, 0.5, 83], [2.9, 1.1, 81]],
      [[0, 0.5, 74], [0.5, 0.5, 79], [1, 1, 83], [2, 0.5, 86], [2.5, 1.5, 83]],
      [[0, 0.5, 81], [0.5, 0.5, 79], [1, 1, 77], [1.9, 0.5, 76], [2.4, 1.6, 74]],
      [[0, 0.5, 74], [0.5, 0.5, 76], [1, 1, 79], [2, 1, 83], [3, 1, 79]],
    ];
    const arpPattern = [0, 1, 2, 3, 2, 1, 2, 3];

    bars.forEach((bar, index) => {
      const start = index * 4;

      addChord(events, start, 3.8, bar.notes, "pad", {
        wave: "triangle",
        cutoff: 2400,
        attack: 0.15,
        release: 0.7,
        gain: 0.12,
        wet: 0.32,
      });

      for (let step = 0; step < 8; step += 1) {
        addNote(events, start + step * 0.5, 0.34, bar.arp[arpPattern[step]], "pluck", {
          gain: 0.04,
          wet: 0.28,
          echo: 0.13,
          pan: step % 2 === 0 ? -0.12 : 0.12,
        });
      }

      addNote(events, start, 0.85, bar.bass, "bass", {
        variant: "round",
        gain: 0.23,
        wet: 0.04,
      });
      addNote(events, start + 1.5, 0.3, bar.bass + 12, "bass", {
        variant: "pulse",
        gain: 0.1,
        wet: 0.03,
      });
      addNote(events, start + 2, 0.75, bar.bass, "bass", {
        variant: "round",
        gain: 0.19,
        wet: 0.04,
      });
      addNote(events, start + 3.5, 0.28, bar.bass + 7, "bass", {
        variant: "pulse",
        gain: 0.09,
        wet: 0.03,
      });

      melody[index].forEach(([offset, dur, note]) => {
        addNote(events, start + offset, dur, note, "bell", {
          variant: "musicbox",
          gain: 0.085,
          wet: 0.36,
          echo: 0.18,
          pan: 0.08,
        });
      });

      addDrum(events, start, "kick", { gain: 0.28, wet: 0.04 });
      addDrum(events, start + 2, "kick", { gain: 0.24, wet: 0.04 });
      addDrum(events, start + 1, "clap", { gain: 0.075, wet: 0.15 });
      addDrum(events, start + 3, "clap", { gain: 0.075, wet: 0.15 });

      [0.5, 1.5, 2.5, 3.5].forEach((offset, step) => {
        addDrum(events, start + offset, "hat", {
          gain: step % 2 === 0 ? 0.012 : 0.016,
          decay: 0.05,
          pan: 0.2,
          wet: 0.02,
        });
      });

      if (index === 0 || index === 4) addDrum(events, start, "crash", { gain: 0.018, wet: 0.28 });
    });

    addNote(events, 30.5, 0.4, 88, "bell", {
      variant: "musicbox",
      gain: 0.055,
      wet: 0.4,
      echo: 0.3,
      pan: 0.2,
    });
    return events;
  }

  /* 03 / 虐恋回忆 —— A 小调，雨声、钢琴与弦乐 */
  function buildHeartache() {
    const events = [];
    const bars = [
      { notes: [57, 60, 64, 69], bass: 45 },
      { notes: [53, 57, 60, 65], bass: 41 },
      { notes: [48, 52, 55, 60], bass: 36 },
      { notes: [55, 59, 62, 67], bass: 43 },
      { notes: [57, 60, 64, 69], bass: 45 },
      { notes: [53, 57, 60, 65], bass: 41 },
      { notes: [50, 53, 57, 62], bass: 38 },
      { notes: [52, 56, 59, 64], bass: 40 },
    ];
    const melody = [
      [[0, 1.5, 76], [1.5, 0.5, 72], [2, 1, 69], [3, 1, 72]],
      [[0, 1.5, 72], [1.5, 0.5, 76], [2, 1.5, 77], [3.5, 0.5, 76]],
      [[0, 1, 79], [1, 1, 76], [2, 1, 72], [3, 1, 67]],
      [[0, 1.5, 74], [1.5, 0.5, 71], [2, 2, 67]],
      [[0, 1, 72], [1, 0.5, 76], [1.5, 1.5, 81], [3, 1, 79]],
      [[0, 1, 77], [1, 0.5, 76], [1.5, 2, 72], [3.5, 0.5, 69]],
      [[0, 1, 74], [1, 0.5, 77], [1.5, 0.75, 76], [2.25, 0.75, 74], [3, 1, 72]],
      [[0, 1, 76], [1, 1, 80], [2, 2, 83]],
    ];
    const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];

    bars.forEach((bar, index) => {
      const start = index * 4;
      const arpNotes = bar.notes.map((note) => note + 12);

      addChord(events, start, 4, bar.notes, "pad", {
        wave: "triangle",
        cutoff: 900,
        attack: 0.65,
        release: 1.8,
        gain: 0.15,
        wet: 0.62,
      });

      addNote(events, start, 3.95, bar.bass, "bass", {
        variant: "soft",
        gain: 0.22,
        wet: 0.12,
      });

      for (let step = 0; step < 8; step += 1) {
        addNote(events, start + step * 0.5, 1.4, arpNotes[arpPattern[step]], "piano", {
          gain: index === 7 ? 0.055 : 0.07,
          wet: 0.48,
          echo: 0.12,
          pan: step % 2 === 0 ? -0.16 : 0.16,
        });
      }

      melody[index].forEach(([offset, dur, note]) => {
        addNote(events, start + offset, dur, note, "lead", {
          variant: "cello",
          gain: 0.1,
          wet: 0.58,
          echo: 0.1,
          pan: -0.02,
        });
      });

      if (index === 0 || index === 4 || index === 6) {
        addDrum(events, start, "kick", { gain: 0.12, decay: 0.45, wet: 0.08, click: false });
        addDrum(events, start + 0.3, "kick", { gain: 0.07, decay: 0.4, wet: 0.08, click: false });
      }

      if (index === 3 || index === 7) {
        addNote(events, start + 3.5, 0.5, index === 3 ? 88 : 91, "bell", {
          variant: "glass",
          gain: 0.035,
          wet: 0.62,
          echo: 0.25,
          pan: 0.18,
        });
      }
    });

    addTexture(events, 0, 32, "rain", { gain: 0.022, wet: 0.2 });
    addTexture(events, 12, 4, "swell", { gain: 0.018, wet: 0.45 });
    addTexture(events, 28, 4, "swell", { gain: 0.018, wet: 0.45 });
    return events;
  }

  /* 04 / 复仇逆袭 —— E 小调，驱动低音与强鼓组 */
  function buildComeback() {
    const events = [];
    const bars = [
      { notes: [52, 55, 59, 64], arp: [64, 67, 71, 76], bass: 40 },
      { notes: [48, 52, 55, 60], arp: [60, 64, 67, 72], bass: 36 },
      { notes: [55, 59, 62, 67], arp: [67, 71, 74, 79], bass: 43 },
      { notes: [50, 54, 57, 62], arp: [62, 66, 69, 74], bass: 38 },
      { notes: [52, 55, 59, 64], arp: [64, 67, 71, 76], bass: 40 },
      { notes: [48, 52, 55, 60], arp: [60, 64, 67, 72], bass: 36 },
      { notes: [55, 59, 62, 67], arp: [67, 71, 74, 79], bass: 43 },
      { notes: [50, 54, 57, 62], arp: [62, 66, 69, 74], bass: 38 },
    ];
    const melody = {
      2: [[0, 0.5, 71], [0.5, 0.5, 76], [1, 1, 79], [2, 0.5, 78], [2.5, 0.5, 76], [3, 1, 71]],
      3: [[0, 0.5, 72], [0.5, 0.5, 76], [1, 1, 79], [2, 0.5, 81], [2.5, 0.5, 79], [3, 1, 76]],
      4: [[0, 0.5, 74], [0.5, 0.5, 79], [1, 1, 83], [2, 0.5, 81], [2.5, 0.5, 79], [3, 1, 74]],
      5: [[0, 0.5, 78], [0.5, 0.5, 81], [1, 1, 86], [2, 0.5, 83], [2.5, 0.5, 81], [3, 1, 78]],
      6: [[0, 0.5, 79], [0.5, 0.5, 83], [1, 1, 88], [2, 0.5, 86], [2.5, 0.5, 83], [3, 1, 79]],
      7: [[0, 0.5, 81], [0.5, 0.5, 84], [1, 1, 88], [2, 0.5, 86], [2.5, 0.5, 84], [3, 1, 81]],
    };
    const arpPattern = [0, 1, 2, 3, 2, 1, 3, 2];

    bars.forEach((bar, index) => {
      const start = index * 4;

      addChord(events, start, 3.9, bar.notes, "pad", {
        wave: "sawtooth",
        cutoff: 1650,
        attack: 0.045,
        release: 0.4,
        gain: 0.16,
        wet: 0.3,
      });

      for (let step = 0; step < 8; step += 1) {
        addNote(events, start + step * 0.5, 0.34, bar.bass + (step % 2 === 0 ? 0 : 12), "bass", {
          variant: "drive",
          gain: step % 4 === 0 ? 0.21 : 0.13,
          wet: 0.04,
        });
      }

      for (let step = 0; step < 16; step += 1) {
        const note = bar.arp[arpPattern[step % 8]] + (step >= 8 ? 12 : 0);
        addNote(events, start + step * 0.25, 0.13, note, "arp", {
          gain: 0.024,
          wet: 0.2,
          echo: 0.12,
          pan: step % 2 === 0 ? -0.2 : 0.2,
        });
      }

      addChord(events, start, 0.22, bar.notes, "stab", {
        gain: 0.075,
        wet: 0.18,
        attack: 0.004,
        release: 0.14,
      });
      addChord(events, start + 2.5, 0.18, bar.notes, "stab", {
        gain: 0.055,
        wet: 0.16,
        attack: 0.004,
        release: 0.12,
      });

      addDrum(events, start, "kick", { gain: index >= 2 ? 0.4 : 0.3, wet: 0.05 });
      if (index >= 2) {
        [1, 2, 3].forEach((offset) => addDrum(events, start + offset, "kick", { gain: 0.34, wet: 0.05 }));
      } else {
        addDrum(events, start + 2.5, "kick", { gain: 0.25, wet: 0.05 });
      }

      if (index >= 1) {
        [1, 3].forEach((offset) => addDrum(events, start + offset, "clap", { gain: 0.1, wet: 0.16 }));
      }

      for (let step = 0; step < 8; step += 1) {
        const isOpen = index >= 2 && (step === 3 || step === 7);
        addDrum(events, start + step * 0.5, "hat", {
          gain: isOpen ? 0.02 : 0.013,
          decay: isOpen ? 0.18 : 0.04,
          pan: step % 2 === 0 ? -0.22 : 0.22,
          wet: 0.02,
        });
      }

      if (index === 0 || index === 4) addDrum(events, start, "crash", { gain: 0.03, wet: 0.32 });

      if (melody[index]) {
        melody[index].forEach(([offset, dur, note]) => {
          addNote(events, start + offset, dur, note, "lead", {
            variant: "saw",
            gain: 0.095,
            wet: 0.3,
            echo: 0.16,
            pan: 0.05,
          });
        });
      }

      if (index === 7) {
        [3, 3.25, 3.5, 3.75].forEach((offset, step) => {
          addDrum(events, start + offset, "tom", {
            gain: 0.14 + step * 0.025,
            freq: 110 - step * 8,
            wet: 0.14,
          });
        });
      }
    });

    addTexture(events, 28, 4, "riser", { gain: 0.032, wet: 0.35 });
    return events;
  }

  /* 05 / 悬疑反转 —— E 小调，时钟、低音与玻璃铃声 */
  function buildReveal() {
    const events = [];
    const bars = [
      { notes: [52, 55, 59, 64], bass: 40 },
      { notes: [53, 57, 60, 65], bass: 41 },
      { notes: [52, 55, 59, 64], bass: 40 },
      { notes: [59, 63, 66, 69], bass: 35 },
      { notes: [52, 55, 59, 64], bass: 40 },
      { notes: [53, 57, 60, 65], bass: 41 },
      { notes: [52, 55, 59, 64], bass: 40 },
      { notes: [59, 63, 66, 69], bass: 35 },
    ];
    const bells = [
      [[0, 0.6, 76], [0.75, 0.5, 77], [1.5, 1, 83], [2.75, 1.25, 79]],
      [[0, 0.6, 77], [0.75, 0.5, 76], [1.5, 1, 72], [2.75, 1.25, 70]],
      [[0, 0.6, 76], [0.75, 0.5, 77], [1.5, 1, 83], [2.75, 1.25, 79]],
      [[0, 0.8, 75], [1, 0.5, 71], [1.75, 1, 78], [3, 1, 74]],
      [[0, 0.6, 77], [0.75, 0.5, 79], [1.5, 1, 84], [2.75, 1.25, 79]],
      [[0, 0.6, 76], [0.75, 0.5, 77], [1.5, 1, 83], [2.75, 1.5, 76]],
      [[0, 0.6, 79], [0.75, 0.5, 77], [1.5, 1, 76], [2.75, 1.25, 70]],
      [[0, 1, 75], [1.25, 0.5, 71], [2, 1, 78], [3.25, 0.75, 83]],
    ];

    addChord(events, 0, 32, [40, 47], "pad", {
      wave: "sine",
      cutoff: 420,
      attack: 1.6,
      release: 2.4,
      gain: 0.12,
      wet: 0.45,
    });

    bars.forEach((bar, index) => {
      const start = index * 4;

      addChord(events, start, 4, bar.notes, "pad", {
        wave: "triangle",
        cutoff: 780,
        attack: 0.55,
        release: 1.5,
        gain: 0.155,
        wet: 0.58,
      });

      for (let step = 0; step < 8; step += 1) {
        addDrum(events, start + step * 0.5, "tick", {
          gain: step === 0 ? 0.032 : step % 2 === 0 ? 0.018 : 0.013,
          pan: step % 2 === 0 ? -0.32 : 0.32,
          wet: 0.08,
        });
      }

      [0, 0.75, 1.5, 2.25, 3].forEach((offset, step) => {
        addNote(events, start + offset, 0.2, bar.bass + (step === 1 || step === 3 ? 7 : 0), "bass", {
          variant: "pizz",
          gain: step === 0 ? 0.15 : 0.1,
          wet: 0.1,
          pan: step % 2 === 0 ? -0.1 : 0.1,
        });
      });

      bells[index].forEach(([offset, dur, note]) => {
        addNote(events, start + offset, dur, note, "bell", {
          variant: "glass",
          gain: 0.05,
          wet: 0.66,
          echo: 0.3,
          pan: offset % 0.5 === 0 ? -0.1 : 0.14,
        });
      });

      if (index % 2 === 0) {
        addDrum(events, start, "kick", { gain: 0.19, decay: 0.4, click: false, wet: 0.06 });
        addDrum(events, start + 0.32, "kick", { gain: 0.11, decay: 0.35, click: false, wet: 0.06 });
      }

      if (index === 4) addDrum(events, start, "crash", { gain: 0.018, wet: 0.4 });
    });

    addTexture(events, 12, 4, "swell", { gain: 0.016, wet: 0.5 });
    addTexture(events, 28, 4, "riser", { gain: 0.03, wet: 0.45 });
    return events;
  }

  /* 06 / 热血燃点 —— G 大调，高能鼓点与高亮旋律 */
  function buildBright() {
    const events = [];
    const bars = [
      { notes: [55, 59, 62, 67], arp: [67, 71, 74, 79], bass: 43 },
      { notes: [50, 54, 57, 62], arp: [62, 66, 69, 74], bass: 38 },
      { notes: [52, 55, 59, 64], arp: [64, 67, 71, 76], bass: 40 },
      { notes: [48, 52, 55, 60], arp: [60, 64, 67, 72], bass: 36 },
      { notes: [55, 59, 62, 67], arp: [67, 71, 74, 79], bass: 43 },
      { notes: [50, 54, 57, 62], arp: [62, 66, 69, 74], bass: 38 },
      { notes: [52, 55, 59, 64], arp: [64, 67, 71, 76], bass: 40 },
      { notes: [48, 52, 55, 60], arp: [60, 64, 67, 72], bass: 36 },
    ];
    const melody = [
      [[0, 0.5, 74], [0.5, 0.5, 76], [1, 1, 79], [2, 0.5, 81], [2.5, 0.5, 79], [3, 1, 74]],
      [[0, 0.5, 78], [0.5, 0.5, 81], [1, 1, 86], [2, 0.5, 83], [2.5, 0.5, 81], [3, 1, 78]],
      [[0, 0.5, 76], [0.5, 0.5, 79], [1, 1, 83], [2, 0.5, 81], [2.5, 0.5, 79], [3, 1, 76]],
      [[0, 0.5, 84], [0.5, 0.5, 83], [1, 1, 79], [2, 0.5, 76], [2.5, 0.5, 79], [3, 1, 84]],
      [[0, 0.5, 79], [0.5, 0.5, 83], [1, 1, 86], [2, 0.5, 88], [2.5, 0.5, 86], [3, 1, 83]],
      [[0, 0.5, 81], [0.5, 0.5, 85], [1, 1, 88], [2, 0.5, 86], [2.5, 0.5, 85], [3, 1, 81]],
      [[0, 0.5, 83], [0.5, 0.5, 86], [1, 1, 88], [2, 0.5, 91], [2.5, 0.5, 88], [3, 1, 86]],
      [[0, 0.5, 84], [0.5, 0.5, 86], [1, 1, 88], [2, 0.5, 91], [2.5, 0.5, 88], [3, 1, 84]],
    ];
    const arpPattern = [0, 1, 2, 3, 1, 2, 3, 2];

    bars.forEach((bar, index) => {
      const start = index * 4;

      addChord(events, start, 3.85, bar.notes, "pad", {
        wave: "sawtooth",
        cutoff: 2100,
        attack: 0.03,
        release: 0.45,
        gain: 0.13,
        wet: 0.25,
      });

      for (let step = 0; step < 8; step += 1) {
        addNote(events, start + step * 0.5, 0.3, bar.bass + (step % 2 === 0 ? 0 : 12), "bass", {
          variant: "drive",
          gain: step % 2 === 0 ? 0.17 : 0.11,
          wet: 0.04,
        });
      }

      for (let step = 0; step < 16; step += 1) {
        addNote(events, start + step * 0.25, 0.12, bar.arp[arpPattern[step % 8]] + (step >= 8 ? 12 : 0), "arp", {
          gain: 0.018,
          wet: 0.16,
          echo: 0.1,
          pan: step % 2 === 0 ? -0.24 : 0.24,
        });
      }

      melody[index].forEach(([offset, dur, note]) => {
        addNote(events, start + offset, dur, note, "lead", {
          variant: "saw",
          gain: 0.082,
          wet: 0.24,
          echo: 0.14,
          pan: 0.04,
        });
      });

      [0, 1, 2, 3].forEach((offset) => addDrum(events, start + offset, "kick", { gain: 0.38, wet: 0.04 }));
      [1, 3].forEach((offset) => addDrum(events, start + offset, "clap", { gain: 0.095, wet: 0.16 }));

      for (let step = 0; step < 8; step += 1) {
        const isOpen = step === 1 || step === 3 || step === 5 || step === 7;
        addDrum(events, start + step * 0.5, "hat", {
          gain: isOpen ? 0.018 : 0.01,
          decay: isOpen ? 0.16 : 0.035,
          pan: step % 2 === 0 ? -0.24 : 0.24,
          wet: 0.02,
        });
      }

      if (index === 0 || index === 4) addDrum(events, start, "crash", { gain: 0.03, wet: 0.35 });
      if (index >= 4) {
        addChord(events, start + 2.5, 0.16, bar.notes, "stab", {
          gain: 0.05,
          wet: 0.15,
          attack: 0.004,
          release: 0.12,
        });
      }

      if (index === 7) {
        [3, 3.25, 3.5, 3.75].forEach((offset, step) => {
          addDrum(events, start + offset, "clap", {
            gain: 0.045 + step * 0.012,
            wet: 0.14,
          });
        });
        [0, 0.25, 0.5, 0.75].forEach((offset, step) => {
          addDrum(events, start + 2 + offset, "tom", {
            gain: 0.12 + step * 0.02,
            freq: 120 - step * 9,
            wet: 0.12,
          });
        });
      }
    });

    addTexture(events, 28, 4, "riser", { gain: 0.028, wet: 0.35 });
    return events;
  }

  const SCENES = [
    {
      id: "arrival",
      no: "01",
      title: "霸总出场",
      en: "THE ARRIVAL",
      glyph: "霸",
      scene: "SCENE 01 · 逆光登场",
      mood: "电影感 · 压迫",
      description: "低音弦乐压住脚步，铜管在门口亮出锋芒。适合总裁第一次回头、全场噤声的那三秒。",
      tagline: "电影弦乐 · 低音铜管",
      tags: ["电影弦乐", "低音铜管"],
      bpm: 96,
      keyName: "D 小调",
      loopBeats: 32,
      accent: "#ff5a36",
      accent2: "#ffb45c",
      build: buildArrival,
    },
    {
      id: "sweet",
      no: "02",
      title: "甜宠心动",
      en: "HEARTBEAT",
      glyph: "甜",
      scene: "SCENE 02 · 心动慢放",
      mood: "轻盈感 · 心动",
      description: "清脆的拨弦和音乐盒旋律，像心跳被按下慢动作。适合对视、靠近，以及那句还没说完的话。",
      tagline: "拨弦律动 · 音乐盒",
      tags: ["拨弦律动", "音乐盒"],
      bpm: 116,
      keyName: "C 大调",
      loopBeats: 32,
      accent: "#ff7f9f",
      accent2: "#ffc48a",
      build: buildSweet,
    },
    {
      id: "heartache",
      no: "03",
      title: "虐恋回忆",
      en: "RAIN MEMORY",
      glyph: "念",
      scene: "SCENE 03 · 雨夜回忆",
      mood: "氛围感 · 遗憾",
      description: "雨声、钢琴与弦乐慢慢铺开。适合雨夜回忆、错过，以及屏幕前突然安静下来的瞬间。",
      tagline: "雨声钢琴 · 弦乐",
      tags: ["雨声场景", "钢琴弦乐"],
      bpm: 70,
      keyName: "A 小调",
      loopBeats: 32,
      accent: "#8aa4ff",
      accent2: "#c8b8ff",
      build: buildHeartache,
    },
    {
      id: "comeback",
      no: "04",
      title: "复仇逆袭",
      en: "COMEBACK",
      glyph: "逆",
      scene: "SCENE 04 · 黑化开大",
      mood: "驱动力 · 反击",
      description: "低音一路向前，鼓点像重新握紧的拳头。适合黑化、反击，把失去的东西一件件拿回来。",
      tagline: "驱动低音 · 强力鼓组",
      tags: ["驱动低音", "强力鼓组"],
      bpm: 128,
      keyName: "E 小调",
      loopBeats: 32,
      accent: "#ffb02e",
      accent2: "#ff6438",
      build: buildComeback,
    },
    {
      id: "reveal",
      no: "05",
      title: "悬疑反转",
      en: "THE REVEAL",
      glyph: "谜",
      scene: "SCENE 05 · 真相之前",
      mood: "紧张感 · 悬疑",
      description: "时钟、低音与不安分的铃声。适合录音曝光、身份揭晓，还有门被推开之前的那口呼吸。",
      tagline: "时钟音效 · 玻璃铃声",
      tags: ["时钟音效", "玻璃铃声"],
      bpm: 84,
      keyName: "E 小调",
      loopBeats: 32,
      accent: "#58d9c9",
      accent2: "#7ca4ff",
      build: buildReveal,
    },
    {
      id: "bright",
      no: "06",
      title: "热血燃点",
      en: "BURN BRIGHT",
      glyph: "燃",
      scene: "SCENE 06 · 逆风翻盘",
      mood: "高燃点 · 前进",
      description: "四拍底鼓和高亮旋律全速推进。适合逆风翻盘、站上赛场，以及所有不服输的瞬间。",
      tagline: "高能鼓点 · 燃系旋律",
      tags: ["高能鼓点", "燃系旋律"],
      bpm: 138,
      keyName: "G 大调",
      loopBeats: 32,
      accent: "#ffd35a",
      accent2: "#ff7b3c",
      build: buildBright,
    },
  ];

  /* ---------------------------------------------------------
     状态
     --------------------------------------------------------- */

  const state = {
    tracks: [],
    current: null,
    isPlaying: false,
    started: false,
    volume: 0.72,
    muted: false,
    volumeBeforeMute: 0.72,
  };

  try {
    const savedVolume = window.localStorage.getItem("hg-bgm-volume");
    if (savedVolume !== null) {
      const parsed = Number(savedVolume);
      if (Number.isFinite(parsed)) state.volume = clamp(parsed / 100, 0, 1);
    }
  } catch (error) {
    /* localStorage may be unavailable for local files; use defaults. */
  }

  if (state.volume === 0) state.muted = true;
  state.volumeBeforeMute = state.volume > 0 ? state.volume : 0.72;

  let audioCtx = null;
  let masterGain = null;
  let analyserNode = null;
  let reverbSend = null;
  let delaySend = null;
  let delayNode = null;
  let noiseBuffer = null;
  let customSourceNode = null;
  let customGainNode = null;

  let playback = null;
  let synthTimer = null;
  let timerWorker = null;
  let timerWorkerUrl = null;
  let timerWorkerFailed = false;
  let pausedOffsetBeats = 0;
  let seekActive = false;
  let toastTimer = null;

  let cardMap = new Map();
  const reduceMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reduceMotion = Boolean(reduceMotionQuery && reduceMotionQuery.matches);

  const visual = {
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    bars: 84,
    levels: new Float32Array(84),
    freqData: null,
    colorA: parseHex(SCENES[0].accent),
    colorB: parseHex(SCENES[0].accent2),
  };

  /* ---------------------------------------------------------
     音频引擎
     --------------------------------------------------------- */

  function makeImpulseResponse(duration, decay) {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const impulse = audioCtx.createBuffer(2, length, sampleRate);

    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i += 1) {
        const fadeIn = Math.min(1, i / (sampleRate * 0.018));
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay) * fadeIn;
      }
    }
    return impulse;
  }

  function makeNoiseBuffer() {
    const sampleRate = audioCtx.sampleRate;
    const length = Math.floor(sampleRate * 2.4);
    const buffer = audioCtx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function masterLevel() {
    if (state.muted) return 0;
    return Math.pow(state.volume, 1.55) * 0.72;
  }

  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return true;
    }

    const AudioConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioConstructor) {
      showToast("当前浏览器不支持 Web Audio，无法播放合成 BGM");
      return false;
    }

    try {
      audioCtx = new AudioConstructor();
    } catch (error) {
      showToast("音频引擎启动失败，请刷新页面后重试");
      return false;
    }

    masterGain = audioCtx.createGain();
    masterGain.gain.value = masterLevel();

    analyserNode = audioCtx.createAnalyser();
    analyserNode.fftSize = 2048;
    analyserNode.smoothingTimeConstant = 0.82;
    visual.freqData = new Uint8Array(analyserNode.frequencyBinCount);

    const limiter = audioCtx.createDynamicsCompressor();
    limiter.threshold.value = -15;
    limiter.knee.value = 18;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.24;

    masterGain.connect(analyserNode);
    analyserNode.connect(limiter);
    limiter.connect(audioCtx.destination);

    const convolver = audioCtx.createConvolver();
    convolver.buffer = makeImpulseResponse(2.6, 2.7);
    const reverbWet = audioCtx.createGain();
    reverbWet.gain.value = 0.48;
    reverbSend = audioCtx.createGain();
    reverbSend.gain.value = 1;
    reverbSend.connect(convolver);
    convolver.connect(reverbWet);
    reverbWet.connect(masterGain);

    delayNode = audioCtx.createDelay(1.5);
    delayNode.delayTime.value = 0.3;
    const delayFilter = audioCtx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 2800;
    const delayFeedback = audioCtx.createGain();
    delayFeedback.gain.value = 0.27;
    const delayWet = audioCtx.createGain();
    delayWet.gain.value = 0.26;
    delaySend = audioCtx.createGain();
    delaySend.gain.value = 1;
    delaySend.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(delayWet);
    delayWet.connect(masterGain);

    noiseBuffer = makeNoiseBuffer();

    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    return true;
  }

  function applyMasterVolume() {
    if (!audioCtx || !masterGain) return;
    const target = masterLevel();
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.025);
  }

  function makeNoiseSource(when, duration) {
    const source = audioCtx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    source.start(when);
    source.stop(when + Math.max(0.05, duration) + 0.08);
    return source;
  }

  function makeOutput(ev) {
    const out = audioCtx.createStereoPanner();
    out.pan.value = clamp(ev.pan || 0, -1, 1);
    out.connect(playback.bus);

    const wet = Number.isFinite(ev.wet) ? ev.wet : 0.12;
    if (wet > 0.001) {
      const send = audioCtx.createGain();
      send.gain.value = wet;
      out.connect(send);
      send.connect(playback.reverbBus);
    }

    const echo = Number.isFinite(ev.echo) ? ev.echo : 0;
    if (echo > 0.001) {
      const send = audioCtx.createGain();
      send.gain.value = echo;
      out.connect(send);
      send.connect(playback.delayBus);
    }

    return out;
  }

  function playPad(ev, when) {
    const beatSec = playback.beatSec;
    const durSec = Math.max(0.08, ev.dur * beatSec);
    const out = makeOutput(ev);
    const filter = audioCtx.createBiquadFilter();
    const cutoff = Math.max(120, ev.cutoff || 1200);
    filter.type = "lowpass";
    filter.Q.value = Number.isFinite(ev.q) ? ev.q : 0.65;
    filter.frequency.setValueAtTime(Math.max(100, cutoff * 0.48), when);
    filter.frequency.linearRampToValueAtTime(cutoff, when + Math.min(0.9, durSec * 0.8));
    filter.connect(out);

    const attack = Math.max(0.005, Math.min(ev.attack || 0.25, durSec * 0.6));
    const release = Math.max(0.1, ev.release || 0.8);
    const totalGain = Math.max(0.005, ev.gain || 0.22);
    const level = totalGain / Math.max(2, ev.notes.length);

    ev.notes.forEach((note, index) => {
      const osc = audioCtx.createOscillator();
      osc.type = ev.wave || "triangle";
      osc.frequency.value = midiToHz(note);
      osc.detune.value = (index % 2 === 0 ? -4 : 4) + (ev.detune || 0);

      const amp = audioCtx.createGain();
      amp.gain.setValueAtTime(0.0001, when);
      amp.gain.linearRampToValueAtTime(level, when + attack);
      amp.gain.setValueAtTime(level * 0.88, when + durSec);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + durSec + release);

      osc.connect(amp);
      amp.connect(filter);
      osc.start(when);
      osc.stop(when + durSec + release + 0.08);
    });
  }

  function playPluck(ev, when) {
    const beatSec = playback.beatSec;
    const durSec = Math.max(0.06, ev.dur * beatSec);
    const out = makeOutput(ev);
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.8;
    const cutoff = ev.cutoff || 3600;
    filter.frequency.setValueAtTime(cutoff, when);
    filter.frequency.exponentialRampToValueAtTime(900, when + 0.28);
    filter.connect(out);

    const amp = audioCtx.createGain();
    const peak = Math.max(0.004, ev.gain || 0.1);
    const decay = Math.max(0.16, Math.min(1.4, durSec * 2 + 0.14));
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(peak, when + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    amp.connect(filter);

    const fundamental = audioCtx.createOscillator();
    fundamental.type = ev.wave || "triangle";
    fundamental.frequency.value = midiToHz(ev.note);
    fundamental.connect(amp);

    const shimmerGain = audioCtx.createGain();
    shimmerGain.gain.value = 0.22;
    const shimmer = audioCtx.createOscillator();
    shimmer.type = "sine";
    shimmer.frequency.value = midiToHz(ev.note) * 2.005;
    shimmer.connect(shimmerGain);
    shimmerGain.connect(amp);

    fundamental.start(when);
    shimmer.start(when);
    fundamental.stop(when + decay + 0.06);
    shimmer.stop(when + decay + 0.06);
  }

  function playPiano(ev, when) {
    const beatSec = playback.beatSec;
    const durSec = Math.max(0.1, ev.dur * beatSec);
    const ring = clamp(durSec * 1.5 + 0.7, 0.8, 3.4);
    const out = makeOutput(ev);
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 4300;
    filter.connect(out);

    const peak = Math.max(0.004, ev.gain || 0.08);
    const partials = [
      { type: "triangle", ratio: 1, level: 1 },
      { type: "sine", ratio: 2.003, level: 0.2 },
      { type: "sine", ratio: 3.01, level: 0.055 },
    ];

    partials.forEach((partial, index) => {
      const osc = audioCtx.createOscillator();
      osc.type = partial.type;
      osc.frequency.value = midiToHz(ev.note) * partial.ratio;
      osc.detune.value = index === 0 ? 0 : index % 2 === 0 ? 3 : -3;

      const amp = audioCtx.createGain();
      const level = peak * partial.level;
      amp.gain.setValueAtTime(0.0001, when);
      amp.gain.linearRampToValueAtTime(level, when + 0.007);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + ring + index * 0.08);

      osc.connect(amp);
      amp.connect(filter);
      osc.start(when);
      osc.stop(when + ring + 0.3);
    });
  }

  function playBell(ev, when) {
    const beatSec = playback.beatSec;
    const durSec = Math.max(0.1, ev.dur * beatSec);
    const variant = ev.variant || "glass";
    const ring = variant === "musicbox" ? clamp(0.75 + durSec, 0.85, 1.4) : 2.1;
    const out = makeOutput(ev);
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = variant === "musicbox" ? 6200 : 8200;
    filter.connect(out);

    const peak = Math.max(0.003, ev.gain || 0.06);
    const partials = [
      { ratio: 1, level: 1, decay: ring },
      { ratio: 2.004, level: 0.27, decay: ring * 0.62 },
      { ratio: 3.98, level: 0.07, decay: ring * 0.4 },
    ];

    partials.forEach((partial, index) => {
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = midiToHz(ev.note) * partial.ratio;
      osc.detune.value = index === 1 ? 2 : 0;

      const amp = audioCtx.createGain();
      amp.gain.setValueAtTime(0.0001, when);
      amp.gain.linearRampToValueAtTime(peak * partial.level, when + 0.004);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + partial.decay);

      osc.connect(amp);
      amp.connect(filter);
      osc.start(when);
      osc.stop(when + partial.decay + 0.08);
    });
  }

  function playLead(ev, when) {
    const beatSec = playback.beatSec;
    const durSec = Math.max(0.15, ev.dur * beatSec);
    const variant = ev.variant || "saw";
    const out = makeOutput(ev);
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.9;
    const cutoff = ev.cutoff || (variant === "cello" ? 1500 : variant === "brass" ? 2500 : 3600);
    filter.frequency.setValueAtTime(Math.max(250, cutoff * 0.55), when);
    filter.frequency.linearRampToValueAtTime(cutoff, when + Math.min(0.4, durSec * 0.7));
    filter.connect(out);

    const attack = variant === "cello" ? 0.11 : variant === "brass" ? 0.045 : 0.014;
    const release = variant === "cello" ? 0.42 : variant === "brass" ? 0.22 : 0.12;
    const peak = Math.max(0.004, ev.gain || 0.09);
    const amp = audioCtx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(peak, when + attack);
    amp.gain.setValueAtTime(peak * 0.82, when + durSec);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + durSec + release);
    amp.connect(filter);

    const oscillators = [];
    const detunes = variant === "cello" ? [-3, 4] : [-6, 7];

    detunes.forEach((detune, index) => {
      const osc = audioCtx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = midiToHz(ev.note);
      osc.detune.value = detune;

      const mix = audioCtx.createGain();
      mix.gain.value = index === 0 ? 0.55 : 0.4;
      osc.connect(mix);
      mix.connect(filter);
      osc.start(when);
      osc.stop(when + durSec + release + 0.1);
      oscillators.push(osc);
    });

    if (durSec > 0.36) {
      const lfo = audioCtx.createOscillator();
      const lfoDepth = audioCtx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = variant === "cello" ? 4.6 : 5.4;
      lfoDepth.gain.value = variant === "cello" ? 6 : 3.2;
      lfo.connect(lfoDepth);
      oscillators.forEach((osc) => lfoDepth.connect(osc.detune));
      lfo.start(when + 0.08);
      lfo.stop(when + durSec + release + 0.1);
    }
  }

  function playBass(ev, when) {
    const beatSec = playback.beatSec;
    const durSec = Math.max(0.07, ev.dur * beatSec);
    const variant = ev.variant || "round";
    const out = makeOutput(ev);
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.7;
    const cutoff = variant === "cinematic" ? 260 : variant === "drive" ? 430 : variant === "pizz" ? 900 : variant === "soft" ? 240 : 330;
    filter.frequency.setValueAtTime(cutoff, when);
    filter.connect(out);

    const peak = Math.max(0.004, ev.gain || 0.2);
    const attack = variant === "soft" ? 0.06 : variant === "cinematic" ? 0.018 : 0.006;
    const release = variant === "soft" || variant === "cinematic" ? 0.24 : 0.08;
    const amp = audioCtx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(peak, when + attack);

    if (durSec > 0.38) {
      amp.gain.setValueAtTime(peak * 0.74, when + durSec);
      amp.gain.exponentialRampToValueAtTime(0.0001, when + durSec + release);
    } else {
      amp.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.12, durSec + 0.15));
    }
    amp.connect(filter);

    const main = audioCtx.createOscillator();
    main.type = variant === "pizz" ? "triangle" : "sine";
    main.frequency.value = midiToHz(ev.note);

    const mainGain = audioCtx.createGain();
    mainGain.gain.value = 0.9;
    main.connect(mainGain);
    mainGain.connect(filter);

    const harmonic = audioCtx.createOscillator();
    harmonic.type = variant === "drive" ? "sawtooth" : "triangle";
    harmonic.frequency.value = midiToHz(ev.note);
    harmonic.detune.value = variant === "drive" ? 4 : 0;
    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.value = variant === "drive" ? 0.34 : variant === "pizz" ? 0.05 : 0.18;
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);

    [main, harmonic].forEach((osc) => {
      osc.start(when);
      osc.stop(when + durSec + release + 0.08);
    });
  }

  function playKick(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.03, echo: 0 });
    const decay = ev.decay || 0.32;
    const peak = ev.gain || 0.36;

    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(ev.freq || 150, when);
    osc.frequency.exponentialRampToValueAtTime(43, when + 0.12);

    const amp = audioCtx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.linearRampToValueAtTime(peak, when + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + decay);

    osc.connect(amp);
    amp.connect(out);
    osc.start(when);
    osc.stop(when + decay + 0.06);

    if (ev.click !== false) {
      const click = makeNoiseSource(when, 0.04);
      const highpass = audioCtx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 1600;
      const clickGain = audioCtx.createGain();
      clickGain.gain.setValueAtTime(peak * 0.09, when);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.018);
      click.connect(highpass);
      highpass.connect(clickGain);
      clickGain.connect(out);
    }
  }

  function playSnare(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.16, echo: 0 });
    const peak = ev.gain || 0.1;

    const noise = makeNoiseSource(when, 0.22);
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 1850;
    bandpass.Q.value = 0.75;
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, when);
    noiseGain.gain.linearRampToValueAtTime(peak, when + 0.002);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(out);

    const tone = audioCtx.createOscillator();
    tone.type = "triangle";
    tone.frequency.value = 185;
    const toneGain = audioCtx.createGain();
    toneGain.gain.setValueAtTime(peak * 0.36, when);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.08);
    tone.connect(toneGain);
    toneGain.connect(out);
    tone.start(when);
    tone.stop(when + 0.1);
  }

  function playClap(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.16, echo: 0 });
    const peak = ev.gain || 0.08;

    [0, 0.012, 0.025].forEach((offset, index) => {
      const noise = makeNoiseSource(when + offset, 0.08);
      const bandpass = audioCtx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.value = 1250 + index * 180;
      bandpass.Q.value = 1.2;
      const gain = audioCtx.createGain();
      const level = peak * (index === 0 ? 1 : index === 1 ? 0.68 : 0.45);
      gain.gain.setValueAtTime(0.0001, when + offset);
      gain.gain.linearRampToValueAtTime(level, when + offset + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + offset + 0.075);
      noise.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(out);
    });
  }

  function playHat(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.02, echo: 0 });
    const decay = ev.decay || 0.05;
    const peak = ev.gain || 0.012;

    const noise = makeNoiseSource(when, decay + 0.06);
    const highpass = audioCtx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 7200;
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 9800;
    bandpass.Q.value = 0.5;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    noise.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(out);
  }

  function playTick(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.06, echo: 0 });
    const peak = ev.gain || 0.02;

    const noise = makeNoiseSource(when, 0.04);
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 3100;
    bandpass.Q.value = 4.5;
    const noiseGain = audioCtx.createGain();
    noiseGain.gain.setValueAtTime(peak, when);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.022);
    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(out);

    const tone = audioCtx.createOscillator();
    tone.type = "sine";
    tone.frequency.value = 2200;
    const toneGain = audioCtx.createGain();
    toneGain.gain.setValueAtTime(peak * 0.28, when);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.02);
    tone.connect(toneGain);
    toneGain.connect(out);
    tone.start(when);
    tone.stop(when + 0.035);
  }

  function playTom(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.1, echo: 0 });
    const peak = ev.gain || 0.16;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(ev.freq || 110, when);
    osc.frequency.exponentialRampToValueAtTime((ev.freq || 110) * 0.58, when + 0.22);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.34);
    osc.connect(gain);
    gain.connect(out);
    osc.start(when);
    osc.stop(when + 0.38);
  }

  function playCrash(ev, when) {
    const out = makeOutput({ ...ev, wet: ev.wet ?? 0.3, echo: 0 });
    const peak = ev.gain || 0.035;
    const noise = makeNoiseSource(when, 1.1);
    const highpass = audioCtx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 3200;
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 6800;
    bandpass.Q.value = 0.35;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(peak, when + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.05);
    noise.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(out);
  }

  function playTexture(ev, when) {
    const duration = Math.max(0.2, ev.dur * playback.beatSec);
    const out = makeOutput(ev);
    const noise = makeNoiseSource(when, duration + 0.1);

    if (ev.inst === "rain") {
      const highpass = audioCtx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 480;
      const lowpass = audioCtx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 2600;
      const gain = audioCtx.createGain();
      const peak = ev.gain || 0.02;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(peak, when + Math.min(1.4, duration * 0.18));
      gain.gain.setValueAtTime(peak, when + duration * 0.82);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      noise.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(out);
      return;
    }

    const isRiser = ev.inst === "riser";
    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.Q.value = isRiser ? 1.1 : 0.85;
    bandpass.frequency.setValueAtTime(isRiser ? 280 : 650, when);
    bandpass.frequency.exponentialRampToValueAtTime(isRiser ? 7000 : 2600, when + duration * 0.94);
    const gain = audioCtx.createGain();
    const peak = ev.gain || 0.028;
    gain.gain.setValueAtTime(0.0001, when);
    if (isRiser) {
      gain.gain.linearRampToValueAtTime(peak, when + duration * 0.88);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    } else {
      gain.gain.linearRampToValueAtTime(peak, when + duration * 0.58);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    }
    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(out);
  }

  function triggerEvent(ev, when) {
    switch (ev.kind) {
      case "chord":
        if (ev.inst === "stab") {
          playPad({ ...ev, attack: ev.attack ?? 0.005, release: ev.release ?? 0.14 }, when);
        } else {
          playPad(ev, when);
        }
        break;
      case "note":
        switch (ev.inst) {
          case "bass":
            playBass(ev, when);
            break;
          case "pluck":
            playPluck(ev, when);
            break;
          case "arp":
            playPluck({ ...ev, wave: "sawtooth", cutoff: 3200 }, when);
            break;
          case "piano":
            playPiano(ev, when);
            break;
          case "bell":
            playBell(ev, when);
            break;
          case "lead":
            playLead(ev, when);
            break;
          case "brass":
            playLead({ ...ev, variant: "brass" }, when);
            break;
          default:
            playPluck(ev, when);
            break;
        }
        break;
      case "drum":
        switch (ev.inst) {
          case "kick":
            playKick(ev, when);
            break;
          case "snare":
            playSnare(ev, when);
            break;
          case "clap":
            playClap(ev, when);
            break;
          case "hat":
            playHat(ev, when);
            break;
          case "tick":
            playTick(ev, when);
            break;
          case "tom":
            playTom(ev, when);
            break;
          case "crash":
            playCrash(ev, when);
            break;
          default:
            break;
        }
        break;
      case "texture":
        playTexture(ev, when);
        break;
      default:
        break;
    }
  }

  /* ---------------------------------------------------------
     合成音轨调度
     --------------------------------------------------------- */

  function getMusic(track) {
    if (!track._music) {
      const events = track.build().filter((event) => event.beat < track.loopBeats);
      events.sort((a, b) => a.beat - b.beat);
      track._music = { events };
    }
    return track._music;
  }

  function scheduleSynthEvents() {
    if (!audioCtx || !playback || !state.isPlaying) return;

    // A worker drives the clock, but a hidden tab can still be throttled by
    // the browser. Schedule further ahead while hidden so the loop never gaps.
    const lookahead = document.visibilityState === "hidden" ? 12 : 0.34;
    const horizon = audioCtx.currentTime + lookahead;
    let guard = 0;

    while (guard < 1600) {
      guard += 1;

      if (playback.index >= playback.events.length) {
        playback.loop += 1;
        playback.index = 0;
      }

      const event = playback.events[playback.index];
      if (!event) break;

      const loopStart =
        playback.loop === 0
          ? playback.anchor - playback.offsetBeats * playback.beatSec
          : playback.anchor +
            (playback.loopBeats - playback.offsetBeats) * playback.beatSec +
            (playback.loop - 1) * playback.loopDur;
      const when = loopStart + event.beat * playback.beatSec;

      if (when > horizon) break;
      if (when >= audioCtx.currentTime - 0.09) triggerEvent(event, when);

      playback.index += 1;
    }
  }

  function startSynthClock() {
    stopSynthClock();

    if (ensureTimerWorker()) {
      timerWorker.postMessage("start");
      return;
    }

    synthTimer = window.setInterval(scheduleSynthEvents, 50);
  }

  function stopSynthClock() {
    if (timerWorker) timerWorker.postMessage("stop");
    if (synthTimer !== null) {
      window.clearInterval(synthTimer);
      synthTimer = null;
    }
  }

  function ensureTimerWorker() {
    if (timerWorker) return true;
    if (timerWorkerFailed || typeof Worker === "undefined") return false;

    try {
      const source = `
        let timer = null;
        self.onmessage = function (event) {
          if (event.data === "start") {
            if (!timer) {
              timer = setInterval(function () { self.postMessage("tick"); }, 40);
            }
          } else if (event.data === "stop") {
            if (timer) {
              clearInterval(timer);
              timer = null;
            }
          }
        };
      `;
      timerWorkerUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
      timerWorker = new Worker(timerWorkerUrl);
      timerWorker.onmessage = scheduleSynthEvents;
      timerWorker.onerror = () => {
        timerWorkerFailed = true;
        if (timerWorker) timerWorker.terminate();
        timerWorker = null;
        if (playback && state.isPlaying && synthTimer === null) {
          synthTimer = window.setInterval(scheduleSynthEvents, 50);
        }
      };
      return true;
    } catch (error) {
      timerWorkerFailed = true;
      return false;
    }
  }

  function stopSynth() {
    stopSynthClock();

    if (!playback || !audioCtx) {
      playback = null;
      return;
    }

    const oldPlayback = playback;
    playback = null;
    const now = audioCtx.currentTime;

    try {
      const fadeTargets = [oldPlayback.bus.gain, oldPlayback.reverbBus.gain, oldPlayback.delayBus.gain];
      fadeTargets.forEach((param) => {
        if (typeof param.cancelAndHoldAtTime === "function") {
          param.cancelAndHoldAtTime(now);
        } else {
          param.cancelScheduledValues(now);
        }
        param.setTargetAtTime(0, now, 0.035);
      });
    } catch (error) {
      /* A closed context should not break the UI. */
    }

    window.setTimeout(() => {
      try {
        oldPlayback.bus.disconnect();
        oldPlayback.reverbBus.disconnect();
        oldPlayback.delayBus.disconnect();
      } catch (error) {
        /* already disconnected */
      }
    }, 700);
  }

  function startSynth(track, offsetBeats = 0) {
    stopSynth();

    if (!ensureAudio()) return;
    const music = getMusic(track);
    const beatSec = 60 / track.bpm;
    const loopBeats = track.loopBeats || 32;
    const offset = clamp(offsetBeats, 0, loopBeats - 0.0001);
    const now = audioCtx.currentTime;

    const bus = audioCtx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1, now + 0.07);
    bus.connect(masterGain);

    const reverbBus = audioCtx.createGain();
    reverbBus.gain.value = 1;
    reverbBus.connect(reverbSend);

    const delayBus = audioCtx.createGain();
    delayBus.gain.value = 1;
    delayBus.connect(delaySend);

    if (delayNode) {
      delayNode.delayTime.setTargetAtTime(beatSec * 0.65, now, 0.12);
    }

    const firstIndex = music.events.findIndex((event) => event.beat >= offset - 1e-8);

    playback = {
      bus,
      reverbBus,
      delayBus,
      events: music.events,
      beatSec,
      bpm: track.bpm,
      loopBeats,
      loopDur: loopBeats * beatSec,
      offsetBeats: offset,
      anchor: now + 0.1,
      loop: 0,
      index: firstIndex === -1 ? music.events.length : firstIndex,
    };

    state.isPlaying = true;
    state.started = true;
    scheduleSynthEvents();
    startSynthClock();
  }

  function getSynthPositionBeats() {
    if (!playback || !audioCtx) return pausedOffsetBeats;
    const elapsed = Math.max(0, audioCtx.currentTime - playback.anchor);
    return (playback.offsetBeats + elapsed / playback.beatSec) % playback.loopBeats;
  }

  /* ---------------------------------------------------------
     本地音乐
     --------------------------------------------------------- */

  function setupCustomSource() {
    if (!audioCtx || customSourceNode) return;
    try {
      customSourceNode = audioCtx.createMediaElementSource(els.customAudio);
      customGainNode = audioCtx.createGain();
      customGainNode.gain.value = 0.85;
      customSourceNode.connect(customGainNode);
      customGainNode.connect(masterGain);
    } catch (error) {
      showToast("当前浏览器无法接管本地音频，请尝试换一个格式");
    }
  }

  function playCustomTrack(track) {
    setupCustomSource();

    if (els.customAudio.dataset.trackId !== track.id) {
      els.customAudio.src = track.url;
      els.customAudio.dataset.trackId = track.id;
      try {
        els.customAudio.load();
      } catch (error) {
        /* load is a best effort */
      }
    }

    const playPromise = els.customAudio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (!state.current || state.current.id !== track.id) return;
        state.isPlaying = false;
        updateStateUI();
        showToast("这段音频没能开始播放，请再点一次播放键");
      });
    }
  }
  /* ---------------------------------------------------------
     播放控制
     --------------------------------------------------------- */

  function currentDurationSeconds() {
    if (!state.current) return 0;
    if (state.current.custom) {
      return Number.isFinite(els.customAudio.duration) ? els.customAudio.duration : 0;
    }
    return ((state.current.loopBeats || 32) * 60) / state.current.bpm;
  }

  function currentElapsedSeconds() {
    if (!state.current) return 0;
    if (state.current.custom) {
      return Number.isFinite(els.customAudio.currentTime) ? els.customAudio.currentTime : 0;
    }

    let beats = pausedOffsetBeats;
    if (state.isPlaying && playback) {
      beats = getSynthPositionBeats();
    }
    return (beats * 60) / state.current.bpm;
  }

  function stopPlayback() {
    state.isPlaying = false;
    try {
      els.customAudio.pause();
    } catch (error) {
      /* ignore */
    }
    stopSynth();
  }

  function pausePlayback() {
    if (!state.isPlaying || !state.current) return;

    if (state.current.custom) {
      els.customAudio.pause();
    } else if (playback) {
      pausedOffsetBeats = getSynthPositionBeats();
      stopSynth();
    }

    state.isPlaying = false;
    updateStateUI();
    updateProgressUI();
  }

  function startPlayback() {
    if (!state.current) return;
    if (!ensureAudio()) return;

    if (state.current.custom) {
      state.isPlaying = true;
      state.started = true;
      playCustomTrack(state.current);
    } else {
      startSynth(state.current, pausedOffsetBeats);
    }

    updateStateUI();
    updateProgressUI();
  }

  function togglePlayPause() {
    if (!state.current) return;
    if (state.isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  }

  function stopForTrackChange() {
    state.isPlaying = false;
    try {
      els.customAudio.pause();
    } catch (error) {
      /* ignore */
    }
    stopSynth();
  }

  function selectTrack(track, autoplay) {
    if (!track) return;

    stopForTrackChange();
    state.current = track;
    state.started = false;
    pausedOffsetBeats = 0;
    updateStageUI(track);
    updateStateUI();
    updateProgressUI();

    if (autoplay) startPlayback();
  }

  function handleTrackAction(track) {
    if (!ensureAudio()) return;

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

  function seekTo(ratio) {
    if (!state.current) return;
    const targetRatio = clamp(ratio, 0, 1);

    if (state.current.custom) {
      const duration = currentDurationSeconds();
      if (duration > 0) {
        els.customAudio.currentTime = clamp(targetRatio * duration, 0, Math.max(0, duration - 0.01));
      }
      updateProgressUI();
      return;
    }

    const targetBeats = targetRatio * (state.current.loopBeats || 32);

    if (state.isPlaying) {
      startSynth(state.current, targetBeats);
    } else {
      pausedOffsetBeats = targetBeats;
    }

    updateProgressUI();
  }

  function toggleMute() {
    if (state.muted) {
      state.muted = false;
      if (state.volume === 0) state.volume = state.volumeBeforeMute || 0.72;
    } else {
      state.volumeBeforeMute = state.volume > 0 ? state.volume : 0.72;
      state.muted = true;
    }

    applyMasterVolume();
    updateVolumeUI();
    persistVolume();
  }

  function setVolume(value) {
    const next = clamp(value, 0, 1);
    state.volume = next;
    if (next > 0) {
      state.muted = false;
      state.volumeBeforeMute = next;
    } else {
      state.muted = true;
    }
    applyMasterVolume();
    updateVolumeUI();
    persistVolume();
  }

  function persistVolume() {
    try {
      window.localStorage.setItem("hg-bgm-volume", String(Math.round(state.volume * 100)));
    } catch (error) {
      /* localStorage may be unavailable */
    }
  }

  /* ---------------------------------------------------------
     UI 更新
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
      chips.push(["KEY", track.keyName]);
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

  function updateStageUI(track) {
    if (!track) return;

    const index = state.tracks.findIndex((item) => item.id === track.id);
    const total = state.tracks.length;

    applyTheme(track);
    els.player.classList.toggle("is-custom", Boolean(track.custom));
    els.nowIndex.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    els.playerMood.textContent = track.custom ? "本地导入" : track.mood;
    els.sceneKicker.textContent = track.scene || "MY SOUNDTRACK · 本地导入";
    els.trackTitle.textContent = track.title;
    els.trackDesc.textContent = track.description;
    els.discScene.textContent = track.custom ? "MY BGM" : `SCENE ${track.no || "??"}`;
    els.discGlyph.textContent = track.glyph || "♪";
    updateChips(track);

    els.trackTitle.title = track.custom && track.fileName ? track.fileName : "";
    restartClass(els.trackTitle, "is-swapping");
    restartClass(els.trackDesc, "is-swapping");
  }

  function updateStateUI() {
    const isPlaying = state.isPlaying;
    const playerState = isPlaying ? "playing" : state.started ? "paused" : "idle";
    els.player.dataset.state = playerState;

    const title = state.current ? state.current.title : "";
    els.playToggle.setAttribute("aria-label", `${isPlaying ? "暂停" : "播放"}${title ? ` ${title}` : ""} BGM`);
    els.playToggle.setAttribute("title", isPlaying ? "暂停" : "播放");
    els.playToggle.setAttribute("aria-pressed", String(isPlaying));

    if (state.current) {
      if (isPlaying) {
        els.discStatus.textContent = state.current.custom
          ? "本地音乐 · 循环播放中"
          : `正在播放 · ${state.current.bpm} BPM · 实时合成`;
      } else if (state.started) {
        els.discStatus.textContent = "已暂停 · 点击继续";
      } else {
        els.discStatus.textContent = state.current.custom
          ? "待播放 · 本地音乐，点击入戏"
          : "待播放 · 按下播放键入戏";
      }
    }

    document.title = isPlaying && state.current ? `▶ ${state.current.title} · 红果短剧 BGM` : "红果短剧 · BGM 放映厅";
    updateCards();
  }

  function updateCards() {
    state.tracks.forEach((track) => {
      const card = cardMap.get(track.id);
      if (!card) return;

      const isCurrent = Boolean(state.current && state.current.id === track.id);
      const isPlaying = isCurrent && state.isPlaying;

      card.classList.toggle("is-current", isCurrent);
      card.classList.toggle("is-playing", isPlaying);
      card.setAttribute("aria-label", `${isPlaying ? "暂停" : "播放"} ${track.title} BGM${isCurrent ? "（当前曲目）" : ""}`);

      const stateLabel = card.querySelector(".card-state");
      if (stateLabel) {
        stateLabel.textContent = isCurrent && state.started ? (isPlaying ? "正在播放" : "已暂停") : "";
      }
    });
  }

  function updateProgressUI() {
    if (!state.current) return;

    const duration = currentDurationSeconds();
    const elapsed = currentElapsedSeconds();
    const ratio = duration > 0 ? clamp(elapsed / duration, 0, 1) : 0;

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
    card.querySelector(".card-sub").textContent = track.tagline || (track.custom ? "本地音乐 · 循环播放" : "");
    card.querySelector(".card-foot-main").textContent = track.custom ? "LOCAL" : `${track.bpm} BPM`;
    card.querySelector(".card-foot-sub").textContent = track.custom
      ? `${track.fileType || "AUDIO"} · MY BGM`
      : track.keyName;
    card.querySelector(".card-glyph").textContent = track.glyph || "♪";
    card.setAttribute("aria-label", `播放 ${track.title} BGM`);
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

  function appendCustomCard(track) {
    createCard(track, state.tracks.length - 1);
    updateTrackCounters();
  }

  /* ---------------------------------------------------------
     导入本地音乐
     --------------------------------------------------------- */

  const CUSTOM_PALETTES = [
    { accent: "#c4a7ff", accent2: "#ff9c82" },
    { accent: "#8fd8c6", accent2: "#f6d27c" },
    { accent: "#ff9f7a", accent2: "#f5b8d0" },
    { accent: "#9fbcff", accent2: "#d9b8ff" },
  ];

  function handleImportedFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (!ensureAudio()) return;

    const audioFiles = files.filter(
      (file) => file.type.startsWith("audio/") || /\.(mp3|wav|m4a|aac|ogg|oga|flac|webm|opus)$/i.test(file.name)
    );

    if (!audioFiles.length) {
      showToast("没有识别到音频文件，请选择 MP3 / WAV / M4A 等格式");
      els.fileInput.value = "";
      return;
    }

    const customCount = state.tracks.filter((track) => track.custom).length;
    let firstImported = null;

    audioFiles.forEach((file, index) => {
      const extension = (file.name.split(".").pop() || "AUDIO").toUpperCase();
      const baseTitle = file.name.replace(/\.[^.]+$/, "").trim();
      const title = baseTitle || "本地 BGM";
      const palette = CUSTOM_PALETTES[(customCount + index) % CUSTOM_PALETTES.length];
      const track = {
        id: `local-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
        custom: true,
        title,
        fileName: file.name,
        fileType: extension,
        scene: "MY SOUNDTRACK · 本地导入",
        mood: "本地音乐 · 自定义",
        description: `你导入的本地 ${extension} 音频，无限循环播放。文件只保存在当前浏览器里，不会上传。`,
        tagline: "本地音乐 · 循环播放",
        tags: ["本地音乐", "循环播放"],
        glyph: "♪",
        accent: palette.accent,
        accent2: palette.accent2,
        url: URL.createObjectURL(file),
      };

      state.tracks.push(track);
      appendCustomCard(track);
      if (!firstImported) firstImported = track;
    });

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
    glow.addColorStop(0, rgba(rgbToHex(visual.colorA), active ? 0.13 : 0.055));
    glow.addColorStop(0.58, rgba(rgbToHex(visual.colorA), active ? 0.035 : 0.012));
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    canvas.fillStyle = glow;
    canvas.fillRect(0, 0, width, height);

    if (analyserNode && active && visual.freqData) {
      analyserNode.getByteFrequencyData(visual.freqData);
    }

    const nyquist = audioCtx ? audioCtx.sampleRate / 2 : 22050;
    const minHz = 42;
    const maxHz = 12000;
    const logRange = Math.log(maxHz / minHz);

    for (let index = 0; index < count; index += 1) {
      let target;

      if (active && analyserNode && visual.freqData) {
        const hz = minHz * Math.exp((index / (count - 1)) * logRange);
        const bin = clamp(Math.round((hz / nyquist) * visual.freqData.length), 0, visual.freqData.length - 1);
        const a = visual.freqData[bin] || 0;
        const b = visual.freqData[Math.min(visual.freqData.length - 1, bin + 1)] || 0;
        const c = visual.freqData[Math.max(0, bin - 1)] || 0;
        const raw = (a + b + c) / 765;
        target = Math.pow(raw, 1.45) * 1.2;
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

  function rgbToHex(rgb) {
    return `#${rgb.map((value) => clamp(value, 0, 255).toString(16).padStart(2, "0")).join("")}`;
  }

  /* ---------------------------------------------------------
     进度与音量的持续刷新
     --------------------------------------------------------- */

  let lastUiUpdate = 0;

  function frame(now) {
    drawVisualizer(now || performance.now());
    if (now - lastUiUpdate > 90) {
      lastUiUpdate = now;
      updateProgressUI();
    }
    window.requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------
     键盘与事件绑定
     --------------------------------------------------------- */

  function changeTrack(direction) {
    if (!state.tracks.length) return;
    const currentIndex = state.current ? state.tracks.findIndex((track) => track.id === state.current.id) : 0;
    const nextIndex = (currentIndex + direction + state.tracks.length) % state.tracks.length;
    const wasPlaying = state.isPlaying;
    selectTrack(state.tracks[nextIndex], wasPlaying);
  }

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
      if (!ensureAudio()) return;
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
      const duration = currentDurationSeconds();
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

    document.addEventListener("keydown", handleKeydown);

    document.addEventListener("visibilitychange", () => {
      if (playback && state.isPlaying) scheduleSynthEvents();
    });

    els.customAudio.addEventListener("loadedmetadata", () => {
      if (state.current && state.current.custom) updateProgressUI();
    });

    els.customAudio.addEventListener("error", () => {
      if (!state.current || !state.current.custom) return;
      state.isPlaying = false;
      updateStateUI();
      showToast("这段音频无法解码，请换一个文件格式");
    });

    els.customAudio.addEventListener("play", () => {
      if (state.current && state.current.custom) {
        state.isPlaying = true;
        state.started = true;
        updateStateUI();
      }
    });

    els.customAudio.addEventListener("pause", () => {
      if (!state.current || !state.current.custom) return;
      if (!els.customAudio.paused) return;
      if (els.customAudio.ended) return;
      state.isPlaying = false;
      updateStateUI();
      updateProgressUI();
    });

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
        els.customAudio.pause();
      } catch (error) {
        /* ignore */
      }
      stopSynth();
      if (timerWorker) {
        timerWorker.terminate();
        timerWorker = null;
      }
      if (timerWorkerUrl) {
        URL.revokeObjectURL(timerWorkerUrl);
        timerWorkerUrl = null;
      }
      state.tracks.forEach((track) => {
        if (track.custom && track.url) URL.revokeObjectURL(track.url);
      });
    });
  }

  /* ---------------------------------------------------------
     启动
     --------------------------------------------------------- */

  function init() {
    state.tracks = SCENES.slice();
    state.current = state.tracks[0];
    state.started = false;
    renderSceneCards();
    updateStageUI(state.current);
    updateStateUI();
    updateVolumeUI();
    updateProgressUI();
    bindEvents();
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
