# Kazu Quest! (数クエスト) 🔢

A browser game that teaches a beginner to count in Japanese, from **1 all the
way up to 10,000** — built for a young, easily-bored learner who needs things
introduced slowly, with lots of sound, animation, and rewards.

## How to run it

No build step, no install. Just serve the folder and open it in a browser
(Chrome recommended, for the best Japanese text-to-speech voice):

```bash
python3 -m http.server 8080
# then visit http://localhost:8080
```

Or host it as a static site (e.g. GitHub Pages) — it's plain HTML/CSS/JS.

## How it teaches

Progress is broken into 9 "worlds" that build up gradually:

1. **Counting Buddies** — 1 to 10
2. **Just Past Ten** — 11 to 20
3. **Big Tens** — 10, 20, 30 ... 100
4. **Mix It Up!** — random numbers 1-100
5. **Hundred Club** — 100, 200 ... 900
6. **Triple Digits** — random numbers 100-1,000
7. **Thousand Champs** — 1,000, 2,000 ... 9,000
8. **Four Digit Frenzy** — random numbers 1,000-9,999
9. **Ultimate Challenge** — fully mixed, 1 to 10,000

Each world unlocks the next once you earn at least one star. Inside a world
there are four activities:

- **Learn** — flashcards (kanji, hiragana, romaji, and a "hear it" button)
- **Listen & Choose** — hear the number spoken, pick the matching card
- **Type What You Hear** — hear the number, type its romaji reading
- **Arcade Dash** — the same listening challenge, but a runner / race car /
  vine-swinging character races across the screen and jumps forward on every
  correct answer

Coins earned from playing can be spent in the **Garage** to unlock new
characters and colors for the Arcade Dash game.

## Notes on the Japanese

The number reader correctly handles the sound changes real Japanese uses
(300 = さんびゃく *sanbyaku*, not *sanhyaku*; 600 = ろっぴゃく *roppyaku*;
8,000 = はっせん *hassen*, etc.), and accepts the everyday alternate readings
for 4, 7, and 9 (よん/し, なな/しち, きゅう/く) when typing answers.

Speech is generated live by the browser's built-in Japanese text-to-speech —
no audio files are shipped. Sound effects (correct/wrong/coins/level-up) are
synthesized with the Web Audio API for the same reason: everything works
offline except the spoken voice itself.
