/* storage.js - localStorage-backed progress tracking */
(function (global) {
  const KEY = 'jpCounting.progress.v1';

  const SKINS = [
    { id: 'runner-green', theme: 'runner', label: 'Track Runner', emoji: '🏃', cost: 0, color: '#3ddc84' },
    { id: 'runner-blue', theme: 'runner', label: 'Blue Blazer', emoji: '🏃', cost: 100, color: '#3d9ddc' },
    { id: 'car-red', theme: 'car', label: 'Red Racer', emoji: '🚗', cost: 150, color: '#e74c3c' },
    { id: 'car-yellow', theme: 'car', label: 'Yellow Bolt', emoji: '🚕', cost: 250, color: '#f1c40f' },
    { id: 'vine-monkey', theme: 'vine', label: 'Vine Swinger', emoji: '🐵', cost: 350, color: '#8b5a2b' },
    { id: 'vine-ninja', theme: 'vine', label: 'Ninja Swinger', emoji: '🥷', cost: 500, color: '#5a4fcf' },
  ];

  function defaults() {
    return {
      coins: 0,
      stars: {}, // { [levelId]: { mc: 0, typing: 0, runner: 0 } }
      unlockedSkins: ['runner-green'],
      selectedSkin: 'runner-green',
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const parsed = JSON.parse(raw);
      return Object.assign(defaults(), parsed);
    } catch (e) {
      return defaults();
    }
  }

  function save(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch (e) {
      /* storage unavailable, ignore */
    }
  }

  let progress = load();

  function addCoins(n) {
    progress.coins = Math.max(0, progress.coins + n);
    save(progress);
    return progress.coins;
  }

  function getStars(levelId, mode) {
    return (progress.stars[levelId] && progress.stars[levelId][mode]) || 0;
  }

  function setStars(levelId, mode, stars) {
    if (!progress.stars[levelId]) progress.stars[levelId] = { mc: 0, typing: 0, runner: 0 };
    progress.stars[levelId][mode] = Math.max(progress.stars[levelId][mode] || 0, stars);
    save(progress);
  }

  function levelTotalStars(levelId) {
    const s = progress.stars[levelId];
    if (!s) return 0;
    return (s.mc || 0) + (s.typing || 0) + (s.runner || 0);
  }

  function isLevelUnlocked(levelIndex) {
    if (levelIndex === 0) return true;
    // unlocked once the previous level has at least 1 star in any mode
    return levelTotalStars('L' + levelIndex) > 0;
  }

  function unlockSkin(skinId) {
    if (!progress.unlockedSkins.includes(skinId)) {
      progress.unlockedSkins.push(skinId);
      save(progress);
    }
  }

  function selectSkin(skinId) {
    progress.selectedSkin = skinId;
    save(progress);
  }

  function getSelectedSkin() {
    return SKINS.find((s) => s.id === progress.selectedSkin) || SKINS[0];
  }

  global.JPStorage = {
    get progress() {
      return progress;
    },
    SKINS,
    addCoins,
    getStars,
    setStars,
    levelTotalStars,
    isLevelUnlocked,
    unlockSkin,
    selectSkin,
    getSelectedSkin,
  };
})(window);
