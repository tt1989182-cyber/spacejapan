type Listener = (...args: unknown[]) => void;

class EventBus {
  private events: Map<string, Set<Listener>> = new Map();

  on(event: string, listener: Listener): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  off(event: string, listener: Listener): void {
    this.events.get(event)?.delete(listener);
  }

  emit(event: string, ...args: unknown[]): void {
    this.events.get(event)?.forEach((listener) => listener(...args));
  }
}

export const eventBus = new EventBus();

export const GAME_EVENTS = {
  VOCAB_CHALLENGE_START: 'vocab:challenge_start',
  VOCAB_CHALLENGE_ANSWER: 'vocab:challenge_answer',
  TYPING_SUBMIT: 'typing:submit',
  TYPING_FEEDBACK: 'typing:feedback',
  HUD_UPDATE: 'hud:update',
  BOSS_SPAWN: 'boss:spawn',
  BOSS_HP_UPDATE: 'boss:hp_update',
  GAME_OVER: 'game:over',
  VICTORY: 'game:victory',
  USE_ITEM: 'game:use_item'
} as const;
