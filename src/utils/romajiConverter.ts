const ROMAJI_TO_HIRAGANA: Record<string, string> = {
  // 3-char combinations
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  tsu: 'つ', chi: 'ち', shi: 'し', fu: 'ふ',
  // 2-char
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', hu: 'ふ', he: 'へ', ho: 'ほ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wo: 'を', nn: 'ん',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  // 1-char vowels
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お'
};

function hiraganaToKatakana(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

/**
 * Chuyển đổi chuỗi Romaji đang gõ sang Hiragana (hoặc Katakana nếu targetScript = 'katakana').
 * Giữ nguyên các ký tự đã là tiếng Nhật.
 */
export function convertRomajiInput(
  input: string,
  targetScript: 'hiragana' | 'katakana' = 'hiragana'
): string {
  let result = '';
  let i = 0;
  const lower = input.toLowerCase();

  while (i < lower.length) {
    // Xử lý âm ngắt (double consonant) -> っ
    if (
      i + 1 < lower.length &&
      lower[i] === lower[i + 1] &&
      /[bcdfghjklmpqrstvwxyz]/.test(lower[i]) &&
      lower[i] !== 'n'
    ) {
      result += 'っ';
      i += 1;
      continue;
    }

    const sub3 = lower.slice(i, i + 3);
    if (ROMAJI_TO_HIRAGANA[sub3]) {
      result += ROMAJI_TO_HIRAGANA[sub3];
      i += 3;
      continue;
    }

    const sub2 = lower.slice(i, i + 2);
    if (ROMAJI_TO_HIRAGANA[sub2]) {
      result += ROMAJI_TO_HIRAGANA[sub2];
      i += 2;
      continue;
    }

    const sub1 = lower[i];
    if (ROMAJI_TO_HIRAGANA[sub1]) {
      result += ROMAJI_TO_HIRAGANA[sub1];
      i += 1;
      continue;
    }

    // 'n' đứng trước phụ âm (không phải y/n/nguyên âm) -> ん
    if (
      sub1 === 'n' &&
      i + 1 < lower.length &&
      !/[aiueoyn]/.test(lower[i + 1])
    ) {
      result += 'ん';
      i += 1;
      continue;
    }

    result += input[i];
    i += 1;
  }

  return targetScript === 'katakana' ? hiraganaToKatakana(result) : result;
}
