import Phaser from 'phaser';
import sectorsData from '../../data/sectors.json';
import vocabN5 from '../../data/vocab_n5.json';
import vocabN4 from '../../data/vocab_n4.json';
import vocabN3 from '../../data/vocab_n3.json';
import { SectorConfig, VocabItem, VocabQuestion } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';
import { eventBus, GAME_EVENTS } from '../../utils/eventBus';
import { generateVocabQuestion } from '../../utils/japaneseUnicode';
import { soundManager } from '../../utils/soundManager';

interface EnemyEntity {
  id: number;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  vocab: VocabItem;
  hp: number;
  maxHp: number;
  speed: number;
  type: 'normal' | 'armored' | 'ranged';
  shootTimer: number;
}

interface AsteroidEntity {
  sprite: Phaser.GameObjects.Image;
  hp: number;
  speedY: number;
  rotSpeed: number;
  damage: number;
}

interface BulletEntity {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  damage: number;
  isPlayer: boolean;
}

export class SpaceScene extends Phaser.Scene {
  private sector!: SectorConfig;
  private player!: Phaser.GameObjects.Image;
  private shieldAura!: Phaser.GameObjects.Arc;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private shiftKey!: Phaser.Input.Keyboard.Key;

  private stars: { obj: Phaser.GameObjects.Arc; speed: number }[] = [];
  private enemies: EnemyEntity[] = [];
  private asteroids: AsteroidEntity[] = [];
  private bullets: BulletEntity[] = [];

  // Challenge Queue: hàng đợi mục tiêu cần trả lời từ vựng
  private challengeQueue: number[] = [];
  private nextEnemyId = 1;

  private boss: {
    sprite: Phaser.GameObjects.Image;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
    dir: number;
    shootTimer: number;
  } | null = null;

  private hp = 100;
  private maxHp = 100;
  private shield = 50;
  private maxShield = 50;
  private energy = 100;
  private maxEnergy = 100;
  private damage = 25;
  private speed = 320;
  private weaponLevel = 1;
  private weaponType: 'laser' | 'plasma' | 'missile' = 'laser';
  private baseFireInterval = 0.25;
  private recentWordIds: string[] = [];
  private movementLockTimer = 0;
  private nextAttackEventId = 1;

  private score = 0;
  private lives = 3;
  private goldEarned = 0;
  private expEarned = 0;
  private enemiesDefeated = 0;
  private correctAnswers = 0;
  private wrongAnswers = 0;
  private combo = 0;
  private maxCombo = 0;

  private dashCooldown = 0;
  private invulnerableTimer = 0;
  private shootCooldown = 0;
  private spawnTimer = 0;
  private asteroidTimer = 0;
  private enemiesSpawned = 0;

  private isBulletTime = false;
  private activeQuestion: VocabQuestion | null = null;
  private lockedEnemyId: number | null = null;
  private retryCooldown = 0;
  private isGameEnded = false;

  private unsubAnswer?: () => void;
  private unsubTyping?: () => void;
  private unsubItem?: () => void;

  constructor() {
    super('SpaceScene');
  }

  create(): void {
    const state = useGameStore.getState();
    const sectors = sectorsData as SectorConfig[];
    this.sector = sectors.find((s) => s.id === state.selectedSectorId) || sectors[0];

    const stats = state.getComputedShipStats();
    this.maxHp = stats.hp;
    this.hp = stats.hp;
    this.maxShield = stats.shield;
    this.shield = stats.shield;
    this.maxEnergy = stats.energy;
    this.energy = stats.energy;
    this.damage = stats.damage;
    this.speed = stats.speed;
    this.weaponLevel = stats.weaponLevel;
    this.weaponType = stats.weaponType;
    this.baseFireInterval = stats.baseFireInterval;

    this.cameras.main.setBackgroundColor(this.sector.bgColor);
    this.createStarfield();
    this.createPlayer(state.selectedShipId, stats.color);
    this.setupInputs();
    this.setupEvents();
    this.spawnWave(); // Xuất hiện đội hình tàu địch ngay khi bắt đầu trận
    this.emitHudUpdate();
  }

  private createStarfield(): void {
    const { width, height } = this.scale;
    this.stars = [];
    for (let i = 0; i < 100; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const radius = Phaser.Math.FloatBetween(0.8, 2.2);
      const star = this.add.circle(x, y, radius, 0xe2e8f0, Phaser.Math.FloatBetween(0.3, 0.9));
      this.stars.push({ obj: star, speed: Phaser.Math.FloatBetween(30, 130) });
    }
  }

