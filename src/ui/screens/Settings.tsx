import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, Volume2 } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

export const Settings: React.FC = () => {
  const { playerName, settings, setPlayerName, updateSettings, resetProgress, setScreen } =
    useGameStore();
  const [nameInput, setNameInput] = useState(playerName);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveName = () => {
    setPlayerName(nameInput);
  };

  return (
    <div className="relative z-10 flex flex-col w-full h-full p-6 md:p-10 max-w-3xl mx-auto overflow-y-auto">
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => setScreen('MAIN_MENU')}
          className="flex items-center gap-2 text-slate-300 hover:text-neon-cyan font-sci text-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          MENU
        </button>
        <h2 className="font-sci text-2xl font-bold text-white">CÀI ĐẶT HỆ THỐNG</h2>
        <div className="w-16" />
      </div>

      <div className="space-y-6 bg-space-900/80 border border-slate-700/80 rounded-2xl p-6 backdrop-blur-md">
        {/* Pilot Name */}
        <div>
          <label className="block text-sm font-sci text-slate-300 mb-2">TÊN PHI CÔNG</label>
          <div className="flex gap-3">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={18}
              className="flex-1 bg-space-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-neon-cyan"
            />
            <button
              onClick={handleSaveName}
              className="px-5 py-2.5 bg-neon-cyan text-space-950 font-sci font-bold rounded-xl hover:brightness-110"
            >
              LƯU
            </button>
          </div>
        </div>

        {/* Audio */}
        <div className="space-y-4 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-2 text-sm font-sci text-neon-cyan">
            <Volume2 className="w-4 h-4" />
            ÂM THANH
          </div>
          <div>
            <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
              <span>Nhạc nền (BGM)</span>
              <div className="flex items-center gap-3">
                <span>{Math.round(settings.bgmVolume * 100)}%</span>
                <button
                  type="button"
                  onClick={() => updateSettings({ bgmEnabled: !(settings.bgmEnabled ?? true) })}
                  className={`px-2.5 py-0.5 rounded-md font-sci font-bold text-[11px] ${
                    (settings.bgmEnabled ?? true)
                      ? 'bg-neon-cyan text-space-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {(settings.bgmEnabled ?? true) ? 'BẬT' : 'TẮT'}
                </button>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.bgmVolume}
              onChange={(e) => updateSettings({ bgmVolume: parseFloat(e.target.value) })}
              className="w-full accent-neon-cyan"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
              <span>Hiệu ứng (SFX)</span>
              <div className="flex items-center gap-3">
                <span>{Math.round(settings.sfxVolume * 100)}%</span>
                <button
                  type="button"
                  onClick={() => updateSettings({ sfxEnabled: !(settings.sfxEnabled ?? true) })}
                  className={`px-2.5 py-0.5 rounded-md font-sci font-bold text-[11px] ${
                    (settings.sfxEnabled ?? true)
                      ? 'bg-neon-cyan text-space-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {(settings.sfxEnabled ?? true) ? 'BẬT' : 'TẮT'}
                </button>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              onChange={(e) => updateSettings({ sfxVolume: parseFloat(e.target.value) })}
              className="w-full accent-neon-cyan"
            />
          </div>
        </div>

        {/* Input & Learning */}
        <div className="space-y-3 pt-2 border-t border-slate-800">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-slate-200">
              Tự động chuyển Romaji → Kana khi gõ (VD: ka → か)
            </span>
            <input
              type="checkbox"
              checked={settings.autoRomaji}
              onChange={(e) => updateSettings({ autoRomaji: e.target.checked })}
              className="w-5 h-5 accent-neon-cyan"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-slate-200">Hiển thị gợi ý Romaji trên câu hỏi</span>
            <input
              type="checkbox"
              checked={settings.showRomajiHint}
              onChange={(e) => updateSettings({ showRomajiHint: e.target.checked })}
              className="w-5 h-5 accent-neon-cyan"
            />
          </label>
        </div>

        {/* Reset */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Xóa toàn bộ tiến trình và bắt đầu lại</span>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neon-pink/15 border border-neon-pink/40 text-neon-pink text-xs font-sci font-bold"
            >
              <RotateCcw className="w-4 h-4" />
              RESET DỮ LIỆU
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-neon-pink text-white text-xs font-sci font-bold"
              >
                XÁC NHẬN XÓA
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-sci"
              >
                HỦY
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
