/* numbers.js
 * Generates Japanese kanji / hiragana / romaji readings for any integer
 * from 1 to 10000, including the standard sound changes (rendaku) for
 * hundreds (百) and thousands (千), and the alternate ones-digit readings
 * (4=yon/shi, 7=nana/shichi, 9=kyuu/ku) that Japanese speakers use
 * interchangeably.
 */
(function (global) {
  const DIGIT = {
    1: { kanji: '一', hira: 'いち', romaji: ['ichi'] },
    2: { kanji: '二', hira: 'に', romaji: ['ni'] },
    3: { kanji: '三', hira: 'さん', romaji: ['san'] },
    4: { kanji: '四', hira: 'よん', romaji: ['yon', 'shi'] },
    5: { kanji: '五', hira: 'ご', romaji: ['go'] },
    6: { kanji: '六', hira: 'ろく', romaji: ['roku'] },
    7: { kanji: '七', hira: 'なな', romaji: ['nana', 'shichi'] },
    8: { kanji: '八', hira: 'はち', romaji: ['hachi'] },
    9: { kanji: '九', hira: 'きゅう', romaji: ['kyuu', 'ku'] },
  };

  // Tens: 10, 20 ... 90. No sound changes.
  const TENS = {
    1: { kanji: '十', hira: 'じゅう', romaji: ['juu'] },
  };
  for (let d = 2; d <= 9; d++) {
    TENS[d] = {
      kanji: DIGIT[d].kanji + '十',
      hira: DIGIT[d].hira + 'じゅう',
      romaji: [DIGIT[d].romaji[0] + 'juu'],
    };
  }

  // Hundreds: 100, 200 ... 900. Rendaku on 3, 6, 8.
  const HUNDREDS = {
    1: { kanji: '百', hira: 'ひゃく', romaji: ['hyaku'] },
    2: { kanji: '二百', hira: 'にひゃく', romaji: ['nihyaku'] },
    3: { kanji: '三百', hira: 'さんびゃく', romaji: ['sanbyaku'] },
    4: { kanji: '四百', hira: 'よんひゃく', romaji: ['yonhyaku'] },
    5: { kanji: '五百', hira: 'ごひゃく', romaji: ['gohyaku'] },
    6: { kanji: '六百', hira: 'ろっぴゃく', romaji: ['roppyaku'] },
    7: { kanji: '七百', hira: 'ななひゃく', romaji: ['nanahyaku'] },
    8: { kanji: '八百', hira: 'はっぴゃく', romaji: ['happyaku'] },
    9: { kanji: '九百', hira: 'きゅうひゃく', romaji: ['kyuuhyaku'] },
  };

  // Thousands: 1000, 2000 ... 9000. Rendaku on 3, 8.
  const THOUSANDS = {
    1: { kanji: '千', hira: 'せん', romaji: ['sen'] },
    2: { kanji: '二千', hira: 'にせん', romaji: ['nisen'] },
    3: { kanji: '三千', hira: 'さんぜん', romaji: ['sanzen'] },
    4: { kanji: '四千', hira: 'よんせん', romaji: ['yonsen'] },
    5: { kanji: '五千', hira: 'ごせん', romaji: ['gosen'] },
    6: { kanji: '六千', hira: 'ろくせん', romaji: ['rokusen'] },
    7: { kanji: '七千', hira: 'ななせん', romaji: ['nanasen'] },
    8: { kanji: '八千', hira: 'はっせん', romaji: ['hassen'] },
    9: { kanji: '九千', hira: 'きゅうせん', romaji: ['kyuusen'] },
  };

  /** Normalize a romaji string for lenient comparison (kid-friendly typing). */
  function normalize(s) {
    return String(s)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z]/g, '')
      .replace(/(.)\1+/g, '$1'); // collapse doubled letters (juu->ju, roppyaku->ropyaku)
  }

  /**
   * Build the full reading for an integer 1..10000.
   * Returns { value, kanji, hiragana, romaji (primary), romajiVariants (all accepted spellings) }
   */
  function getReading(n) {
    if (n === 10000) {
      return {
        value: n,
        kanji: '一万',
        hiragana: 'いちまん',
        romaji: 'ichiman',
        romajiVariants: ['ichiman', 'man'],
      };
    }
    if (n < 1 || n > 9999) {
      throw new RangeError('getReading: n must be between 1 and 10000');
    }

    const thousands = Math.floor(n / 1000);
    const hundreds = Math.floor((n % 1000) / 100);
    const tens = Math.floor((n % 100) / 10);
    const ones = n % 10;

    let kanji = '';
    let hira = '';
    let romajiPrefix = '';

    if (thousands > 0) {
      kanji += THOUSANDS[thousands].kanji;
      hira += THOUSANDS[thousands].hira;
      romajiPrefix += THOUSANDS[thousands].romaji[0];
    }
    if (hundreds > 0) {
      kanji += HUNDREDS[hundreds].kanji;
      hira += HUNDREDS[hundreds].hira;
      romajiPrefix += HUNDREDS[hundreds].romaji[0];
    }
    if (tens > 0) {
      kanji += TENS[tens].kanji;
      hira += TENS[tens].hira;
      romajiPrefix += TENS[tens].romaji[0];
    }

    let romajiVariants;
    if (ones > 0) {
      kanji += DIGIT[ones].kanji;
      hira += DIGIT[ones].hira;
      romajiVariants = DIGIT[ones].romaji.map((r) => romajiPrefix + r);
    } else {
      romajiVariants = [romajiPrefix];
    }

    return {
      value: n,
      kanji,
      hiragana: hira,
      romaji: romajiVariants[0],
      romajiVariants,
    };
  }

  /** Check whether a user-typed romaji answer matches the number n. */
  function checkRomaji(n, typed) {
    const reading = getReading(n);
    const typedNorm = normalize(typed);
    if (!typedNorm) return false;
    return reading.romajiVariants.some((v) => normalize(v) === typedNorm);
  }

  global.JPNumbers = { getReading, checkRomaji, normalize };
})(window);
