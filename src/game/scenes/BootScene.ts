import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.generateShipTextures();
    this.generateAsteroidTextures();
    this.generateEnemyTextures();
    this.generateBossTextures();
    this.generateProjectileAndFxTextures();
    this.scene.start('SpaceScene');
  }

  private generateShipTextures(): void {
    const ships: { key: string; primary: number; accent: number }[] = [
      { key: 'ship_interceptor', primary: 0x0f172a, accent: 0x00f0ff },
      { key: 'ship_valkyrie', primary: 0x1e1b4b, accent: 0x8b5cf6 },
      { key: 'ship_dreadnought', primary: 0x271907, accent: 0xf59e0b }
    ];

    for (const s of ships) {
      const g = this.make.graphics({ x: 0, y: 0 });
      // Wings
      g.fillStyle(0x1e293b, 1);
      g.lineStyle(2, s.accent, 1);
      g.fillTriangle(32, 4, 4, 52, 26, 46);
      g.strokeTriangle(32, 4, 4, 52, 26, 46);
      g.fillTriangle(32, 4, 60, 52, 38, 46);
      g.strokeTriangle(32, 4, 60, 52, 38, 46);
      // Main hull
      g.fillStyle(s.primary, 1);
      g.fillPoints(
        [
          new Phaser.Geom.Point(32, 2),
          new Phaser.Geom.Point(44, 46),
          new Phaser.Geom.Point(32, 56),
          new Phaser.Geom.Point(20, 46)
        ],
        true
      );
      g.strokePoints(
        [
          new Phaser.Geom.Point(32, 2),
          new Phaser.Geom.Point(44, 46),
          new Phaser.Geom.Point(32, 56),
          new Phaser.Geom.Point(20, 46)
        ],
        true
      );
      // Cockpit
      g.fillStyle(s.accent, 0.9);
      g.fillEllipse(32, 26, 10, 18);
      // Wingtip cannons
      g.fillStyle(s.accent, 1);
      g.fillRect(10, 42, 3, 10);
      g.fillRect(51, 42, 3, 10);
      g.generateTexture(s.key, 64, 64);
      g.destroy();
    }
  }

  private generateAsteroidTextures(): void {
    const configs = [
      { key: 'asteroid_small', size: 32, color: 0x64748b, stroke: 0x94a3b8 },
      { key: 'asteroid_large', size: 56, color: 0x475569, stroke: 0xcbd5e1 },
      { key: 'asteroid_fast', size: 36, color: 0x38bdf8, stroke: 0xe0f2fe }
    ];

    for (const c of configs) {
      const g = this.make.graphics({ x: 0, y: 0 });
      const r = c.size / 2;
      g.fillStyle(c.color, 1);
      g.lineStyle(2, c.stroke, 0.9);
      const pts: Phaser.Geom.Point[] = [];
      const sides = 8;
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2;
        const rad = r * (i % 2 === 0 ? 0.88 : 0.72);
        pts.push(new Phaser.Geom.Point(r + Math.cos(angle) * rad, r + Math.sin(angle) * rad));
      }
      g.fillPoints(pts, true);
      g.strokePoints(pts, true);
      // Craters
      g.fillStyle(0x0f172a, 0.35);
      g.fillCircle(r * 0.75, r * 0.8, r * 0.2);
      g.fillCircle(r * 1.25, r * 1.15, r * 0.14);
      g.generateTexture(c.key, c.size, c.size);
      g.destroy();
    }
  }

  private generateEnemyTextures(): void {
    const enemies = [
      { key: 'enemy_normal', body: 0xbe123c, accent: 0xff2a5f },
      { key: 'enemy_armored', body: 0xb45309, accent: 0xf59e0b },
      { key: 'enemy_ranged', body: 0x6d28d9, accent: 0xa855f7 }
    ];

    for (const e of enemies) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(e.body, 1);
      g.lineStyle(2, e.accent, 1);
      g.fillPoints(
        [
          new Phaser.Geom.Point(24, 44),
          new Phaser.Geom.Point(6, 12),
          new Phaser.Geom.Point(24, 20),
          new Phaser.Geom.Point(42, 12)
        ],
        true
      );
      g.strokePoints(
        [
          new Phaser.Geom.Point(24, 44),
          new Phaser.Geom.Point(6, 12),
          new Phaser.Geom.Point(24, 20),
          new Phaser.Geom.Point(42, 12)
        ],
        true
      );
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(24, 26, 4);
      g.generateTexture(e.key, 48, 48);
      g.destroy();
    }
  }

  private generateBossTextures(): void {
    const bosses = [
      { key: 'boss_1', hull: 0x1e293b, core: 0x00f0ff },
      { key: 'boss_2', hull: 0x172554, core: 0x38bdf8 },
      { key: 'boss_3', hull: 0x450a0a, core: 0xf97316 },
      { key: 'boss_4', hull: 0x3b0764, core: 0xa855f7 },
      { key: 'boss_5', hull: 0x09051a, core: 0xff2a5f }
    ];

    for (const b of bosses) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(b.hull, 1);
      g.lineStyle(3, b.core, 1);
      g.fillPoints(
        [
          new Phaser.Geom.Point(16, 20),
          new Phaser.Geom.Point(144, 20),
          new Phaser.Geom.Point(128, 76),
          new Phaser.Geom.Point(80, 96),
          new Phaser.Geom.Point(32, 76)
        ],
        true
      );
      g.strokePoints(
        [
          new Phaser.Geom.Point(16, 20),
          new Phaser.Geom.Point(144, 20),
          new Phaser.Geom.Point(128, 76),
          new Phaser.Geom.Point(80, 96),
          new Phaser.Geom.Point(32, 76)
        ],
        true
      );
      // Turrets & Core
      g.fillStyle(b.core, 0.9);
      g.fillCircle(80, 52, 16);
      g.fillStyle(0xffffff, 0.8);
      g.fillCircle(80, 52, 7);
      g.fillStyle(b.core, 1);
      g.fillRect(28, 60, 10, 18);
      g.fillRect(122, 60, 10, 18);
      g.generateTexture(b.key, 160, 110);
      g.destroy();
    }
  }

  private generateProjectileAndFxTextures(): void {
    // Player laser
    const gLaser = this.make.graphics({ x: 0, y: 0 });
    gLaser.fillStyle(0x00f0ff, 1);
    gLaser.fillRoundedRect(2, 0, 4, 18, 2);
    gLaser.fillStyle(0xffffff, 0.9);
    gLaser.fillRect(3, 2, 2, 14);
    gLaser.generateTexture('laser_player', 8, 18);
    gLaser.destroy();

    // Enemy plasma
    const gEnemy = this.make.graphics({ x: 0, y: 0 });
    gEnemy.fillStyle(0xff2a5f, 1);
    gEnemy.fillCircle(6, 6, 5);
    gEnemy.fillStyle(0xffffff, 0.85);
    gEnemy.fillCircle(6, 6, 2);
    gEnemy.generateTexture('laser_enemy', 12, 12);
    gEnemy.destroy();

    // Particle spark
    const gSpark = this.make.graphics({ x: 0, y: 0 });
    gSpark.fillStyle(0xffffff, 1);
    gSpark.fillCircle(4, 4, 4);
    gSpark.generateTexture('fx_spark', 8, 8);
    gSpark.destroy();
  }
}
