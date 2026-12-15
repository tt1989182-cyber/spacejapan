import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import vocabN5 from '../../data/vocab_n5.json';
import vocabN4 from '../../data/vocab_n4.json';
import vocabN3 from '../../data/vocab_n3.json';
import { JLPTLevel, VocabItem } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';

export const Vocabulary: React.FC = () => {
  const { vocabStats, setScreen } = useGameStore();
  const [filterLevel, setFilterLevel] = useState<'ALL' | JLPTLevel | 'WRONG'>('ALL');

  const allVocab: VocabItem[] = [
    ...(vocabN5 as VocabItem[]),
    ...(vocabN4 as VocabItem[]),
    ...(vocabN3 as VocabItem[])
  ];

  const totalCorrect = Object.values(vocabStats).reduce((acc, s) => acc + s.correctCount, 0);
  const totalWrong = Object.values(vocabStats).reduce((acc, s) => acc + s.wrongCount, 0);
  const totalAttempts = totalCorrect + totalWrong;
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const filtered = allVocab.filter((v) => {
    if (filterLevel === 'WRONG') {
      return (vocabStats[v.id]?.wrongCount || 0) > 0;
    }
    if (filterLevel === 'ALL') return true;
    return v.level === filterLevel;
  });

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
        <h2 className="font-sci text-2xl font-bold text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-neon-green" />
          THỐNG KÊ & ÔN TẬP TỪ VỰNG
        </h2>
        <div className="w-16" />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-space-900/80 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400">Từ đã luyện</div>
          <div className="font-sci text-2xl font-bold text-white">
            {Object.keys(vocabStats).length}/{allVocab.length}
          </div>
        </div>
        <div className="bg-space-900/80 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400">Trả lời đúng</div>
          <div className="font-sci text-2xl font-bold text-neon-green">{totalCorrect}</div>
        </div>
        <div className="bg-space-900/80 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400">Trả lời sai</div>
          <div className="font-sci text-2xl font-bold text-neon-pink">{totalWrong}</div>
        </div>
        <div className="bg-space-900/80 border border-slate-700 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-400">Tỷ lệ chính xác</div>
          <div className="font-sci text-2xl font-bold text-neon-cyan">{accuracy}%</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['ALL', 'N5', 'N4', 'N3', 'WRONG'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterLevel(tab)}
            className={`px-4 py-1.5 rounded-lg font-sci text-xs font-bold transition-colors ${
              filterLevel === tab
                ? 'bg-neon-cyan text-space-950'
                : 'bg-space-900 text-slate-300 border border-slate-700 hover:border-neon-cyan'
            }`}
          >
            {tab === 'ALL' ? 'TẤT CẢ' : tab === 'WRONG' ? 'TỪ HAY SAI' : tab}
          </button>
        ))}
      </div>

      {/* Vocab List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((v) => {
          const st = vocabStats[v.id];
          return (
            <div
              key={v.id}
              className="bg-space-900/75 border border-slate-800 rounded-xl p-4 flex justify-between items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-sci px-1.5 py-0.5 rounded bg-neon-purple/20 text-neon-purple">
                    {v.level}
                  </span>
                  <span className="font-jp text-lg font-bold text-white">{v.word}</span>
                  {v.kanji && <span className="font-jp text-sm text-slate-400">({v.kanji})</span>}
                </div>
                <div className="text-xs text-slate-300 mt-1">{v.meaning}</div>
                <div className="text-[11px] text-slate-500">{v.romaji}</div>
              </div>

              {st && (
                <div className="flex flex-col items-end text-xs gap-1">
                  <span className="flex items-center gap-1 text-neon-green">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {st.correctCount}
                  </span>
                  <span className="flex items-center gap-1 text-neon-pink">
                    <XCircle className="w-3.5 h-3.5" /> {st.wrongCount}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
