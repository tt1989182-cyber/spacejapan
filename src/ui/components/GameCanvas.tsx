import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { Heart, Shield, Zap, Flame, LogOut } from 'lucide-react';
import { BootScene } from '../../game/scenes/BootScene';
import { SpaceScene } from '../../game/scenes/SpaceScene';
import { eventBus, GAME_EVENTS } from '../../utils/eventBus';
import { VocabQuestion } from '../../types/game';
import { checkVocabAnswers } from '../../utils/japaneseUnicode';
import { convertRomajiInput } from '../../utils/romajiConverter';
import { useGameStore } from '../../store/useGameStore';

interface HudState {
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  energy: number;
  maxEnergy: number;
  score: number;
  goldEarned: number;
  combo: number;
  progress: string;
}

export const GameCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isSubmittedRef = useRef(false);

  const { settings, inventory, consumeItem, setScreen } = useGameStore();

  const [hud, setHud] = useState<HudState>({
    hp: 100,
    maxHp: 100,
    shield: 50,
    maxShield: 50,
    energy: 100,
    maxEnergy: 100,
    score: 0,
    goldEarned: 0,
    combo: 0,
    progress: '0/8'
  });

  const [bossInfo, setBossInfo] = useState<{ name: string; hp: number; maxHp: number } | null>(null);
  const [question, setQuestion] = useState<VocabQuestion | null>(null);
  const [typingInput, setTypingInput] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [timeLeft, setTimeLeft] = useState(15);

  useEffect(() => {
    if (!containerRef.current) return;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: 960,
      height: 600,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      scene: [BootScene, SpaceScene]
    });

    const unsubHud = eventBus.on(GAME_EVENTS.HUD_UPDATE, (data) => setHud(data as HudState));
    const unsubBossSpawn = eventBus.on(GAME_EVENTS.BOSS_SPAWN, (data) =>
      setBossInfo(data as { name: string; hp: number; maxHp: number })
    );
    const unsubBossHp = eventBus.on(GAME_EVENTS.BOSS_HP_UPDATE, (data) => {
      const { hp, maxHp } = data as { hp: number; maxHp: number };
      setBossInfo((prev) => (prev ? { ...prev, hp, maxHp } : null));
    });
    const unsubChallenge = eventBus.on(GAME_EVENTS.VOCAB_CHALLENGE_START, (q) => {
      const vocabQ = q as VocabQuestion;
      isSubmittedRef.current = false;
      setQuestion(vocabQ);
      setAnswers(Array(vocabQ.missingGroups.length).fill(''));
      setFeedback(null);
      setTimeLeft(vocabQ.timeLimit);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    });

    return () => {
      unsubHud();
      unsubBossSpawn();
      unsubBossHp();
      unsubChallenge();
      game.destroy(true);
    };
  }, []);

  useEffect(() => {
    if (!question) return;
    if (timeLeft <= 0) {
      handleSubmitAnswer(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [question, timeLeft]);

  const handleBoxChange = (idx: number, raw: string) => {
    if (!question || isSubmittedRef.current) return;
    const converted = settings.autoRomaji ? convertRomajiInput(raw, question.vocab.script) : raw;
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = converted;
      return next;
    });
  };

  const handleBoxKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' || e.key === 'ArrowRight') {
      if (idx < answers.length - 1) {
        e.preventDefault();
        inputRefs.current[idx + 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' || (e.key === 'Backspace' && answers[idx] === '' && idx > 0)) {
      e.preventDefault();
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleSubmitAnswer = (isTimeout = false) => {
    if (!question || isSubmittedRef.current) return;
    isSubmittedRef.current = true;

    const isCorrect = !isTimeout && checkVocabAnswers(answers, question.missingGroups);
    setFeedback(isCorrect ? 'correct' : 'wrong');

    setTimeout(() => {
      setQuestion(null);
      setFeedback(null);
      eventBus.emit(GAME_EVENTS.VOCAB_CHALLENGE_ANSWER, { isCorrect });
    }, 350);
  };

  const handleUseItem = (item: 'repairKit' | 'shieldBoost') => {
    if (consumeItem(item)) {
      eventBus.emit(GAME_EVENTS.USE_ITEM, { item });
    }
  };

  return (
    <div className="relative w-full h-full bg-space-950 flex items-center justify-center overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      {/* Top Left HUD */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2 bg-space-900/75 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 w-60 pointer-events-none">
        <div className="flex items-center gap-2 text-xs">
          <Heart className="w-4 h-4 text-neon-pink shrink-0" />
          <div className="flex-1 h-2.5 bg-space-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-neon-pink transition-all"
              style={{ width: `${(hud.hp / hud.maxHp) * 100}%` }}
            />
          </div>
          <span className="font-sci text-[11px] w-12 text-right">
            {hud.hp}/{hud.maxHp}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Shield className="w-4 h-4 text-neon-cyan shrink-0" />
          <div className="flex-1 h-2 bg-space-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-neon-cyan transition-all"
              style={{ width: `${(hud.shield / Math.max(1, hud.maxShield)) * 100}%` }}
            />
          </div>
          <span className="font-sci text-[11px] w-12 text-right">
            {hud.shield}/{hud.maxShield}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Zap className="w-4 h-4 text-neon-amber shrink-0" />
          <div className="flex-1 h-2 bg-space-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-neon-amber transition-all"
              style={{ width: `${(hud.energy / hud.maxEnergy) * 100}%` }}
            />
          </div>
          <span className="font-sci text-[11px] w-12 text-right">{hud.energy}</span>
        </div>
      </div>

      {/* Top Center: Boss HP */}
      {bossInfo && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-space-900/85 border border-neon-pink/50 rounded-xl px-5 py-2.5 w-80 text-center">
          <div className="font-sci text-xs font-bold text-neon-pink tracking-wider mb-1">
            BOSS: {bossInfo.name}
          </div>
          <div className="w-full h-3 bg-space-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-neon-pink to-neon-purple transition-all"
              style={{ width: `${(bossInfo.hp / bossInfo.maxHp) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Top Right HUD */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
        <div className="bg-space-900/75 backdrop-blur-md border border-slate-700/80 rounded-xl px-4 py-2 text-right">
          <div className="font-sci text-sm font-bold text-white">SCORE: {hud.score}</div>
          <div className="flex items-center justify-end gap-3 text-xs text-slate-300">
            <span className="text-neon-amber">+{hud.goldEarned}G</span>
            <span>Địch: {hud.progress}</span>
            {hud.combo > 1 && (
              <span className="text-neon-cyan font-sci font-bold flex items-center gap-0.5">
                <Flame className="w-3.5 h-3.5" /> x{hud.combo}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => setScreen('MAIN_MENU')}
          title="Thoát về Menu"
          className="p-2.5 bg-space-900/80 hover:bg-neon-pink/20 border border-slate-700 hover:border-neon-pink rounded-xl text-slate-300 hover:text-neon-pink transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Left: Quick Items */}
      <div className="absolute bottom-4 left-4 z-20 flex gap-2">
        <button
          onClick={() => handleUseItem('repairKit')}
          disabled={inventory.repairKit <= 0}
          className="px-3 py-1.5 rounded-lg bg-space-900/80 border border-neon-pink/40 text-xs font-sci text-white disabled:opacity-40"
        >
          +HP ({inventory.repairKit})
        </button>
        <button
          onClick={() => handleUseItem('shieldBoost')}
          disabled={inventory.shieldBoost <= 0}
          className="px-3 py-1.5 rounded-lg bg-space-900/80 border border-neon-cyan/40 text-xs font-sci text-white disabled:opacity-40"
        >
          +SHIELD ({inventory.shieldBoost})
        </button>
      </div>

      {/* Bottom Center: Kanji -> Hiragana Target Input */}
      {!question && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!typingInput.trim()) return;
            eventBus.emit(GAME_EVENTS.TYPING_SUBMIT, typingInput);
            setTypingInput('');
          }}
          className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 bg-space-900/90 backdrop-blur-md border-2 border-neon-cyan/60 rounded-2xl px-4 py-3 w-[440px] max-w-[92%] shadow-[0_0_20px_rgba(0,240,255,0.2)]"
        >
          <input
            type="text"
            value={typingInput}
            onChange={(e) => {
              const val = settings.autoRomaji
                ? convertRomajiInput(e.target.value, 'hiragana')
                : e.target.value;
              setTypingInput(val);
            }}
            placeholder="Nhập Hiragana của Kanji..."
            className="flex-1 bg-transparent text-white font-jp text-lg focus:outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-neon-cyan text-space-950 font-sci font-bold text-sm hover:brightness-110"
          >
            BẮN
          </button>
        </form>
      )}

      {/* Vocab Challenge Modal: Multi-box Kana Group Input */}
      {question && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-lg bg-space-900/95 backdrop-blur-lg border-2 border-neon-cyan rounded-2xl p-5 shadow-[0_0_30px_rgba(0,240,255,0.25)]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="px-2 py-0.5 rounded bg-neon-cyan/20 text-neon-cyan font-sci font-bold">
              {question.vocab.level} • ĐIỀN {question.missingGroups.length} NHÓM KANA CÒN THIẾU
            </span>
            <span className="font-sci text-neon-amber font-bold">{timeLeft}s</span>
          </div>

          <div className="text-center my-3">
            <div className="font-jp text-3xl font-bold tracking-widest text-white">
              {question.maskedWord}
            </div>
            <div className="text-sm text-slate-300 mt-1">
              {question.vocab.meaning}
              {question.vocab.kanji && (
                <span className="ml-2 text-neon-purple font-jp">({question.vocab.kanji})</span>
              )}
            </div>
            {settings.showRomajiHint && (
              <div className="text-xs text-slate-400 mt-0.5">Romaji: {question.vocab.romaji}</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmitAnswer(false);
            }}
            className="flex flex-col gap-3 mt-3"
          >
            <div className="flex items-center justify-center gap-2">
              {answers.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  value={val}
                  onChange={(e) => handleBoxChange(idx, e.target.value)}
                  onKeyDown={(e) => handleBoxKeyDown(idx, e)}
                  placeholder={`Ô ${idx + 1}`}
                  className={`w-20 h-12 bg-space-950 border-2 rounded-xl text-center font-jp text-xl text-white focus:outline-none ${
                    feedback === 'correct'
                      ? 'border-neon-green text-neon-green'
                      : feedback === 'wrong'
                        ? 'border-neon-pink text-neon-pink'
                        : 'border-slate-700 focus:border-neon-cyan'
                  }`}
                />
              ))}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-neon-cyan text-space-950 font-sci font-bold rounded-xl hover:brightness-110"
            >
              XÁC NHẬN & TẤN CÔNG (ENTER)
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
