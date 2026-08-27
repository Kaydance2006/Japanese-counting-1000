/* game-runner.js - "Arcade Dash" animated game: a runner/car/vine-swinger
 * races across the screen, moving forward one step per correct answer.
 */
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
    els.hearts = document.getElementById('runner-hearts');
    els.score = document.getElementById('runner-score');
    els.choices = document.getElementById('runner-choices');
    els.sprite = document.getElementById('runner-sprite');
    els.track = document.getElementById('runner-track');
    els.fill = document.getElementById('runner-progress-fill');
    els.stage = document.getElementById('runner-stage');
  }

  function applyTheme() {
    const skin = JPStorage.getSelectedSkin();
    els.sprite.textContent = skin.emoji;
    els.stage.dataset.theme = skin.theme;
    els.sprite.style.filter = `drop-shadow(0 4px 6px rgba(0,0,0,.35))`;
  }

  function start(lvl) {
    if (!els.hearts) cacheEls();
    level = lvl;
    questions = JPGameCommon.buildQuestions(level);
    index = 0;
    correct = 0;
    lives = JPGameCommon.LIVES;
    streak = 0;
    bestStreak = 0;
    applyTheme();
    els.sprite.style.left = '0%';
    els.fill.style.width = '0%';
    els.sprite.classList.remove('sprite-hit', 'sprite-jump', 'sprite-win');
    renderQuestion();
  }

  function renderQuestion() {
    locked = false;
    const q = questions[index];
    els.hearts.textContent = JPGameCommon.heartsHtml(lives);
    els.score.textContent = correct * 10 + streak * 5;

    const choices = JPGameCommon.buildChoices(q.value, level, 3);
    els.choices.innerHTML = '';
    choices.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn gate-btn';
      btn.innerHTML = `<div class="choice-kanji">${c.reading.kanji}</div><div class="choice-numeral">${c.value.toLocaleString()}</div>`;
      btn.addEventListener('click', () => onAnswer(c.value === q.value, btn));
      els.choices.appendChild(btn);
    });

    playCurrent();
  }

  function playCurrent() {
    JPAudio.speakNumber(questions[index].value);
  }

  function movSprite() {
    const pct = Math.min(100, Math.round(((index + 1) / questions.length) * 100));
    els.fill.style.width = pct + '%';
    els.sprite.style.left = `calc(${pct}% - 2.2rem)`;
  }

  function onAnswer(isCorrect, btn) {
    if (locked) return;
    locked = true;
    const q = questions[index];
    if (isCorrect) {
      correct++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
      btn.classList.add('choice-correct');
      els.sprite.classList.add('sprite-jump');
      JPAudio.sfx.swoosh();
      setTimeout(JPAudio.sfx.coin, 120);
      movSprite();
    } else {
      streak = 0;
      lives--;
      btn.classList.add('choice-wrong');
      els.sprite.classList.add('sprite-hit');
      JPAudio.sfx.wrong();
      highlightCorrect(q.value);
    }
    els.score.textContent = correct * 10 + streak * 5;
    setTimeout(() => {
      els.sprite.classList.remove('sprite-jump', 'sprite-hit');
      next();
    }, isCorrect ? 650 : 1100);
  }

  function highlightCorrect(correctValue) {
    [...els.choices.children].forEach((btn) => {
      if (btn.querySelector('.choice-numeral').textContent === correctValue.toLocaleString()) {
        btn.classList.add('choice-correct');
      }
    });
  }

  function next() {
    if (lives <= 0) {
      finish();
      return;
    }
    index++;
    if (index >= questions.length) {
      els.sprite.classList.add('sprite-win');
      JPAudio.sfx.levelup();
      setTimeout(finish, 600);
      return;
    }
    renderQuestion();
  }

  function finish() {
    JPUI.showResults(level, 'runner', correct, questions.length, bestStreak);
  }

  global.JPGameRunner = { start, playCurrent };
})(window);
