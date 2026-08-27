/* audio.js
 * All sound in this game is generated procedurally with the Web Audio API
 * (no external audio files to download), plus the browser's built-in
 * SpeechSynthesis API to actually *speak* the Japanese numbers.
 */
(function (global) {
  let ctx = null;
  let unlocked = false;
  let jaVoice = null;
  let voicesReady = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /** Call this once from a real user click to satisfy autoplay policies. */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ensureCtx();
    pickVoice();
  }

  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const all = window.speechSynthesis.getVoices();
    if (!all.length) return;
    voicesReady = true;
    jaVoice =
      all.find((v) => v.lang === 'ja-JP') ||
      all.find((v) => v.lang && v.lang.startsWith('ja')) ||
      null;
  }

  if ('speechSynthesis' in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  function hasJapaneseVoice() {
    return !!jaVoice;
  }

  /** Play a single tone. */
  function tone(freq, start, dur, type = 'sine', peakGain = 0.2) {
    const c = ensureCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + start);
    gain.gain.setValueAtTime(0, c.currentTime + start);
    gain.gain.linearRampToValueAtTime(peakGain, c.currentTime + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + dur + 0.05);
  }

  const sfx = {
    click() {
      tone(500, 0, 0.06, 'square', 0.08);
    },
    correct() {
      tone(523.25, 0, 0.12, 'sine', 0.2); // C5
      tone(659.25, 0.09, 0.12, 'sine', 0.2); // E5
      tone(783.99, 0.18, 0.18, 'sine', 0.22); // G5
    },
    wrong() {
      tone(220, 0, 0.16, 'sawtooth', 0.15);
      tone(164.81, 0.12, 0.22, 'sawtooth', 0.15);
    },
    coin() {
      tone(988, 0, 0.08, 'square', 0.12);
      tone(1318.5, 0.06, 0.14, 'square', 0.14);
    },
    levelup() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, i * 0.11, 0.2, 'triangle', 0.22)
      );
    },
    lifeLost() {
      tone(200, 0, 0.3, 'sawtooth', 0.18);
    },
    swoosh() {
      tone(900, 0, 0.08, 'sine', 0.1);
      tone(300, 0.05, 0.12, 'sine', 0.08);
    },
  };

  /** Speak a number aloud in Japanese. Returns true if a speech request was made. */
  function speakNumber(n, rate = 0.85) {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    // Speak the kanji reading (not the bare digit string) so the TTS engine
    // pronounces it unambiguously instead of risking a digit-by-digit read.
    const text = global.JPNumbers ? global.JPNumbers.getReading(n).kanji : String(n);
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = rate;
    utter.pitch = 1.05;
    if (jaVoice) utter.voice = jaVoice;
    window.speechSynthesis.speak(utter);
    return true;
  }

  global.JPAudio = { unlock, sfx, speakNumber, hasJapaneseVoice };
})(window);
