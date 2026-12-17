export type JLPTLevel = 'N5' | 'N4' | 'N3';

export type ScreenType =
  | 'MAIN_MENU'
  | 'SECTOR_SELECT'
  | 'PLAYING'
  | 'HANGAR'
  | 'SHOP'
  | 'VOCABULARY'
  | 'SETTINGS'
  | 'GAME_OVER'
  | 'VICTORY';

export interface VocabItem {
  id: string;
  word: string; // Từ hoàn chỉnh (Hiragana/Katakana)
  kanji?: string; // Kanji nếu có
  romaji: string;
  meaning: string; // Nghĩa tiếng Việt
  level: JLPTLevel;
  script: 'hiragana' | 'katakana';
}

export interface VocabQuestion {
  vocab: VocabItem;
  maskedWord: string; // VD: がっこ＿
  missingChars: string; // Đáp án ghép: う
  missingGroups: string[]; // Mảng từng Kana Group bị khuyết: ['う'] hoặc ['しょ', 'か']
  missingIndices: number[]; // Vị trí các Kana Group bị khuyết
  timeLimit: number; // Thời gian trả lời (giây): N5=15, N4=12, N3=10
  attackEventId?: string; // ID sự kiện tấn công nguy hiểm gắn với câu hỏi
}

export interface VocabStatRecord {
  vocabId: string;
  correctCount: number;
  wrongCount: number;
  lastPracticedAt: number;
}

export interface ShipConfig {
  id: string;
  name: string;
  description: string;
  price: number;
  baseHp: number;
  baseDamage: number;
  baseSpeed: number;
  baseShield: number;
  baseEnergy: number;
  weaponType: 'laser' | 'plasma' | 'missile';
  baseFireInterval: number;
  color: string;
}

export interface SectorConfig {
  id: number;
  name: string;
  subtitle: string;
  jlptLevels: JLPTLevel[];
  bgColor: string;
  accentColor: string;
  enemyCount: number;
  bossName: string;
  bossHp: number;
  rewardGold: number;
  rewardExp: number;
}

export interface UpgradeLevels {
  hp: number;
  damage: number;
  speed: number;
  shield: number;
  energy: number;
  weapon: number;
}

export interface InventoryItems {
  repairKit: number;
  shieldBoost: number;
  timeFreeze: number;
}

export interface GameSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number;
  sfxVolume: number;
  autoRomaji: boolean;
  showRomajiHint: boolean;
}

export interface RunResult {
  victory: boolean;
  sectorId: number;
  score: number;
  enemiesDefeated: number;
  correctAnswers: number;
  wrongAnswers: number;
  goldEarned: number;
  expEarned: number;
  maxCombo: number;
}
