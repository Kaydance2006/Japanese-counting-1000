/* game-typing.js - "Type What You Hear" romaji typing game */
(function (global) {
  let level = null;
  let questions = [];
  let index = 0;
  let correct = 0;
  let lives = JPGameCommon.LIVES;
  let streak = 0;
  let bestStreak = 0;
  let locked = false;

  const els = {};
  function cacheEls() {
    els.hearts = document.getElementById('typing-hearts');
    els.qnum = document.getElementById('typing-qnum');
    els.qtotal = document.getElementById('typing-qtotal');
    els.form = document.getElementById('typing-form');
    els.input = document.getElementById('typing-input');
    els.feedback = document.getElementById('typing-feedback');
    els.speak = document.getElementById('typing-speak');
    els.streak = document.getElementById('typing-streak');
  }

  function start(lvl) {
    if (!els.hearts) {
      cacheEls();
      els.form.addEventListener('submit', (e) => {
        e.preventDefault();
        submit();
      });
    }
    level = lvl;
    questions = JPGameCommon.buildQuestions(level);
    index = 0;
    correct = 0;
    lives = JPGameCommon.LIVES;
    streak = 0;
    bestStreak = 0;
    els.qtotal.textContent = questions.length;
    renderQuestion();
  }

  function renderQuestion() {
    locked = false;
    const q = questions[index];
    els.qnum.textContent = index + 1;
    els.hearts.textContent = JPGameCommon.heartsHtml(lives);
    els.streak.style.visibility = streak > 1 ? 'visible' : 'hidden';
    els.streak.textContent = `🔥 x${streak}`;
    els.feedback.textContent = '';
    els.feedback.className = 'feedback';
    els.input.value = '';
    els.input.disabled = false;
    setTimeout(() => els.input.focus(), 50);
    playCurrent();
  }

  function playCurrent() {
    JPAudio.speakNumber(questions[index].value);
  }

  function submit() {
    if (locked) return;
    const q = questions[index];
    const typed = els.input.value.trim();
    if (!typed) return;
    locked = true;
    els.input.disabled = true;
    const isCorrect = JPNumbers.checkRomaji(q.value, typed);
    if (isCorrect) {
      correct++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
      els.feedback.textContent = `✔ ${q.reading.kanji} (${q.reading.romaji}) — Correct!`;
      els.feedback.className = 'feedback feedback-correct';
      JPAudio.sfx.correct();
      setTimeout(JPAudio.sfx.coin, 150);
    } else {
      streak = 0;
      lives--;
      els.feedback.textContent = `✘ It was ${q.value.toLocaleString()} — ${q.reading.kanji} (${q.reading.romaji})`;
      els.feedback.className = 'feedback feedback-wrong';
      JPAudio.sfx.wrong();
    }
    setTimeout(next, isCorrect ? 900 : 1400);
  }

  function next() {
    if (lives <= 0) {
      finish();
      return;
    }
    index++;
    if (index >= questions.length) {
      finish();
      return;
    }
    renderQuestion();
  }

  function finish() {
    JPUI.showResults(level, 'typing', correct, questions.length, bestStreak);
  }

  global.JPGameTyping = { start, playCurrent };
})(window);