  private createPlayer(shipId: string, colorHex: string): void {
    const { width, height } = this.scale;
    const textureKey = `ship_${shipId}`;
    this.player = this.add.image(width / 2, height - 90, textureKey).setDepth(10);

    const color = Phaser.Display.Color.HexStringToColor(colorHex).color;
    this.shieldAura = this.add.circle(this.player.x, this.player.y, 38, color, 0.12).setDepth(9);
    this.shieldAura.setStrokeStyle(1.5, color, 0.5);
  }

  private setupInputs(): void {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, false)
    };
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false);
    this.shiftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, false);
  }

  private setupEvents(): void {
    this.unsubAnswer = eventBus.on(GAME_EVENTS.VOCAB_CHALLENGE_ANSWER, (payload) => {
      const { isCorrect } = payload as { isCorrect: boolean };
      this.handleVocabAnswer(isCorrect);
    });

    this.unsubItem = eventBus.on(GAME_EVENTS.USE_ITEM, (payload) => {
      const { item } = payload as { item: 'repairKit' | 'shieldBoost' | 'timeFreeze' };
      if (item === 'repairKit') {
        this.hp = Math.min(this.maxHp, this.hp + 50);
      } else if (item === 'shieldBoost') {
        this.shield = this.maxShield;
      }
      this.emitHudUpdate();
    });

    this.unsubTyping = eventBus.on(GAME_EVENTS.TYPING_SUBMIT, (rawInput: unknown) => {
      if (typeof rawInput === 'string') {
        this.handleTypingSubmit(rawInput);
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubAnswer?.();
      this.unsubTyping?.();
      this.unsubItem?.();
      soundManager.stopBgm();
    });

    // Vẽ vạch giới hạn phòng thủ ở phía dưới khu vực chiến đấu
    this.add.line(0, 0, 0, this.scale.height - 60, this.scale.width, this.scale.height - 60, 0xff2a5f, 0.45).setOrigin(0, 0);

    soundManager.startBgm('battle');
  }

  update(_time: number, delta: number): void {
    if (this.isGameEnded) return;
    const dt = (delta / 1000) * (this.isBulletTime ? 0.25 : 1);

    const { height, width } = this.scale;
    for (const s of this.stars) {
      s.obj.y += s.speed * dt;
      if (s.obj.y > height) {
        s.obj.y = 0;
        s.obj.x = Phaser.Math.Between(0, width);
      }
    }

    if (this.movementLockTimer > 0) {
      this.movementLockTimer = Math.max(0, this.movementLockTimer - delta / 1000);
    }

    const isMovementLocked = this.activeQuestion !== null || this.movementLockTimer > 0;
    if (!isMovementLocked) {
      this.handlePlayerMovement(dt);
    }

    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - delta / 1000);
    if (this.invulnerableTimer > 0) {
      this.player.setAlpha(Math.floor(this.time.now / 80) % 2 === 0 ? 0.45 : 1);
    } else {
      this.player.setAlpha(1);
    }

    this.shieldAura.setPosition(this.player.x, this.player.y);
    this.shieldAura.setVisible(this.shield > 0);

    this.updateBullets(dt);
    this.updateAsteroids(dt);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.handleSpawning(dt);
  }

  private handlePlayerMovement(dt: number): void {
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;

    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);

    let currentSpeed = this.speed;
    if (this.shiftKey.isDown && this.dashCooldown <= 0 && this.energy >= 30) {
      currentSpeed *= 2.8;
      this.dashCooldown = 0.8;
      this.invulnerableTimer = Math.max(this.invulnerableTimer, 0.25);
      this.energy -= 30;
      this.emitHudUpdate();
    } else {
      const energyLevel = useGameStore.getState().upgrades.energy;
      const regenRate = 12 + energyLevel * 2;
      this.energy = Math.min(this.maxEnergy, this.energy + regenRate * dt);
    }

    const { width, height } = this.scale;
    this.player.x = Phaser.Math.Clamp(this.player.x + vx * currentSpeed * dt, 32, width - 32);
    this.player.y = Phaser.Math.Clamp(this.player.y + vy * currentSpeed * dt, 40, height - 40);

    // Khi gặp Boss: nhấn Space để mở câu hỏi Kanji, trả lời đúng mới bắn đạn vào Boss
    if (this.spaceKey.isDown && this.boss && !this.activeQuestion && !this.isGameEnded) {
      this.triggerDangerousAttackChallenge();
    }
  }

  private getWeaponFireRateBonus(): number {
    const bonuses = [0, 0, 0.1, 0.1, 0.15, 0.2, 0.2, 0.25, 0.3, 0.3, 0.35];
    return bonuses[Math.min(this.weaponLevel, 10)] ?? 0.35;
  }

  private getWeaponProjectileCount(): number {
    if (this.weaponLevel >= 10) return 5;
    if (this.weaponLevel >= 9) return 4;
    if (this.weaponLevel >= 6) return 3;
    if (this.weaponLevel >= 3) return 2;
    return 1;
  }

  private autoFire(): void {
    const bonus = this.getWeaponFireRateBonus();
    this.shootCooldown = this.baseFireInterval / (1 + bonus);

    // Tìm mục tiêu gần nhất (ưu tiên tàu địch hoặc Boss)
    let targetX = this.player.x;
    let targetY = this.player.y - 300;
    let minDist = Infinity;

    for (const e of this.enemies) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.sprite.x, e.sprite.y);
      if (d < minDist) {
        minDist = d;
        targetX = e.sprite.x;
        targetY = e.sprite.y;
      }
    }
    if (this.boss && minDist === Infinity) {
      targetX = this.boss.sprite.x;
      targetY = this.boss.sprite.y;
    }

    const baseAngle = Phaser.Math.Angle.Between(this.player.x, this.player.y - 20, targetX, targetY);
    const count = this.getWeaponProjectileCount();
    const bulletSpeed = this.weaponType === 'laser' ? 620 : this.weaponType === 'plasma' ? 540 : 480;
    const tint = this.weaponType === 'plasma' ? 0xa855f7 : this.weaponType === 'missile' ? 0xf59e0b : 0x00f0ff;

    soundManager.playShoot();
    for (let i = 0; i < count; i++) {
      const offsetAngle = count === 1 ? 0 : (i - (count - 1) / 2) * 0.12;
      const angle = baseAngle + offsetAngle;
      const bullet = this.add.image(this.player.x, this.player.y - 24, 'laser_player');
      bullet.setTint(tint);
      bullet.setRotation(angle + Math.PI / 2);
      this.bullets.push({
        sprite: bullet,
        vx: Math.cos(angle) * bulletSpeed,
        vy: Math.sin(angle) * bulletSpeed,
        damage: this.damage,
        isPlayer: true
      });
    }
  }

  private handleSpawning(dt: number): void {
    const { width } = this.scale;
    this.asteroidTimer += dt;
    if (this.asteroidTimer >= 1.6) {
      this.asteroidTimer = 0;
      const roll = Math.random();
      const key = roll < 0.45 ? 'asteroid_small' : roll < 0.8 ? 'asteroid_large' : 'asteroid_fast';
      const sprite = this.add.image(Phaser.Math.Between(30, width - 30), -30, key);
      this.asteroids.push({
        sprite,
        hp: key === 'asteroid_large' ? 45 : 20,
        speedY: key === 'asteroid_fast' ? 230 : Phaser.Math.Between(110, 170),
        rotSpeed: Phaser.Math.FloatBetween(-2, 2),
        damage: key === 'asteroid_large' ? 20 : 12
      });
    }

    if (this.enemies.length === 0 && !this.boss) {
      if (this.enemiesSpawned < this.sector.enemyCount) {
        this.spawnWave();
      } else {
        this.spawnBoss();
      }
    }
  }

  private spawnWave(): void {
    const remaining = this.sector.enemyCount - this.enemiesSpawned;
    const waveSize = Math.min(remaining, 4);
    if (waveSize <= 0) return;

    const { width } = this.scale;
    const spacing = width / (waveSize + 1);
    const types: EnemyEntity['type'][] = ['normal', 'armored', 'ranged'];

    for (let i = 0; i < waveSize; i++) {
      this.enemiesSpawned += 1;
      const type = types[(this.enemiesSpawned + i) % types.length];
      const hp = type === 'armored' ? 90 : 50;
      const x = spacing * (i + 1);
      const y = 95 + (i % 2) * 45;

      const vocab = this.pickKanjiVocabForEnemy();
      const sprite = this.add.image(x, y, `enemy_${type}`);
      const label = this.add
        .text(x, y - 34, vocab.kanji || vocab.word, {
          fontFamily: '"Noto Sans JP", sans-serif',
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#00F0FF',
          backgroundColor: '#070B19CC',
          padding: { x: 6, y: 2 }
        })
        .setOrigin(0.5);

      const id = this.nextEnemyId++;
      this.enemies.push({
        id,
        sprite,
        label,
        vocab,
        hp,
        maxHp: hp,
        speed: type === 'armored' ? 60 : 90,
        type,
        shootTimer: 1.2 + i * 0.4
      });
    }
  }

  private spawnBoss(): void {
    const { width } = this.scale;
    const sprite = this.add.image(width / 2, 110, `boss_${this.sector.id}`);
    this.boss = {
      sprite,
      hp: this.sector.bossHp,
      maxHp: this.sector.bossHp,
      phase: 1,
      dir: 1,
      shootTimer: 1.3
    };

    eventBus.emit(GAME_EVENTS.BOSS_SPAWN, {
      name: this.sector.bossName,
      hp: this.boss.hp,
      maxHp: this.boss.maxHp
    });
    soundManager.playBossSpawn();
    soundManager.startBgm('boss');
  }

  private pickKanjiVocabForEnemy(): VocabItem {
    const pool: VocabItem[] = [];
    if (this.sector.jlptLevels.includes('N5')) pool.push(...(vocabN5 as VocabItem[]));
    if (this.sector.jlptLevels.includes('N4')) pool.push(...(vocabN4 as VocabItem[]));
    if (this.sector.jlptLevels.includes('N3')) pool.push(...(vocabN3 as VocabItem[]));

    const kanjiPool = pool.filter((v) => v.kanji && v.kanji.trim().length > 0 && v.script === 'hiragana');
    const activeWords = new Set(this.enemies.map((e) => e.vocab.word));
    const available = kanjiPool.filter((v) => !activeWords.has(v.word));
    const candidates = available.length > 0 ? available : kanjiPool.length > 0 ? kanjiPool : pool;
    return candidates[Phaser.Math.Between(0, candidates.length - 1)];
  }

  private handleTypingSubmit(rawInput: string): void {
    if (this.isGameEnded) return;
    const normalized = rawInput.trim().normalize('NFC');
    if (!normalized) return;

    if (this.enemies.length === 0) {
      eventBus.emit(GAME_EVENTS.TYPING_FEEDBACK, { matched: false, reason: 'NO_TARGET' });
      return;
    }

    const targetIndex = this.enemies.findIndex((e) => e.vocab.word.normalize('NFC') === normalized);
    if (targetIndex >= 0) {
      const target = this.enemies[targetIndex];
      useGameStore.getState().recordVocabAnswer(target.vocab.id, true);
      soundManager.playShoot();
      soundManager.playCorrect();
      this.correctAnswers += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);

      // Bắn tia laser trực tiếp tới đúng tàu địch có từ Kanji vừa nhập
      const beam = this.add.line(0, 0, this.player.x, this.player.y - 20, target.sprite.x, target.sprite.y, 0x00f0ff, 1);
      beam.setLineWidth(4, 2);
      beam.setOrigin(0, 0);
      this.tweens.add({
        targets: beam,
        alpha: 0,
        duration: 220,
        onComplete: () => beam.destroy()
      });

      this.createExplosion(target.sprite.x, target.sprite.y, 0x00f0ff);
      soundManager.playExplosion();
      target.label.destroy();
      target.sprite.destroy();
      this.enemies.splice(targetIndex, 1);

      const comboMult = 1 + Math.min(this.combo * 0.1, 1.0);
      const baseGold = target.type === 'armored' ? 25 : target.type === 'ranged' ? 20 : 10;
      const baseExp = target.type === 'armored' ? 35 : target.type === 'ranged' ? 25 : 15;
      this.enemiesDefeated += 1;
      this.score += Math.round(150 * comboMult);
      this.goldEarned += Math.round(baseGold * comboMult);
      this.expEarned += Math.round(baseExp * comboMult);

      eventBus.emit(GAME_EVENTS.TYPING_FEEDBACK, { matched: true, word: target.vocab.word });
      this.emitHudUpdate();
    } else {
      soundManager.playWrong();
      this.wrongAnswers += 1;
      this.combo = 0;
      eventBus.emit(GAME_EVENTS.TYPING_FEEDBACK, { matched: false });
      this.emitHudUpdate();
    }
  }

  private createVocabQuestionForSector(): VocabQuestion {
    const pool: VocabItem[] = [];
    if (this.sector.jlptLevels.includes('N5')) pool.push(...(vocabN5 as VocabItem[]));
    if (this.sector.jlptLevels.includes('N4')) pool.push(...(vocabN4 as VocabItem[]));
    if (this.sector.jlptLevels.includes('N3')) pool.push(...(vocabN3 as VocabItem[]));

    const filtered = pool.filter((v) => !this.recentWordIds.includes(v.id));
    const candidates = filtered.length > 0 ? filtered : pool;
    const chosen = candidates[Phaser.Math.Between(0, candidates.length - 1)];

    this.recentWordIds.push(chosen.id);
    if (this.recentWordIds.length > 10) {
      this.recentWordIds.shift();
    }

    const q = generateVocabQuestion(chosen);
    q.attackEventId = `atk_${this.nextAttackEventId++}`;
    return q;
  }

  private triggerDangerousAttackChallenge(): void {
    if (this.activeQuestion || this.isGameEnded) return;
    const question = this.createVocabQuestionForSector();
    this.activeQuestion = question;
    this.isBulletTime = true;
    eventBus.emit(GAME_EVENTS.VOCAB_CHALLENGE_START, this.activeQuestion);
  }

  private handleVocabAnswer(isCorrect: boolean): void {
    if (!this.activeQuestion) return;
    useGameStore.getState().recordVocabAnswer(this.activeQuestion.vocab.id, isCorrect);
    this.activeQuestion = null;
    this.isBulletTime = false;

    if (isCorrect) {
      soundManager.playShoot();
      soundManager.playCorrect();
      this.correctAnswers += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      // Mở khóa điều khiển ngay lập tức để người chơi tự né đạn
      this.movementLockTimer = 0;

      // Nếu đang đấu Boss: bắn tia laser gây sát thương trực tiếp lên Boss
      if (this.boss) {
        const comboMult = 1 + Math.min(this.combo * 0.15, 1.5);
        const weaponBonus = 1 + (this.weaponLevel - 1) * 0.15;
        const totalDmg = Math.round(this.damage * 2.5 * comboMult * weaponBonus);

        const beam = this.add.line(0, 0, this.player.x, this.player.y - 20, this.boss.sprite.x, this.boss.sprite.y, 0x00f0ff, 1);
        beam.setLineWidth(5, 2);
        beam.setOrigin(0, 0);
        this.tweens.add({
          targets: beam,
          alpha: 0,
          duration: 240,
          onComplete: () => beam.destroy()
        });

        this.boss.hp = Math.max(0, this.boss.hp - totalDmg);
        this.createExplosion(this.boss.sprite.x, this.boss.sprite.y, 0x00f0ff);
        eventBus.emit(GAME_EVENTS.BOSS_HP_UPDATE, {
          hp: this.boss.hp,
          maxHp: this.boss.maxHp,
          phase: this.boss.phase
        });
        if (this.boss.hp <= this.boss.maxHp * 0.5 && this.boss.phase === 1) {
          this.boss.phase = 2;
          this.boss.sprite.setTint(0xff4444);
          this.cameras.main.shake(200, 0.01);
        }
        if (this.boss.hp <= 0) {
          this.createExplosion(this.boss.sprite.x, this.boss.sprite.y, 0xff2a5f);
          this.boss.sprite.destroy();
          this.boss = null;
          this.handleVictory();
          return;
        }
      }
    } else {
      soundManager.playWrong();
      this.wrongAnswers += 1;
      this.combo = 0;
      // Tiếp tục khóa điều khiển trong 1.2s để đạn địch bay tới
      this.movementLockTimer = 1.2;
    }

    this.emitHudUpdate();
  }

  private updateEnemies(dt: number): void {
    const { width, height } = this.scale;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.sprite.y += (e.speed * 0.25) * dt;
      e.sprite.x += Math.sin(this.time.now * 0.002 + e.id) * 65 * dt;
      e.sprite.x = Phaser.Math.Clamp(e.sprite.x, 45, width - 45);
      e.label.setPosition(e.sprite.x, e.sprite.y - 34);

      if (e.sprite.y >= height - 60) {
        this.createExplosion(e.sprite.x, e.sprite.y, 0xff2a5f);
        e.label.destroy();
        e.sprite.destroy();
        this.enemies.splice(i, 1);
        this.lives = Math.max(0, this.lives - 1);
        soundManager.playLoseLife();
        this.combo = 0;
        this.emitHudUpdate();
        if (this.lives <= 0) {
          this.handleGameOver();
          return;
        }
        continue;
      }

      e.shootTimer -= dt;
      if (e.shootTimer <= 0) {
        e.shootTimer = e.type === 'ranged' ? 1.8 : 2.6;
        const b = this.add.image(e.sprite.x, e.sprite.y + 18, 'laser_enemy');
        this.bullets.push({ sprite: b, vx: 0, vy: 240, damage: 12, isPlayer: false });
      }
    }
  }

  private updateBoss(dt: number): void {
    if (!this.boss) return;
    const { width } = this.scale;
    const bSpeed = this.boss.phase === 2 ? 150 : 90;
    this.boss.sprite.x += bSpeed * this.boss.dir * dt;
    if (this.boss.sprite.x > width - 90) this.boss.dir = -1;
    if (this.boss.sprite.x < 90) this.boss.dir = 1;

    this.boss.shootTimer -= dt;
    if (this.boss.shootTimer <= 0) {
      this.boss.shootTimer = this.boss.phase === 2 ? 1.1 : 1.7;
      const spread = this.boss.phase === 2 ? [-100, 0, 100] : [-60, 60];
      for (const vx of spread) {
        const b = this.add.image(this.boss.sprite.x, this.boss.sprite.y + 42, 'laser_enemy');
        this.bullets.push({ sprite: b, vx, vy: 260, damage: 18, isPlayer: false });
      }
    }
  }

  private updateAsteroids(dt: number): void {
    const { height } = this.scale;
    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const a = this.asteroids[i];
      a.sprite.y += a.speedY * dt;
      a.sprite.rotation += a.rotSpeed * dt;

      if (Phaser.Math.Distance.Between(a.sprite.x, a.sprite.y, this.player.x, this.player.y) < 32) {
        this.applyPlayerDamage(a.damage);
        this.createExplosion(a.sprite.x, a.sprite.y, 0x94a3b8);
        a.sprite.destroy();
        this.asteroids.splice(i, 1);
        continue;
      }

      if (a.sprite.y > height + 50) {
        a.sprite.destroy();
        this.asteroids.splice(i, 1);
      }
    }
  }

  private updateBullets(dt: number): void {
    const { height } = this.scale;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.sprite.x += b.vx * dt;
      b.sprite.y += b.vy * dt;

      if (b.isPlayer) {
        let hit = false;

        // Va chạm với tàu địch
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (Phaser.Math.Distance.Between(b.sprite.x, b.sprite.y, e.sprite.x, e.sprite.y) < 28) {
            e.hp -= b.damage;
            hit = true;
            if (e.hp <= 0) {
              this.createExplosion(e.sprite.x, e.sprite.y, 0x38bdf8);
              soundManager.playExplosion();
              e.label.destroy();
              e.sprite.destroy();
              this.enemies.splice(j, 1);
              this.enemiesDefeated += 1;
              this.combo += 1;
              this.maxCombo = Math.max(this.maxCombo, this.combo);
              const comboMult = 1 + Math.min(this.combo * 0.1, 1.0);
              const baseGold = e.type === 'armored' ? 25 : e.type === 'ranged' ? 20 : 10;
              const baseExp = e.type === 'armored' ? 35 : e.type === 'ranged' ? 25 : 15;
              this.score += Math.round((e.type === 'armored' ? 250 : e.type === 'ranged' ? 200 : 100) * comboMult);
              this.goldEarned += Math.round(baseGold * comboMult);
              this.expEarned += Math.round(baseExp * comboMult);
              this.emitHudUpdate();
            }
            break;
          }
        }

        // Va chạm với Boss
        if (!hit && this.boss && Phaser.Math.Distance.Between(b.sprite.x, b.sprite.y, this.boss.sprite.x, this.boss.sprite.y) < 64) {
          this.boss.hp = Math.max(0, this.boss.hp - b.damage);
          hit = true;
          eventBus.emit(GAME_EVENTS.BOSS_HP_UPDATE, {
            hp: this.boss.hp,
            maxHp: this.boss.maxHp,
            phase: this.boss.phase
          });
          if (this.boss.hp <= this.boss.maxHp * 0.5 && this.boss.phase === 1) {
            this.boss.phase = 2;
            this.boss.sprite.setTint(0xff4444);
            this.cameras.main.shake(200, 0.01);
          }
          if (this.boss.hp <= 0) {
            this.createExplosion(this.boss.sprite.x, this.boss.sprite.y, 0xff2a5f);
            this.boss.sprite.destroy();
            this.boss = null;
            this.handleVictory();
          }
        }

        // Va chạm với thiên thạch
        if (!hit) {
          for (let j = this.asteroids.length - 1; j >= 0; j--) {
            const a = this.asteroids[j];
            if (Phaser.Math.Distance.Between(b.sprite.x, b.sprite.y, a.sprite.x, a.sprite.y) < 26) {
              a.hp -= b.damage;
              hit = true;
              if (a.hp <= 0) {
                this.createExplosion(a.sprite.x, a.sprite.y, 0x94a3b8);
                a.sprite.destroy();
                this.asteroids.splice(j, 1);
                this.score += 20;
                this.goldEarned += 3;
              }
              break;
            }
          }
        }

        if (hit) {
          b.sprite.destroy();
          this.bullets.splice(i, 1);
          continue;
        }
      } else {
        if (Phaser.Math.Distance.Between(b.sprite.x, b.sprite.y, this.player.x, this.player.y) < 22) {
          this.applyPlayerDamage(b.damage);
          b.sprite.destroy();
          this.bullets.splice(i, 1);
          continue;
        }
      }

      if (b.sprite.y < -30 || b.sprite.y > height + 30) {
        b.sprite.destroy();
        this.bullets.splice(i, 1);
      }
    }
  }

  private applyPlayerDamage(amount: number): void {
    if (this.invulnerableTimer > 0 || this.isGameEnded) return;
    this.invulnerableTimer = Math.max(this.invulnerableTimer, 1.0);
    this.combo = 0;
    this.cameras.main.shake(120, 0.008);

    if (this.shield > 0) {
      const absorbed = Math.min(this.shield, amount);
      this.shield -= absorbed;
      amount -= absorbed;
    }
    this.hp = Math.max(0, this.hp - amount);
    this.emitHudUpdate();

    if (this.hp <= 0) {
      this.handleGameOver();
    }
  }

  private createExplosion(x: number, y: number, tint: number): void {
    const emitter = this.add.particles(x, y, 'fx_spark', {
      speed: { min: 40, max: 180 },
      scale: { start: 1.2, end: 0 },
      lifespan: 300,
      tint,
      quantity: 12,
      emitting: false
    });
    emitter.explode(12);
    this.time.delayedCall(350, () => emitter.destroy());
  }

  private emitHudUpdate(): void {
    eventBus.emit(GAME_EVENTS.HUD_UPDATE, {
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      shield: Math.round(this.shield),
      maxShield: this.maxShield,
      energy: Math.round(this.energy),
      maxEnergy: this.maxEnergy,
      score: this.score,
      goldEarned: this.goldEarned,
      combo: this.combo,
      progress: `${Math.min(this.enemiesDefeated, this.sector.enemyCount)}/${this.sector.enemyCount}`
    });
  }

  private handleGameOver(): void {
    this.isGameEnded = true;
    soundManager.playGameOver();
    useGameStore.getState().finishRun({
      victory: false,
      sectorId: this.sector.id,
      score: this.score,
      enemiesDefeated: this.enemiesDefeated,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      goldEarned: this.goldEarned,
      expEarned: this.expEarned,
      maxCombo: this.maxCombo
    });
  }

  private handleVictory(): void {
    this.isGameEnded = true;
    soundManager.playVictory();
    useGameStore.getState().finishRun({
      victory: true,
      sectorId: this.sector.id,
      score: this.score + 500,
      enemiesDefeated: this.enemiesDefeated + 1,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      goldEarned: this.goldEarned + this.sector.rewardGold,
      expEarned: this.expEarned + this.sector.rewardExp,
      maxCombo: this.maxCombo
    });
  }
}
