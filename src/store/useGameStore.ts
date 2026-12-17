import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  GameSettings,
  InventoryItems,
  JLPTLevel,
  RunResult,
  ScreenType,
  UpgradeLevels,
  VocabStatRecord
} from '../types/game';
import shipsData from '../data/ships.json';
import { ShipConfig } from '../types/game';
import { soundManager } from '../utils/soundManager';

interface GameState {
  currentScreen: ScreenType;
  selectedSectorId: number;
  lastRunResult: RunResult | null;

  // Player Profile
  playerName: string;
  level: number;
  exp: number;
  gold: number;
  unlockedSectors: number[];
  unlockedShips: string[];
  selectedShipId: string;
  upgrades: UpgradeLevels;
  inventory: InventoryItems;
  achievements: string[];
  vocabStats: Record<string, VocabStatRecord>;
  settings: GameSettings;

  // Actions
  setScreen: (screen: ScreenType) => void;
  setSelectedSector: (sectorId: number) => void;
  setPlayerName: (name: string) => void;
  addGoldAndExp: (gold: number, exp: number) => void;
  recordVocabAnswer: (vocabId: string, isCorrect: boolean) => void;
  finishRun: (result: RunResult) => void;
  upgradeStat: (stat: keyof UpgradeLevels, cost: number) => boolean;
  buyShip: (shipId: string, price: number) => boolean;
  selectShip: (shipId: string) => void;
  buyItem: (item: keyof InventoryItems, price: number) => boolean;
  consumeItem: (item: keyof InventoryItems) => boolean;
  updateSettings: (partial: Partial<GameSettings>) => void;
  getComputedShipStats: () => {
    hp: number;
    damage: number;
    speed: number;
    shield: number;
    energy: number;
    weaponLevel: number;
    weaponType: 'laser' | 'plasma' | 'missile';
    baseFireInterval: number;
    color: string;
  };
  getLevelExpThreshold: (lvl: number) => number;
  resetProgress: () => void;
}

const initialUpgrades: UpgradeLevels = {
  hp: 0,
  damage: 0,
  speed: 0,
  shield: 0,
  energy: 0,
  weapon: 0
};

const initialInventory: InventoryItems = {
  repairKit: 2,
  shieldBoost: 1,
  timeFreeze: 1
};

