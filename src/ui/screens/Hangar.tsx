import React from 'react';
import { ArrowLeft, Coins, Rocket, ArrowUpCircle, Check } from 'lucide-react';
import shipsData from '../../data/ships.json';
import { ShipConfig, UpgradeLevels } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';

const STAT_LABELS: { key: keyof UpgradeLevels; label: string; bonus: string }[] = [
  { key: 'hp', label: 'Giáp (HP)', bonus: '+20 HP' },
  { key: 'damage', label: 'Sát thương', bonus: '+8 DMG' },
  { key: 'speed', label: 'Tốc độ bay', bonus: '+18 SPD' },
  { key: 'shield', label: 'Khiên (Shield)', bonus: '+15 SHD' },
  { key: 'energy', label: 'Năng lượng', bonus: '+15 ENG' },
  { key: 'weapon', label: 'Cấp Vũ khí', bonus: 'Đạn đa tia' }
];

export const Hangar: React.FC = () => {
  const {
    gold,
    upgrades,
    unlockedShips,
    selectedShipId,
    upgradeStat,
    selectShip,
    getComputedShipStats,
    setScreen
  } = useGameStore();

  const ships = shipsData as ShipConfig[];
  const stats = getComputedShipStats();

  return (
    <div className="relative z-10 flex flex-col w-full h-full p-6 md:p-10 max-w-6xl mx-auto overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setScreen('MAIN_MENU')}
          className="flex items-center gap-2 text-slate-300 hover:text-neon-cyan font-sci text-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          MENU
        </button>
        <h2 className="font-sci text-2xl font-bold text-white">HANGAR & NÂNG CẤP</h2>
        <div className="flex items-center gap-2 bg-neon-amber/10 border border-neon-amber/30 px-4 py-1.5 rounded-xl">
          <Coins className="w-4 h-4 text-neon-amber" />
          <span className="font-sci font-bold text-neon-amber">{gold.toLocaleString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ship Selection */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-sci text-sm text-neon-cyan tracking-wider">PHI THUYỀN CỦA BẠN</h3>
          {ships.map((ship) => {
            const isUnlocked = unlockedShips.includes(ship.id);
            const isSelected = selectedShipId === ship.id;
            return (
              <div
                key={ship.id}
                className={`p-4 rounded-2xl border backdrop-blur-md transition-all ${
                  isSelected
                    ? 'bg-space-900/90 border-neon-cyan shadow-lg shadow-neon-cyan/10'
                    : 'bg-space-900/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 font-sci font-bold text-white">
                    <Rocket className="w-4 h-4" style={{ color: ship.color }} />
                    {ship.name}
                  </div>
                  {isSelected && (
                    <span className="text-xs font-sci text-neon-cyan flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> ĐANG DÙNG
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mb-3">{ship.description}</p>
                {isUnlocked ? (
                  <button
                    onClick={() => selectShip(ship.id)}
                    disabled={isSelected}
                    className="w-full py-2 rounded-xl text-xs font-sci font-bold bg-slate-800 hover:bg-neon-cyan hover:text-space-950 text-white disabled:opacity-40 transition-colors"
                  >
                    {isSelected ? 'ĐÃ TRANG BỊ' : 'CHỌN PHI THUYỀN'}
                  </button>
                ) : (
                  <div className="text-xs text-slate-500 font-sci">
                    Mở khóa tại Cửa hàng ({ship.price}G)
                  </div>
                )}
              </div>
            );
          })}

          {/* Current Computed Stats */}
          <div className="bg-space-900/80 border border-slate-700 rounded-2xl p-4 text-xs space-y-1.5">
            <div className="font-sci text-slate-300 mb-2">THÔNG SỐ THỰC TẾ HIỆN TẠI</div>
            <div className="flex justify-between"><span>HP:</span><span className="text-neon-pink font-bold">{stats.hp}</span></div>
            <div className="flex justify-between"><span>Sát thương:</span><span className="text-neon-amber font-bold">{stats.damage}</span></div>
            <div className="flex justify-between"><span>Tốc độ:</span><span className="text-neon-cyan font-bold">{stats.speed}</span></div>
            <div className="flex justify-between"><span>Khiên:</span><span className="text-sky-400 font-bold">{stats.shield}</span></div>
          </div>
        </div>

        {/* Stat Upgrades */}
        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-sci text-sm text-neon-purple tracking-wider">NÂNG CẤP HỆ THỐNG</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STAT_LABELS.map(({ key, label, bonus }) => {
              const lvl = upgrades[key];
              const cost = Math.floor(80 * Math.pow(1.4, lvl));
              const isMax = lvl >= 10;
              return (
                <div
                  key={key}
                  className="bg-space-900/80 border border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-sci font-bold text-white text-sm">{label}</span>
                      <span className="text-xs font-sci text-neon-cyan">LV.{lvl}/10</span>
                    </div>
                    <div className="text-xs text-slate-400 mb-3">Mỗi cấp: {bonus}</div>
                    <div className="w-full h-2 bg-space-950 rounded-full overflow-hidden mb-4">
                      <div
                        className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple"
                        style={{ width: `${lvl * 10}%` }}
                      />
                    </div>
                  </div>
                  <button
                    disabled={isMax || gold < cost}
                    onClick={() => upgradeStat(key, cost)}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-sci font-bold text-xs bg-neon-purple/20 hover:bg-neon-purple text-white border border-neon-purple/50 disabled:opacity-40 transition-all"
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    {isMax ? 'TỐI ĐA' : `NÂNG CẤP (${cost}G)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
