/* game-mc.js - "Listen & Choose" multiple choice game */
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
    els.hearts = document.getElementById('mc-hearts');
    els.qnum = document.getElementById('mc-qnum');
    els.qtotal = document.getElementById('mc-qtotal');
    els.choices = document.getElementById('mc-choices');
    els.speak = document.getElementById('mc-speak');
    els.streak = document.getElementById('mc-streak');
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

    const choices = JPGameCommon.buildChoices(q.value, level, 4);
    els.choices.innerHTML = '';
    choices.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<div class="choice-kanji">${c.reading.kanji}</div><div class="choice-numeral">${c.value.toLocaleString()}</div>`;
      btn.addEventListener('click', () => onAnswer(c.value === q.value, btn));
      els.choices.appendChild(btn);
    });

    playCurrent();
  }

  function playCurrent() {
    JPAudio.speakNumber(questions[index].value);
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
      JPAudio.sfx.correct();
      setTimeout(JPAudio.sfx.coin, 150);
    } else {
      streak = 0;
      lives--;
      btn.classList.add('choice-wrong');
      JPAudio.sfx.wrong();
      highlightCorrect(q.value);
    }
    setTimeout(next, isCorrect ? 700 : 1100);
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
      finish();
      return;
    }
    renderQuestion();
  }

  function finish() {
    JPUI.showResults(level, 'mc', correct, questions.length, bestStreak);
  }

  global.JPGameMC = { start, playCurrent };
})(window);
