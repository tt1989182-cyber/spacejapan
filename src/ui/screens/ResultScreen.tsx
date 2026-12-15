import React from 'react';
import { Trophy, Skull, RotateCcw, Home } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const ResultScreen: React.FC = () => {
  const { lastRunResult, setScreen } = useGameStore();
  if (!lastRunResult) return null;

  const isVictory = lastRunResult.victory;

  return (
    <div className="relative z-10 flex items-center justify-center w-full h-full p-6">
      <div className="w-full max-w-md bg-space-900/90 backdrop-blur-lg border-2 border-slate-700 rounded-3xl p-8 text-center shadow-2xl">
        <div className="flex justify-center mb-4">
          {isVictory ? (
            <div className="p-4 rounded-full bg-neon-amber/15 text-neon-amber">
              <Trophy className="w-12 h-12" />
            </div>
          ) : (
            <div className="p-4 rounded-full bg-neon-pink/15 text-neon-pink">
              <Skull className="w-12 h-12" />
            </div>
          )}
        </div>

        <h2
          className={`font-sci text-3xl font-black mb-2 ${
            isVictory ? 'text-neon-amber' : 'text-neon-pink'
          }`}
        >
          {isVictory ? 'VICTORY!' : 'GAME OVER'}
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          {isVictory
            ? `Bạn đã chinh phục Sector ${lastRunResult.sectorId}!`
            : `Phi thuyền đã bị phá hủy tại Sector ${lastRunResult.sectorId}.`}
        </p>

        <div className="space-y-2.5 bg-space-950/70 border border-slate-800 rounded-2xl p-4 text-sm mb-6">
          <div className="flex justify-between">
            <span className="text-slate-400">Tổng điểm:</span>
            <span className="font-sci font-bold text-white">{lastRunResult.score}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Kẻ địch tiêu diệt:</span>
            <span className="font-sci font-bold text-white">{lastRunResult.enemiesDefeated}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Từ vựng đúng / sai:</span>
            <span className="font-sci font-bold">
              <span className="text-neon-green">{lastRunResult.correctAnswers}</span> /{' '}
              <span className="text-neon-pink">{lastRunResult.wrongAnswers}</span>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Vàng nhận được:</span>
            <span className="font-sci font-bold text-neon-amber">+{lastRunResult.goldEarned}G</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">EXP nhận được:</span>
            <span className="font-sci font-bold text-neon-cyan">+{lastRunResult.expEarned} EXP</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setScreen('PLAYING')}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-neon-cyan text-space-950 font-sci font-bold text-sm hover:brightness-110"
          >
            <RotateCcw className="w-4 h-4" />
            CHƠI LẠI
          </button>
          <button
            onClick={() => setScreen('MAIN_MENU')}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 text-white font-sci font-bold text-sm hover:bg-slate-700"
          >
            <Home className="w-4 h-4" />
            MENU
          </button>
        </div>
      </div>
    </div>
  );
};
