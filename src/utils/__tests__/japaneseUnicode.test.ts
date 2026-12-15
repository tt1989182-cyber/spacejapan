import { describe, it, expect } from 'vitest';
import {
  splitJapaneseKanaGroups,
  generateVocabQuestion,
  checkVocabAnswers
} from '../japaneseUnicode';
import { convertRomajiInput } from '../romajiConverter';
import { VocabItem } from '../../types/game';

describe('Japanese Kana Group & Unicode Processing', () => {
  it('splits としょかん into 4 kana groups (と・しょ・か・ん)', () => {
    expect(splitJapaneseKanaGroups('としょかん')).toEqual(['と', 'しょ', 'か', 'ん']);
  });

  it('keeps っ and ッ as independent kana groups', () => {
    expect(splitJapaneseKanaGroups('がっこう')).toEqual(['が', 'っ', 'こ', 'う']);
    expect(splitJapaneseKanaGroups('カップ')).toEqual(['カ', 'ッ', 'プ']);
  });

  it('preserves dakuten and handakuten', () => {
    expect(splitJapaneseKanaGroups('びょういん')).toEqual(['びょ', 'う', 'い', 'ん']);
    expect(splitJapaneseKanaGroups('パソコン')).toEqual(['パ', 'ソ', 'コ', 'ン']);
  });

  it('assigns correct time limits per JLPT level (N5=15s, N4=12s, N3=10s)', () => {
    const base: VocabItem = {
      id: 't1',
      word: 'がっこう',
      romaji: 'gakkou',
      meaning: 'Trường học',
      level: 'N5',
      script: 'hiragana'
    };
    expect(generateVocabQuestion({ ...base, level: 'N5' }).timeLimit).toBe(15);
    expect(generateVocabQuestion({ ...base, level: 'N4' }).timeLimit).toBe(12);
    expect(generateVocabQuestion({ ...base, level: 'N3' }).timeLimit).toBe(10);
  });

  it('validates multi-box answers strictly (one wrong box fails the whole answer)', () => {
    expect(checkVocabAnswers(['しょ', 'か'], ['しょ', 'か'])).toBe(true);
    expect(checkVocabAnswers(['しょ', 'が'], ['しょ', 'か'])).toBe(false);
    expect(checkVocabAnswers(['しょ', ''], ['しょ', 'か'])).toBe(false);
    expect(checkVocabAnswers(['しょ'], ['しょ', 'か'])).toBe(false);
  });

  it('converts Romaji to Hiragana and Katakana accurately', () => {
    expect(convertRomajiInput('sho', 'hiragana')).toBe('しょ');
    expect(convertRomajiInput('ka', 'hiragana')).toBe('か');
    expect(convertRomajiInput('pa', 'katakana')).toBe('パ');
  });
});
