/* levels.js - the learning progression, from 1 up to 10,000 */
(function (global) {
  function range(a, b) {
    const out = [];
    for (let i = a; i <= b; i++) out.push(i);
    return out;
  }
  function step(a, b, s) {
    const out = [];
    for (let i = a; i <= b; i += s) out.push(i);
    return out;
  }
  function randInt(a, b) {
    return a + Math.floor(Math.random() * (b - a + 1));
  }

  const LEVELS = [
    {
      id: 'L0',
      title: 'Counting Buddies',
      subtitle: '1 - 10',
      emoji: '🔟',
      color: '#3ddc84',
      pool: () => range(1, 10),
      sample: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    },
    {
      id: 'L1',
      title: 'Just Past Ten',
      subtitle: '11 - 20',
      emoji: '✋',
      color: '#3d9ddc',
      pool: () => range(11, 20),
      sample: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    },
    {
      id: 'L2',
      title: 'Big Tens',
      subtitle: '10, 20, 30 ... 100',
      emoji: '🔢',
      color: '#9b59b6',
      pool: () => step(10, 100, 10),
      sample: step(10, 100, 10),
    },
    {
      id: 'L3',
      title: 'Mix It Up!',
      subtitle: '1 - 100',
      emoji: '🎲',
      color: '#e67e22',
      pool: () => range(1, 100),
      sample: [7, 13, 26, 42, 58, 61, 74, 89, 95, 100],
    },
    {
      id: 'L4',
      title: 'Hundred Club',
      subtitle: '100, 200 ... 900',
      emoji: '💯',
      color: '#e74c3c',
      pool: () => step(100, 900, 100),
      sample: step(100, 900, 100),
    },
    {
      id: 'L5',
      title: 'Triple Digits',
      subtitle: '100 - 1,000',
      emoji: '🎯',
      color: '#1abc9c',
      pool: () => range(100, 1000),
      sample: [101, 150, 234, 367, 480, 512, 690, 725, 888, 999],
    },
    {
      id: 'L6',
      title: 'Thousand Champs',
      subtitle: '1,000, 2,000 ... 9,000',
      emoji: '🚀',
      color: '#2980b9',
      pool: () => step(1000, 9000, 1000),
      sample: step(1000, 9000, 1000),
    },
    {
      id: 'L7',
      title: 'Four Digit Frenzy',
      subtitle: '1,000 - 9,999',
      emoji: '⚡',
      color: '#d35400',
      pool: () => range(1000, 9999),
      sample: [1001, 1234, 2500, 3333, 4567, 5800, 6420, 7777, 8901, 9999],
    },
    {
      id: 'L8',
      title: 'Ultimate Challenge',
      subtitle: '1 - 10,000',
      emoji: '🏆',
      color: '#f39c12',
      pool: () => range(1, 10000),
      sample: [1, 42, 100, 999, 1000, 4321, 8080, 9999, 10000],
    },
  ];

  function poolFor(level) {
    return level.pool();
  }

  /** Pick `count` distinct values from a level's pool (sampling if pool is large). */
  function pickQuestionValues(level, count) {
    const pool = poolFor(level);
    if (pool.length <= count) {
      return shuffle(pool.slice());
    }
    const chosen = new Set();
    while (chosen.size < count) {
      chosen.add(pool[randInt(0, pool.length - 1)]);
    }
    return Array.from(chosen);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /** Build plausible wrong-answer choices near the correct value. */
  function buildDistractors(correct, level, howMany) {
    const magnitude = correct >= 1000 ? 1000 : correct >= 100 ? 100 : correct >= 10 ? 10 : 1;
    const offsets = [-5, -2, -1, 1, 2, 5, -10, 10, -20, 20].map((o) => o * magnitude);
    const candidates = new Set();
    shuffle(offsets);
    for (const off of offsets) {
      const v = correct + off;
      if (v >= 1 && v <= 10000 && v !== correct) candidates.add(v);
      if (candidates.size >= howMany * 3) break;
    }
    let list = Array.from(candidates);
    shuffle(list);
    list = list.slice(0, howMany);
    // pad if we somehow don't have enough (edge of range)
    let guard = 0;
    while (list.length < howMany && guard < 50) {
      guard++;
      const v = randInt(Math.max(1, correct - 50), Math.min(10000, correct + 50));
      if (v !== correct && !list.includes(v)) list.push(v);
    }
    return list;
  }

  global.JPLevels = { LEVELS, poolFor, pickQuestionValues, buildDistractors, shuffle, randInt };
})(window);
