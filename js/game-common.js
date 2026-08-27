/* game-common.js - shared quiz session logic used by all three game modes */
(function (global) {
  const QUESTIONS_PER_ROUND = 10;
  const LIVES = 3;

  function buildQuestions(level, count = QUESTIONS_PER_ROUND) {
    const values = JPLevels.pickQuestionValues(level, count);
    return values.map((v) => ({ value: v, reading: JPNumbers.getReading(v) }));
  }

  function buildChoices(correctValue, level, howMany = 4) {
    const distractors = JPLevels.buildDistractors(correctValue, level, howMany - 1);
    const values = JPLevels.shuffle([correctValue, ...distractors]);
    return values.map((v) => ({ value: v, reading: JPNumbers.getReading(v) }));
  }

  function starsFor(correct, total) {
    const pct = total === 0 ? 0 : correct / total;
    if (pct >= 0.9) return 3;
    if (pct >= 0.7) return 2;
    if (pct >= 0.5) return 1;
    return 0;
  }

  function coinsFor(correct, bestStreak) {
    return correct * 10 + bestStreak * 5;
  }

  function heartsHtml(livesLeft) {
    let s = '';
    for (let i = 0; i < LIVES; i++) s += i < livesLeft ? '❤️' : '🤍';
    return s;
  }

  global.JPGameCommon = {
    QUESTIONS_PER_ROUND,
    LIVES,
    buildQuestions,
    buildChoices,
    starsFor,
    coinsFor,
    heartsHtml,
  };
})(window);
