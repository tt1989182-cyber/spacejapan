import { JLPTLevel, VocabItem, VocabQuestion } from '../types/game';

const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });

// Các kana nhỏ hợp lệ để ghép với ký tự đứng trước (yoon / small kana).
// Lưu ý: っ và ッ KHÔNG nằm trong danh sách này vì chúng là Kana Group độc lập.
const SMALL_COMBINING_KANA = new Set([
  'ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ',
  'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ'
]);

/**
 * Tách chuỗi tiếng Nhật thành mảng các Kana Group hoàn chỉnh:
 * 1. Chuẩn hóa Unicode NFC (giữ nguyên dakuten / handakuten).
 * 2. Tách grapheme bằng Intl.Segmenter.
 * 3. Gộp kana nhỏ hợp lệ (ゃ, ゅ, ょ, ァ...) với ký tự đứng trước.
 * 4. Giữ っ và ッ là nhóm độc lập.
 */
export function splitJapaneseKanaGroups(text: string): string[] {
  const normalized = text.normalize('NFC');
  const graphemes = Array.from(segmenter.segment(normalized), (s) => s.segment);
  const groups: string[] = [];

  for (const g of graphemes) {
    if (SMALL_COMBINING_KANA.has(g) && groups.length > 0) {
      groups[groups.length - 1] += g;
    } else {
      groups.push(g);
    }
  }
  return groups;
}

/**
 * Xác định số lượng Kana Group cần làm khuyết dựa trên cấp độ JLPT:
 * N5: 1 | N4: 1–2 | N3: 2–4
 */
function getMissingCount(level: JLPTLevel, groupCount: number): number {
  if (groupCount <= 1) return 1;
  if (level === 'N5') return 1;
  if (level === 'N4') return Math.min(groupCount - 1, Math.random() < 0.5 ? 1 : 2);
  const target = Math.floor(Math.random() * 3) + 2; // 2, 3, 4
  return Math.min(Math.max(1, groupCount - 1), target);
}

/**
 * Tạo câu hỏi điền Kana Group còn thiếu duy nhất từ một VocabItem.
 */
export function generateVocabQuestion(vocab: VocabItem): VocabQuestion {
  const groups = splitJapaneseKanaGroups(vocab.word);
  const count = getMissingCount(vocab.level, groups.length);

  const indices = Array.from({ length: groups.length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const missingIndices = indices.slice(0, count).sort((a, b) => a - b);

  const missingGroups = missingIndices.map((idx) => groups[idx]);
  const missingChars = missingGroups.join('');
  const maskedWord = groups
    .map((grp, idx) => (missingIndices.includes(idx) ? '＿' : grp))
    .join('');

  // Thời gian chuẩn theo kế hoạch: N5=15s, N4=12s, N3=10s
  const timeLimit = vocab.level === 'N5' ? 15 : vocab.level === 'N4' ? 12 : 10;

  return {
    vocab,
    maskedWord,
    missingChars,
    missingGroups,
    missingIndices,
    timeLimit
  };
}

/**
 * Kiểm tra mảng đáp án theo từng ô (1 ô = 1 Kana Group).
 * Chỉ cần 1 ô sai hoặc thiếu -> trả về false.
 */
export function checkVocabAnswers(userInputs: string[], expectedGroups: string[]): boolean {
  if (userInputs.length !== expectedGroups.length) return false;
  for (let i = 0; i < expectedGroups.length; i++) {
    const cleanInput = (userInputs[i] || '').normalize('NFC').replace(/\s+/g, '');
    const cleanExpected = expectedGroups[i].normalize('NFC').replace(/\s+/g, '');
    if (cleanInput.length === 0 || cleanInput !== cleanExpected) {
      return false;
    }
  }
  return true;
}
