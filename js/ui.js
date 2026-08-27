/* ui.js - screen navigation, level grid, flashcards, mode select, results, garage */
(function (global) {
  let currentLevel = null;
  let currentLevelIndex = 0;
  let flashIndex = 0;

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  function refreshCoinDisplays() {
    const coins = JPStorage.progress.coins;
    ['home-coins', 'levels-coins', 'garage-coins'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = coins.toLocaleString();
    });
  }

  function starDots(n) {
    let s = '';
    for (let i = 0; i < 3; i++) s += i < n ? '⭐' : '☆';
    return s;
  }

  function renderLevelGrid() {
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    JPLevels.LEVELS.forEach((level, i) => {
      const unlocked = JPStorage.isLevelUnlocked(i);
      const totalStars = JPStorage.levelTotalStars(level.id);
      const card = document.createElement('button');
      card.className = 'level-card' + (unlocked ? '' : ' locked');
      card.style.setProperty('--lvl-color', level.color);
      card.disabled = !unlocked;
      card.innerHTML = `
        <div class="level-emoji">${unlocked ? level.emoji : '🔒'}</div>
        <div class="level-title">${level.title}</div>
        <div class="level-subtitle">${level.subtitle}</div>
        <div class="level-stars">${unlocked ? starDots(Math.min(3, Math.round(totalStars / 3))) : ''}</div>
      `;
      if (unlocked) {
        card.addEventListener('click', () => openLevel(level, i));
      }
      grid.appendChild(card);
    });
    refreshCoinDisplays();
  }

  function openLevel(level, index) {
    currentLevel = level;
    currentLevelIndex = index;
    document.getElementById('modes-title').textContent = `${level.emoji} ${level.title}`;
    ['mc', 'typing', 'runner'].forEach((mode) => {
      const stars = JPStorage.getStars(level.id, mode);
      const el = document.querySelector(`.mode-stars[data-mode="${mode}"]`);
      if (el) el.textContent = starDots(stars);
    });
    showScreen('screen-modes');
  }

  function openLearn() {
    flashIndex = 0;
    document.getElementById('learn-title').textContent = `${currentLevel.emoji} ${currentLevel.title}`;
    renderFlashcard();
    showScreen('screen-learn');
  }

  function renderFlashcard() {
    const sample = currentLevel.sample;
    const n = sample[flashIndex];
    const r = JPNumbers.getReading(n);
    document.getElementById('fc-numeral').textContent = n.toLocaleString();
    document.getElementById('fc-kanji').textContent = r.kanji;
    document.getElementById('fc-hira').textContent = r.hiragana;
    document.getElementById('fc-romaji').textContent = r.romaji;
    document.getElementById('fc-counter').textContent = `${flashIndex + 1} / ${sample.length}`;
    JPAudio.speakNumber(n);
  }

  function flashPrev() {
    flashIndex = (flashIndex - 1 + currentLevel.sample.length) % currentLevel.sample.length;
    renderFlashcard();
  }

  function flashNext() {
    flashIndex = (flashIndex + 1) % currentLevel.sample.length;
    renderFlashcard();
  }

  function openMode(mode) {
    showScreen('screen-' + mode);
    if (mode === 'mc') JPGameMC.start(currentLevel);
    else if (mode === 'typing') JPGameTyping.start(currentLevel);
    else if (mode === 'runner') JPGameRunner.start(currentLevel);
  }

  function showResults(level, mode, correct, total, bestStreak) {
    const stars = JPGameCommon.starsFor(correct, total);
    const coins = JPGameCommon.coinsFor(correct, bestStreak);
    JPStorage.setStars(level.id, mode, stars);
    JPStorage.addCoins(coins);
    refreshCoinDisplays();

    document.getElementById('results-title').textContent =
      stars === 3 ? 'Perfect! 🎉' : stars >= 2 ? 'Great Job! 👏' : stars >= 1 ? 'Nice Try! 💪' : 'Keep Practicing! 🌱';
    document.getElementById('results-stars').textContent = starDots(stars);
    document.getElementById('results-summary').textContent = `${correct} / ${total} correct`;
    document.getElementById('results-coins').textContent = coins;

    showScreen('screen-results');
    if (stars >= 2) {
      JPAudio.sfx.levelup();
      const canvas = document.getElementById('confetti-canvas');
      requestAnimationFrame(() => JPConfetti.burst(canvas));
    }

    document.getElementById('results-retry').onclick = () => openMode(mode);
    document.getElementById('results-modes').onclick = () => openLevel(currentLevel, currentLevelIndex);
    document.getElementById('results-levels').onclick = () => renderLevelGridAndShow();
  }

  function renderLevelGridAndShow() {
    renderLevelGrid();
    showScreen('screen-levels');
  }

  function renderGarage() {
    const grid = document.getElementById('garage-grid');
    grid.innerHTML = '';
    const p = JPStorage.progress;
    JPStorage.SKINS.forEach((skin) => {
      const owned = p.unlockedSkins.includes(skin.id);
      const selected = p.selectedSkin === skin.id;
      const card = document.createElement('button');
      card.className = 'garage-card' + (selected ? ' selected' : '');
      card.style.setProperty('--skin-color', skin.color);
      card.innerHTML = `
        <div class="garage-emoji">${skin.emoji}</div>
        <div class="garage-label">${skin.label}</div>
        <div class="garage-cost">${owned ? (selected ? '✔ Equipped' : 'Tap to wear') : '🪙 ' + skin.cost}</div>
      `;
      card.addEventListener('click', () => {
        if (owned) {
          JPStorage.selectSkin(skin.id);
        } else if (p.coins >= skin.cost) {
          JPStorage.addCoins(-skin.cost);
          JPStorage.unlockSkin(skin.id);
          JPStorage.selectSkin(skin.id);
          JPAudio.sfx.levelup();
        } else {
          JPAudio.sfx.wrong();
          card.classList.add('shake');
          setTimeout(() => card.classList.remove('shake'), 400);
          return;
        }
        renderGarage();
        refreshCoinDisplays();
      });
      grid.appendChild(card);
    });
    refreshCoinDisplays();
  }

  global.JPUI = {
    showScreen,
    renderLevelGrid,
    openLevel,
    openLearn,
    openMode,
    showResults,
    renderGarage,
    refreshCoinDisplays,
    renderLevelGridAndShow,
    flashPrev,
    flashNext,
  };
})(window);
