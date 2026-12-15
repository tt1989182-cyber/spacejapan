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
  hp: number;
  maxHp: number;
  speed: number;
  type: 'normal' | 'armored' | 'ranged';
  shootTimer: number;
  question?: VocabQuestion;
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

  private score = 0;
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

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubAnswer?.();
      this.unsubItem?.();
    });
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

    if (!this.isBulletTime) {
      this.handlePlayerMovement(dt);
    }

    this.shieldAura.setPosition(this.player.x, this.player.y);
    this.shieldAura.setVisible(this.shield > 0);

    this.updateBullets(dt);
    this.updateAsteroids(dt);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.handleSpawning(dt);
    this.processChallengeQueue();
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
    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);

    let currentSpeed = this.speed;
    if (this.shiftKey.isDown && this.dashCooldown <= 0 && this.energy >= 25) {
      currentSpeed *= 2.8;
      this.dashCooldown = 1.2;
      this.invulnerableTimer = 0.35;
      this.energy -= 25;
      this.emitHudUpdate();
    } else {
      // Hồi năng lượng tỷ lệ theo maxEnergy
      const regenRate = 10 + (this.maxEnergy - 100) * 0.12;
      this.energy = Math.min(this.maxEnergy, this.energy + regenRate * dt);
    }

    const { width, height } = this.scale;
    this.player.x = Phaser.Math.Clamp(this.player.x + vx * currentSpeed * dt, 32, width - 32);
    this.player.y = Phaser.Math.Clamp(this.player.y + vy * currentSpeed * dt, 40, height - 40);

    // Nếu không có mục tiêu địch đang khóa: Space dùng để bắn thiên thạch
    if (this.spaceKey.isDown && this.shootCooldown <= 0 && !this.activeQuestion && this.lockedEnemyId === null) {
      this.fireAsteroidBreaker();
      this.shootCooldown = 0.24;
    }
  }

  private fireAsteroidBreaker(): void {
    soundManager.playShoot();
    const bullet = this.add.image(this.player.x, this.player.y - 28, 'laser_player');
    this.bullets.push({ sprite: bullet, vx: 0, vy: -580, damage: 25, isPlayer: true });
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

      const sprite = this.add.image(x, y, `enemy_${type}`);
      const id = this.nextEnemyId++;
      this.enemies.push({
        id,
        sprite,
        hp,
        maxHp: hp,
        speed: type === 'armored' ? 60 : 90,
        type,
        shootTimer: 1.2 + i * 0.4
      });
      this.challengeQueue.push(id);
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
  }

  private processChallengeQueue(): void {
    if (this.activeQuestion || this.isGameEnded) return;
    if (this.retryCooldown > 0) {
      this.retryCooldown -= 0.016;
      return;
    }

    const PROXIMITY_RADIUS = 320;

    // Nếu đang giữ mục tiêu (ví dụ vừa trả lời sai/hết giờ), tiếp tục hỏi chính mục tiêu đó
    if (this.lockedEnemyId !== null) {
      const lockedEnemy = this.enemies.find((e) => e.id === this.lockedEnemyId);
      if (lockedEnemy) {
        if (!lockedEnemy.question) {
          lockedEnemy.question = this.createVocabQuestionForSector();
        }
        this.triggerVocabChallenge(lockedEnemy.question);
        return;
      }
      this.lockedEnemyId = null;
    }

    // Tìm tàu địch gần phi thuyền người chơi nhất trong vùng kích hoạt (distance <= PROXIMITY_RADIUS)
    let closestEnemy: EnemyEntity | null = null;
    let minDist = Infinity;
    for (const e of this.enemies) {
      const dist = Phaser.Math.Distance.Between(e.sprite.x, e.sprite.y, this.player.x, this.player.y);
      if (dist <= PROXIMITY_RADIUS && dist < minDist) {
        minDist = dist;
        closestEnemy = e;
      }
    }

    if (closestEnemy) {
      this.lockedEnemyId = closestEnemy.id;
      if (!closestEnemy.question) {
        closestEnemy.question = this.createVocabQuestionForSector();
      }
      this.triggerVocabChallenge(closestEnemy.question);
      return;
    }

    if (this.boss && this.boss.hp > 0) {
      this.lockedEnemyId = null;
      this.triggerVocabChallenge(this.createVocabQuestionForSector());
    }
  }

  private createVocabQuestionForSector(): VocabQuestion {
    const pool: VocabItem[] = [];
    if (this.sector.jlptLevels.includes('N5')) pool.push(...(vocabN5 as VocabItem[]));
    if (this.sector.jlptLevels.includes('N4')) pool.push(...(vocabN4 as VocabItem[]));
    if (this.sector.jlptLevels.includes('N3')) pool.push(...(vocabN3 as VocabItem[]));

    const chosen = pool[Phaser.Math.Between(0, pool.length - 1)];
    return generateVocabQuestion(chosen);
  }

  private triggerVocabChallenge(question: VocabQuestion): void {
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
      soundManager.playCorrect();
      this.correctAnswers += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);

      const dmgMultiplier = 1 + Math.min(this.combo * 0.15, 1.5);
      const weaponBonus = 1 + (this.weaponLevel - 1) * 0.15;
      const totalDmg = Math.round(this.damage * 2.5 * dmgMultiplier * weaponBonus);

      if (this.lockedEnemyId !== null) {
        const idx = this.enemies.findIndex((e) => e.id === this.lockedEnemyId);
        if (idx >= 0) {
          const target = this.enemies[idx];
          this.fireLockedWeaponBeam(target.sprite.x, target.sprite.y);
          this.destroyEnemy(idx);
          this.challengeQueue = this.challengeQueue.filter((id) => id !== this.lockedEnemyId);
          this.lockedEnemyId = null;
        }
      } else if (this.boss) {
        // Boss: gây sát thương theo công thức thống nhất (Damage * Combo * Weapon)
        this.fireLockedWeaponBeam(this.boss.sprite.x, this.boss.sprite.y);
        this.boss.hp -= totalDmg;
        this.createExplosion(this.boss.sprite.x, this.boss.sprite.y, 0x00f0ff);
        eventBus.emit(GAME_EVENTS.BOSS_HP_UPDATE, {
          hp: Math.max(0, this.boss.hp),
          maxHp: this.boss.maxHp
        });
        if (this.boss.hp <= this.boss.maxHp * 0.5 && this.boss.phase === 1) {
          this.boss.phase = 2;
          this.boss.sprite.setTint(0xff6b8b);
        }
        if (this.boss.hp <= 0) {
          this.handleVictory();
          return;
        }
      }
    } else {
      soundManager.playWrong();
      this.wrongAnswers += 1;
      this.combo = 0;
      this.applyPlayerDamage(15);
      // Giữ nguyên mục tiêu hiện tại và cho địch phản công ngắn trước khi hỏi lại chính câu hỏi đó
      this.retryCooldown = 0.7;
    }

    this.emitHudUpdate();
  }

  private fireLockedWeaponBeam(targetX: number, targetY: number): void {
    const beam = this.add.line(0, 0, this.player.x, this.player.y - 20, targetX, targetY, 0x00f0ff, 1);
    beam.setLineWidth(4, 2);
    beam.setOrigin(0, 0);
    this.tweens.add({
      targets: beam,
      alpha: 0,
      duration: 220,
      onComplete: () => beam.destroy()
    });
  }

  private destroyEnemy(index: number): void {
    const enemy = this.enemies[index];
    soundManager.playExplosion();
    this.createExplosion(enemy.sprite.x, enemy.sprite.y, 0xff2a5f);
    enemy.sprite.destroy();
    this.enemies.splice(index, 1);

    this.enemiesDefeated += 1;
    this.score += 100 + this.combo * 20;
    this.goldEarned += 15;
    this.expEarned += 18;
  }

  private updateEnemies(dt: number): void {
    const { width } = this.scale;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      // Tàu địch tiến dần xuống vùng kích hoạt gần người chơi và lượn ngang
      if (e.sprite.y < 320) {
        e.sprite.y += (e.speed * 0.45) * dt;
      }
      e.sprite.x += Math.sin(this.time.now * 0.002 + e.id) * 65 * dt;
      e.sprite.x = Phaser.Math.Clamp(e.sprite.x, 45, width - 45);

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
        // Bắn thường CHỈ phá thiên thạch, tuyệt đối không gây sát thương lên tàu địch/Boss
        let hit = false;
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
    soundManager.playExplosion();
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
    soundManager.playCorrect();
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
