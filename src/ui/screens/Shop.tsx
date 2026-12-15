import React from 'react';
import { ArrowLeft, Coins, Heart, Shield, Rocket } from 'lucide-react';
import shipsData from '../../data/ships.json';
import { ShipConfig } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';

export const Shop: React.FC = () => {
  const { gold, inventory, unlockedShips, buyItem, buyShip, setScreen } = useGameStore();
  const ships = (shipsData as ShipConfig[]).filter((s) => s.price > 0);

  return (
    <div className="relative z-10 flex flex-col w-full h-full p-6 md:p-10 max-w-5xl mx-auto overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => setScreen('MAIN_MENU')}
          className="flex items-center gap-2 text-slate-300 hover:text-neon-cyan font-sci text-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          MENU
        </button>
        <h2 className="font-sci text-2xl font-bold text-white">CỬA HÀNG VŨ TRỤ</h2>
        <div className="flex items-center gap-2 bg-neon-amber/10 border border-neon-amber/30 px-4 py-1.5 rounded-xl">
          <Coins className="w-4 h-4 text-neon-amber" />
          <span className="font-sci font-bold text-neon-amber">{gold.toLocaleString()}</span>
        </div>
      </div>

      <h3 className="font-sci text-sm text-neon-cyan mb-3">VẬT PHẨM HỖ TRỢ</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-space-900/80 border border-slate-700 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-neon-pink/15 text-neon-pink">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <div className="font-sci font-bold text-white">Bộ Sửa Chữa (+50 HP)</div>
              <div className="text-xs text-slate-400">Đang có: {inventory.repairKit}</div>
            </div>
          </div>
          <button
            disabled={gold < 60}
            onClick={() => buyItem('repairKit', 60)}
            className="px-4 py-2 rounded-xl bg-neon-cyan text-space-950 font-sci font-bold text-xs disabled:opacity-40"
          >
            MUA 60G
          </button>
        </div>

        <div className="bg-space-900/80 border border-slate-700 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-neon-cyan/15 text-neon-cyan">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="font-sci font-bold text-white">Nạp Đầy Khiên</div>
              <div className="text-xs text-slate-400">Đang có: {inventory.shieldBoost}</div>
            </div>
          </div>
          <button
            disabled={gold < 80}
            onClick={() => buyItem('shieldBoost', 80)}
            className="px-4 py-2 rounded-xl bg-neon-cyan text-space-950 font-sci font-bold text-xs disabled:opacity-40"
          >
            MUA 80G
          </button>
        </div>
      </div>

      <h3 className="font-sci text-sm text-neon-purple mb-3">MỞ KHÓA PHI THUYỀN MỚI</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ships.map((ship) => {
          const owned = unlockedShips.includes(ship.id);
          return (
            <div
              key={ship.id}
              className="bg-space-900/80 border border-slate-700 rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 font-sci font-bold text-lg text-white mb-1">
                  <Rocket className="w-5 h-5" style={{ color: ship.color }} />
                  {ship.name}
                </div>
                <p className="text-xs text-slate-400 mb-4">{ship.description}</p>
              </div>
              <button
                disabled={owned || gold < ship.price}
                onClick={() => buyShip(ship.id, ship.price)}
                className="w-full py-2.5 rounded-xl bg-neon-amber text-space-950 font-sci font-bold text-xs disabled:opacity-40"
              >
                {owned ? 'ĐÃ SỞ HỮU' : `MỞ KHÓA (${ship.price}G)`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
