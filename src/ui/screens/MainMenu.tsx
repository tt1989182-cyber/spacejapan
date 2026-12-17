import React, { useState } from 'react';
import {
  Play,
  FastForward,
  Rocket,
  BookOpen,
  ShoppingBag,
  Settings,
  Coins,
  Sparkles,
  User,
  Volume2
} from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { soundManager } from '../../utils/soundManager';

export const MainMenu: React.FC = () => {
  const [audioLocked, setAudioLocked] = useState(() => soundManager.isAudioSuspended());
  const {
    playerName,
    level,
    exp,
    gold,
    unlockedSectors,
    setScreen,
    setSelectedSector,
    getLevelExpThreshold
  } = useGameStore();

  const expNeeded = getLevelExpThreshold(level);
  const expPercent = Math.min(100, Math.round((exp / expNeeded) * 100));
  const highestSector = Math.max(...unlockedSectors);

  const handleContinue = () => {
    setSelectedSector(highestSector);
    setScreen('PLAYING');
  };

  return (
    <div className="relative z-10 flex flex-col justify-between w-full h-full p-6 md:p-10 max-w-7xl mx-auto">
      {/* Top Player Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-space-900/70 backdrop-blur-md border border-neon-cyan/25 rounded-2xl px-6 py-3 shadow-lg shadow-neon-cyan/5">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-neon-cyan/15 border border-neon-cyan/40 flex items-center justify-center text-neon-cyan">
            <User className="w-6 h-6" />
          </div>
          <div>
            <div className="font-sci font-bold text-lg tracking-wider text-white">
              {playerName}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="text-neon-cyan font-semibold">LV.{level}</span>
              <div className="w-28 h-2 bg-space-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple"
                  style={{ width: `${expPercent}%` }}
                />
              </div>
              <span>
                {exp}/{expNeeded} EXP
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5">
          {audioLocked && (
            <button
              onClick={async () => {
                const ok = await soundManager.unlockAudio();
                if (ok) {
                  setAudioLocked(false);
                  soundManager.startBgm('menu');
                }
              }}
              className="flex items-center gap-1.5 bg-neon-cyan text-space-950 font-sci font-bold text-xs px-3 py-1.5 rounded-xl animate-pulse hover:brightness-110"
            >
              <Volume2 className="w-4 h-4" />
              BẬT NHẠC
            </button>
          )}
          <div className="flex items-center gap-2 bg-neon-amber/10 border border-neon-amber/30 px-4 py-1.5 rounded-xl">
            <Coins className="w-5 h-5 text-neon-amber" />
            <span className="font-sci font-bold text-neon-amber">{gold.toLocaleString()}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-neon-purple/10 border border-neon-purple/30 px-4 py-1.5 rounded-xl text-sm text-purple-200">
            <Sparkles className="w-4 h-4 text-neon-purple" />
            <span>Sector {highestSector}/5</span>
          </div>
        </div>
      </div>

      {/* Center Hero: Logo + Spaceship + Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-6">
        <div className="lg:col-span-7 flex flex-col items-start space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan text-xs font-sci tracking-widest uppercase">
            JLPT N5 • N4 • N3 Action Learning
          </div>
          <h1 className="font-sci text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none">
            <span className="text-white">SPACE</span>
            <br />
            <span className="bg-gradient-to-r from-neon-cyan via-sky-400 to-neon-purple bg-clip-text text-transparent">
              VOCABULARY JP
            </span>
          </h1>
          <p className="text-slate-300 max-w-xl text-sm sm:text-base leading-relaxed">
            Điều khiển phi thuyền vượt qua các vành đai thiên thạch và hạm đội địch.
            Hoàn thành ký tự tiếng Nhật còn thiếu để kích hoạt vũ khí tối thượng!
          </p>

          {/* Menu Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-xl pt-2">
            <button
              onClick={() => setScreen('SECTOR_SELECT')}
              className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 bg-gradient-to-r from-neon-cyan to-sky-500 hover:brightness-110 text-space-950 font-sci font-bold py-3.5 px-5 rounded-xl shadow-lg shadow-neon-cyan/25 transition-all active:scale-95"
            >
              <Play className="w-5 h-5 fill-current" />
              PLAY
            </button>

            <button
              onClick={handleContinue}
              className="flex items-center justify-center gap-2 bg-space-900/90 hover:bg-space-800 border border-neon-cyan/40 text-neon-cyan font-sci font-bold py-3.5 px-5 rounded-xl transition-all active:scale-95"
            >
              <FastForward className="w-5 h-5" />
              CONTINUE
            </button>

            <button
              onClick={() => setScreen('HANGAR')}
              className="flex items-center justify-center gap-2 bg-space-900/90 hover:bg-space-800 border border-slate-700 hover:border-neon-purple/60 text-white font-sci font-semibold py-3.5 px-5 rounded-xl transition-all active:scale-95"
            >
              <Rocket className="w-5 h-5 text-neon-purple" />
              HANGAR
            </button>

            <button
              onClick={() => setScreen('VOCABULARY')}
              className="flex items-center justify-center gap-2 bg-space-900/90 hover:bg-space-800 border border-slate-700 hover:border-neon-green/60 text-white font-sci font-semibold py-3.5 px-5 rounded-xl transition-all active:scale-95"
            >
              <BookOpen className="w-5 h-5 text-neon-green" />
              VOCABULARY
            </button>

            <button
              onClick={() => setScreen('SHOP')}
              className="flex items-center justify-center gap-2 bg-space-900/90 hover:bg-space-800 border border-slate-700 hover:border-neon-amber/60 text-white font-sci font-semibold py-3.5 px-5 rounded-xl transition-all active:scale-95"
            >
              <ShoppingBag className="w-5 h-5 text-neon-amber" />
              SHOP
            </button>

            <button
              onClick={() => setScreen('SETTINGS')}
              className="flex items-center justify-center gap-2 bg-space-900/90 hover:bg-space-800 border border-slate-700 hover:border-slate-400 text-white font-sci font-semibold py-3.5 px-5 rounded-xl transition-all active:scale-95"
            >
              <Settings className="w-5 h-5 text-slate-300" />
              SETTINGS
            </button>
          </div>
        </div>

        {/* Spaceship Visual Showcase */}
        <div className="lg:col-span-5 hidden lg:flex items-center justify-center">
          <div className="relative w-80 h-80 flex items-center justify-center animate-float-ship">
            <div className="absolute inset-0 rounded-full bg-neon-cyan/10 blur-3xl" />
            <svg viewBox="0 0 200 200" className="w-64 h-64 drop-shadow-[0_0_25px_rgba(0,240,255,0.45)]">
              {/* Engine Flame */}
              <polygon points="88,152 100,192 112,152" fill="#00F0FF" opacity="0.85" />
              <polygon points="93,152 100,178 107,152" fill="#FFFFFF" />
              {/* Wings */}
              <polygon points="100,25 32,140 80,130" fill="#1E293B" stroke="#00F0FF" strokeWidth="2.5" />
              <polygon points="100,25 168,140 120,130" fill="#1E293B" stroke="#00F0FF" strokeWidth="2.5" />
              {/* Main Fuselage */}
              <polygon points="100,14 76,145 100,156 124,145" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
              {/* Cockpit */}
              <polygon points="100,48 90,92 100,100 110,92" fill="#00F0FF" opacity="0.85" />
            </svg>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-slate-500 font-sci tracking-wider">
        WASD / ARROWS: DI CHUYỂN • SHIFT: NÉ NHANH • TỰ ĐỘNG BẮN • ĐIỀN KÝ TỰ TIẾNG NHẬT ĐỂ NÉ ĐÒN
      </div>
    </div>
  );
};