const initialSettings: GameSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  bgmVolume: 0.5,
  sfxVolume: 0.7,
  autoRomaji: true,
  showRomajiHint: true
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      currentScreen: 'MAIN_MENU',
      selectedSectorId: 1,
      lastRunResult: null,

      playerName: 'Pilot-01',
      level: 1,
      exp: 0,
      gold: 100,
      unlockedSectors: [1],
      unlockedShips: ['interceptor'],
      selectedShipId: 'interceptor',
      upgrades: { ...initialUpgrades },
      inventory: { ...initialInventory },
      achievements: [],
      vocabStats: {},
      settings: { ...initialSettings },

      setScreen: (screen) => set({ currentScreen: screen }),
      setSelectedSector: (sectorId) => set({ selectedSectorId: sectorId }),
      setPlayerName: (name) => set({ playerName: name.trim() || 'Pilot-01' }),

      getLevelExpThreshold: (lvl) => Math.floor(100 * Math.pow(1.35, lvl - 1)),

      addGoldAndExp: (goldToAdd, expToAdd) =>
        set((state) => {
          let newExp = state.exp + expToAdd;
          let newLevel = state.level;
          let threshold = get().getLevelExpThreshold(newLevel);
          while (newExp >= threshold) {
            newExp -= threshold;
            newLevel += 1;
            threshold = get().getLevelExpThreshold(newLevel);
          }
          return {
            gold: state.gold + goldToAdd,
            exp: newExp,
            level: newLevel
          };
        }),

      recordVocabAnswer: (vocabId, isCorrect) =>
        set((state) => {
          const prev = state.vocabStats[vocabId] || {
            vocabId,
            correctCount: 0,
            wrongCount: 0,
            lastPracticedAt: Date.now()
          };
          return {
            vocabStats: {
              ...state.vocabStats,
              [vocabId]: {
                ...prev,
                correctCount: prev.correctCount + (isCorrect ? 1 : 0),
                wrongCount: prev.wrongCount + (isCorrect ? 0 : 1),
                lastPracticedAt: Date.now()
              }
            }
          };
        }),

      finishRun: (result) => {
        get().addGoldAndExp(result.goldEarned, result.expEarned);
        set((state) => {
          const nextSector = result.sectorId + 1;
          const unlockedSectors =
            result.victory && nextSector <= 5 && !state.unlockedSectors.includes(nextSector)
              ? [...state.unlockedSectors, nextSector]
              : state.unlockedSectors;

          const newAchievements = [...state.achievements];
          if (result.victory && !newAchievements.includes('first_victory')) {
            newAchievements.push('first_victory');
          }
          if (result.maxCombo >= 5 && !newAchievements.includes('combo_5')) {
            newAchievements.push('combo_5');
          }

          return {
            unlockedSectors,
            achievements: newAchievements,
            lastRunResult: result,
            currentScreen: result.victory ? 'VICTORY' : 'GAME_OVER'
          };
        });
      },

      upgradeStat: (stat, cost) => {
        const state = get();
        if (state.gold < cost || state.upgrades[stat] >= 10) return false;
        set({
          gold: state.gold - cost,
          upgrades: {
            ...state.upgrades,
            [stat]: state.upgrades[stat] + 1
          }
        });
        return true;
      },

      buyShip: (shipId, price) => {
        const state = get();
        if (state.gold < price || state.unlockedShips.includes(shipId)) return false;
        set({
          gold: state.gold - price,
          unlockedShips: [...state.unlockedShips, shipId],
          selectedShipId: shipId
        });
        return true;
      },

      selectShip: (shipId) => {
        if (get().unlockedShips.includes(shipId)) {
          set({ selectedShipId: shipId });
        }
      },

      buyItem: (item, price) => {
        const state = get();
        if (state.gold < price) return false;
        set({
          gold: state.gold - price,
          inventory: {
            ...state.inventory,
            [item]: state.inventory[item] + 1
          }
        });
        return true;
      },

      consumeItem: (item) => {
        const state = get();
        if (state.inventory[item] <= 0) return false;
        set({
          inventory: {
            ...state.inventory,
            [item]: state.inventory[item] - 1
          }
        });
        return true;
      },

      updateSettings: (partial) => {
        set((state) => ({
          settings: { ...state.settings, ...partial }
        }));
        soundManager.syncBgmVolume();
      },

      getComputedShipStats: () => {
        const state = get();
        const ships = shipsData as ShipConfig[];
        const ship = ships.find((s) => s.id === state.selectedShipId) || ships[0];
        return {
          hp: ship.baseHp + state.upgrades.hp * 20,
          damage: ship.baseDamage + state.upgrades.damage * 8,
          speed: ship.baseSpeed + state.upgrades.speed * 18,
          shield: ship.baseShield + state.upgrades.shield * 15,
          energy: ship.baseEnergy + state.upgrades.energy * 15,
          weaponLevel: 1 + state.upgrades.weapon,
          weaponType: ship.weaponType,
          baseFireInterval: ship.baseFireInterval,
          color: ship.color
        };
      },

      resetProgress: () =>
        set({
          level: 1,
          exp: 0,
          gold: 100,
          unlockedSectors: [1],
          unlockedShips: ['interceptor'],
          selectedShipId: 'interceptor',
          upgrades: { ...initialUpgrades },
          inventory: { ...initialInventory },
          achievements: [],
          vocabStats: {}
        })
    }),
    {
      name: 'space-vocab-jp-storage',
      version: 1,
      migrate: (persistedState: unknown, version: number) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return {};
        }
        if (version === 0) {
          return {
            ...(persistedState as Record<string, unknown>)
          };
        }
        return persistedState as GameState;
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          try {
            localStorage.removeItem('space-vocab-jp-storage');
          } catch {
            // ignore storage errors
          }
        }
      }
    }
  )
);
