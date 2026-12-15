import React from 'react';
import { ArrowLeft, Lock, Play, ShieldAlert } from 'lucide-react';
import sectorsData from '../../data/sectors.json';
import { SectorConfig } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';

export const SectorSelect: React.FC = () => {
  const { unlockedSectors, setSelectedSector, setScreen } = useGameStore();
  const sectors = sectorsData as SectorConfig[];

  const handleStart = (sectorId: number) => {
    setSelectedSector(sectorId);
    setScreen('PLAYING');
  };

  return (
    <div className="relative z-10 flex flex-col w-full h-full p-6 md:p-10 max-w-6xl mx-auto overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => setScreen('MAIN_MENU')}
          className="flex items-center gap-2 text-slate-300 hover:text-neon-cyan font-sci text-sm transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          QUAY LẠI MENU
        </button>
        <h2 className="font-sci text-2xl md:text-3xl font-bold text-white tracking-wider">
          CHỌN KHU VỰC CHIẾN ĐẤU
        </h2>
        <div className="w-28" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sectors.map((sector) => {
          const isUnlocked = unlockedSectors.includes(sector.id);
          return (
            <div
              key={sector.id}
              className={`relative flex flex-col justify-between p-6 rounded-2xl border backdrop-blur-md transition-all ${
                isUnlocked
                  ? 'bg-space-900/80 border-neon-cyan/35 hover:border-neon-cyan shadow-lg shadow-neon-cyan/5'
                  : 'bg-space-900/40 border-slate-800 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-xs font-sci font-bold px-2.5 py-1 rounded-md"
                    style={{
                      backgroundColor: `${sector.accentColor}22`,
                      color: sector.accentColor
                    }}
                  >
                    {sector.jlptLevels.join(' / ')}
                  </span>
                  {!isUnlocked && <Lock className="w-5 h-5 text-slate-500" />}
                </div>
                <h3 className="font-sci text-xl font-bold text-white mb-1">{sector.name}</h3>
                <p className="text-xs text-slate-400 mb-4">{sector.subtitle}</p>

                <div className="space-y-1.5 text-xs text-slate-300 bg-space-950/60 p-3 rounded-xl border border-slate-800">
                  <div className="flex justify-between">
                    <span>Số lượng địch:</span>
                    <span className="font-semibold text-white">{sector.enemyCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Boss:</span>
                    <span className="font-semibold text-neon-pink flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {sector.bossName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thưởng:</span>
                    <span className="font-semibold text-neon-amber">
                      +{sector.rewardGold}G / +{sector.rewardExp} EXP
                    </span>
                  </div>
                </div>
              </div>

              <button
                disabled={!isUnlocked}
                onClick={() => handleStart(sector.id)}
                className={`mt-5 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sci font-bold text-sm transition-all ${
                  isUnlocked
                    ? 'bg-neon-cyan text-space-950 hover:brightness-110 active:scale-95'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                {isUnlocked ? 'XUẤT KÍCH' : 'CHƯA MỞ KHÓA'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
