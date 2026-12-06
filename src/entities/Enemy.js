import { getEnemyTexture } from './EnemyArt.js';

export class Enemy {
  constructor(scene, x, y, options = {}) {
    this.scene = scene;
    this.isBoss = options.isBoss || false;
    this.name = options.name || (this.isBoss ? '보스 몬스터' : '적');
    this.hp = options.hp || (this.isBoss ? 400 : 30);
    this.maxHp = this.hp;
    this.speed = options.speed || (this.isBoss ? 50 : 76); // 적 기본 속도
    this.radius = options.radius || (this.isBoss ? 26 : 13);
    this.color = options.color || (this.isBoss ? 0xd946ef : 0xef4444);
    this.damage = options.damage || (this.isBoss ? 20 : 10);
    this.splitOnDeath = options.splitOnDeath || false;
    this.isFinal = options.isFinal || false;
    this.enraged = false;

    const stage = scene.stageNumber || 1;
    this.textureKey = getEnemyTexture(scene, stage, this.isBoss);
    this.hitTextureKey = getEnemyTexture(scene, stage, this.isBoss, true);
    this.sprite = scene.physics.add.sprite(x, y, this.textureKey);
    this.sprite.setDisplaySize(this.radius * 2, this.radius * 2);
    this.sprite.body.setCircle(this.sprite.width / 2);
    this.sprite.enemyInstance = this;

    this.hpBar = scene.add.graphics().setDepth(2).setPosition(x, y);
    this.drawHealthBar();

    this.hitCooldown = 0;
  }

  get x() {
    return this.sprite ? this.sprite.x : 0;
  }

  get y() {
    return this.sprite ? this.sprite.y : 0;
  }

  drawHealthBar() {
    this.hpBar.clear();
    if (this.isBoss) {
      this.hpBar.lineStyle(this.enraged ? 4 : 2, 0xef4444, 0.8);
      this.hpBar.strokeCircle(0, 0, this.radius + 2);
      if (this.splitOnDeath) {
        this.hpBar.lineStyle(1, 0xef4444, 0.65);
        this.hpBar.strokeCircle(0, 0, this.radius + 7);
      }
    }

    const barWidth = this.isBoss ? Math.max(50, this.radius * 2.2) : this.radius * 2;
    const barHeight = this.isBoss ? 6 : 4;
    const bx = -barWidth / 2;
    const by = -this.radius - (this.isBoss ? 12 : 7);
    this.hpBar.fillStyle(0x15191f, 0.85);
    this.hpBar.fillRect(bx - 1, by - 1, barWidth + 2, barHeight + 2);

    const ratio = this.hp / this.maxHp;
    this.hpBar.fillStyle(this.color, 1);
    this.hpBar.fillRect(bx, by, barWidth * ratio, barHeight);
  }

  takeDamage(amount) {
    if (this.hitCooldown > 0 || !this.sprite) return false;

    this.hp = Math.max(0, this.hp - amount);
    this.hitCooldown = 180; // 0.18초 무적

    // 피격 플래시 효과
    this.sprite.setTexture(this.hitTextureKey);
    this.scene.time.delayedCall(90, () => {
      if (this.sprite && this.sprite.active) {
        this.sprite.setTexture(this.textureKey);
      }
    });

    if (this.hp <= 0) {
      this.destroy();
      return true; // 사망
    }

    if (this.isFinal && !this.enraged && (this.hp / this.maxHp) < 0.5) {
      this.enraged = true;
      this.speed *= 1.25;
      this.color = 0xef4444;
    }
    this.drawHealthBar();
    return false;
  }

  update(playerX, playerY, delta) {
    if (!this.sprite || !this.sprite.active) return;

    if (this.hitCooldown > 0) {
      this.hitCooldown -= (delta || 16);
    }

    const dx = playerX - this.sprite.x;
    const dy = playerY - this.sprite.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 0) {
      this.sprite.body.setVelocity((dx / dist) * this.speed, (dy / dist) * this.speed);
    }

    this.hpBar.setPosition(this.x, this.y);
  }

  stop() {
    if (this.sprite && this.sprite.body) {
      this.sprite.body.setVelocity(0, 0);
    }
  }

  destroy() {
    if (this.hpBar) {
      this.hpBar.destroy();
      this.hpBar = null;
    }
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
  }
}
