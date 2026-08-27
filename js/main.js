/* main.js - bootstrap, global nav wiring, sound unlock, decorative petals */
(function () {
  function unlockAudioOnce() {
    JPAudio.unlock();
    document.getElementById('sound-banner').classList.add('hidden');
    document.removeEventListener('click', unlockAudioOnce);
    document.removeEventListener('keydown', unlockAudioOnce);
  }
  document.addEventListener('click', unlockAudioOnce);
  document.addEventListener('keydown', unlockAudioOnce);

  function spawnPetals() {
    const wrap = document.getElementById('petals');
    const emojis = ['🌸', '✨', '⭐'];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      p.textContent = emojis[i % emojis.length];
      p.style.left = Math.random() * 100 + 'vw';
      p.style.animationDuration = 8 + Math.random() * 10 + 's';
      p.style.animationDelay = Math.random() * 10 + 's';
      p.style.fontSize = 12 + Math.random() * 14 + 'px';
      wrap.appendChild(p);
    }
  }

  function wireNav() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        JPAudio.sfx.click();
        const target = btn.dataset.nav;
        if (target === 'screen-levels') JPUI.renderLevelGrid();
        JPUI.showScreen(target);
      });
    });

    document.getElementById('btn-play').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.renderLevelGrid();
      JPUI.showScreen('screen-levels');
    });
    document.getElementById('btn-garage').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.renderGarage();
      JPUI.showScreen('screen-garage');
    });

    document.getElementById('mode-learn').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.openLearn();
    });
    document.getElementById('mode-mc').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.openMode('mc');
    });
    document.getElementById('mode-typing').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.openMode('typing');
    });
    document.getElementById('mode-runner').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.openMode('runner');
    });

    document.getElementById('fc-speak').addEventListener('click', () => {
      const n = parseInt(document.getElementById('fc-numeral').textContent.replace(/,/g, ''), 10);
      JPAudio.speakNumber(n);
    });
    document.getElementById('mc-speak').addEventListener('click', () => JPGameMC.playCurrent());
    document.getElementById('typing-speak').addEventListener('click', () => JPGameTyping.playCurrent());
    document.getElementById('runner-speak').addEventListener('click', () => JPGameRunner.playCurrent());
  }

  document.addEventListener('DOMContentLoaded', () => {
    spawnPetals();
    wireNav();
    JPUI.refreshCoinDisplays();

    document.getElementById('fc-prev').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.flashPrev();
    });
    document.getElementById('fc-next').addEventListener('click', () => {
      JPAudio.sfx.click();
      JPUI.flashNext();
    });
    document.getElementById('fc-ready').addEventListener('click', () => {
      JPAudio.sfx.levelup();
      JPUI.showScreen('screen-modes');
    });

    if (!('speechSynthesis' in window)) {
      document.getElementById('sound-banner').textContent =
        '⚠️ Your browser cannot speak Japanese. Try Chrome for the best experience.';
    }
  });
})();
