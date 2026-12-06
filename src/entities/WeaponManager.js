import { OrbitWeapon } from './OrbitWeapon.js';
import { SoundManager } from '../audio/SoundManager.js';
import { showMissileExplosion, showMuzzleFlash } from '../ui/WeaponEffects.js';
import { ORBIT_EVOLUTION, CROSSBOW_EVOLUTION } from '../config/WeaponEvolutions.js';

const WEAPON_DAMAGE_BOOST = 2.16;
const FIRE_RATE_MULTIPLIER = 1.5;
const LASER_RATE_MULTIPLIER = 2;
const PROJECTILE_SPEED_MULTIPLIER = 1.5;
const MISSILE_BASE_SPEED = 360;

export class WeaponManager {
  constructor(scene, player, enemyManager) {
    this.scene = scene;
    this.player = player;
    this.enemyManager = enemyManager;

    // 1. 기본 회전 궤도 위성 무기
    this.orbitWeapon = new OrbitWeapon(scene, player);

    // 2. 추가 무기 스펙
    this.gun = { level: 0, timer: 0, interval: 550, baseDamage: 25 };
    this.crossbow = { level: 0, timer: 0, interval: 1100, baseDamage: 40 };
    this.laser = { level: 0, timer: 0, interval: 1700, baseDamage: 38 };
    this.shotgun = { level: 0, timer: 0, interval: 1000, baseDamage: 14 };
    this.missile = { level: 0, timer: 0, interval: 1300, baseDamage: 45 };

    this.damageMultiplier = 1.0;
    this.orbitEvolved = false;
    this.crossbowEvolved = false;
    this.bladeSoundCooldown = 0;

    // 투사체 그룹 생성
    this.bullets = scene.physics.add.group();
    this.bolts = scene.physics.add.group();

    // 레이저 그래픽스
    this.laserGraphics = scene.add.graphics().setDepth(5);
    this.missileTrails = scene.add.graphics().setDepth(4);

    // 충돌 등록
    this.setupCollisions();
  }

  setupCollisions() {
    // 1. 총알 <-> 적 충돌
    this.scene.physics.add.overlap(
      this.bullets,
      this.enemyManager.group,
      (bulletSprite, enemySprite) => {
        if (this.scene.isGameOver || !bulletSprite.active || !this.enemyManager.canTarget(enemySprite)) return;
        if (bulletSprite.sourceEnemy === enemySprite) return;
        const damage = this.getDamage(bulletSprite.damageValue);
        if (bulletSprite.isMissile) {
          this.explodeMissile(bulletSprite, enemySprite, damage);
        } else {
          this.enemyManager.damageEnemy(enemySprite, damage);
        }
        bulletSprite.destroy();
      }
    );

    // 2. 석궁 화살 (관통) <-> 적 충돌
    this.scene.physics.add.overlap(
      this.bolts,
      this.enemyManager.group,
      (boltSprite, enemySprite) => {
        if (this.scene.isGameOver || !boltSprite.active || !this.enemyManager.canTarget(enemySprite)) return;
        if (boltSprite.hitEnemies && boltSprite.hitEnemies.has(enemySprite)) return;

        boltSprite.hitEnemies.add(enemySprite);
        const damage = this.getDamage(boltSprite.damageValue);
        const { x, y } = enemySprite;
        const hit = this.enemyManager.damageEnemy(enemySprite, damage);
        if (hit && boltSprite.canSplit && !this.scene.isGameOver) {
          boltSprite.canSplit = false;
          this.splitBolt(x, y, boltSprite.rotation, boltSprite.damageValue / 2, enemySprite);
        }

        boltSprite.pierceLeft -= 1;
        if (boltSprite.pierceLeft <= 0) {
          boltSprite.destroy();
        }
      }
    );

    // 3. 궤도 무기 <-> 적 충돌
    this.scene.physics.add.overlap(
      this.orbitWeapon.group,
      this.enemyManager.group,
      (orb, enemySprite) => {
        if (!this.scene.isPaused && !this.scene.isGameOver) {
          const damage = this.getDamage(this.orbitWeapon.damage);
          const hit = this.enemyManager.damageEnemy(enemySprite, damage);
          if (hit && this.bladeSoundCooldown <= 0) {
            SoundManager.playWeapon(this.scene, 'blade-hit');
            this.bladeSoundCooldown = 85;
          }
        }
      }
    );
  }

  getDamage(baseDamage) {
    return Math.round(baseDamage * this.damageMultiplier * WEAPON_DAMAGE_BOOST);
  }

  // 가장 가까운 적 탐색
  getNearestEnemy(maxRange = 450, px = this.player.x, py = this.player.y) {
    const enemies = this.enemyManager.enemies;
    if (!enemies || enemies.length === 0) return null;

    let nearest = null;
    let minDist = maxRange;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!this.enemyManager.canTarget(e.sprite)) continue;

      const dist = Math.hypot(e.x - px, e.y - py);
      if (dist < minDist) {
        minDist = dist;
        nearest = e;
      }
    }
    return nearest;
  }

  // 1. 총 자동 발사 (가장 가까운 적에게 빠른 탄환)
  fireGun() {
    const target = this.getNearestEnemy(400);
    if (!target) return;

    const px = this.player.x;
    const py = this.player.y;
    const dx = target.x - px;
    const dy = target.y - py;
    const dist = Math.hypot(dx, dy);
    if (dist === 0) return;

    const damage = this.gun.baseDamage + (this.gun.level - 1) * 8;
    const angle = Math.atan2(dy, dx);
    this.flashAtMuzzle(angle, 0.72);
    const bullet = this.scene.add.ellipse(px, py, 18, 5, 0xf59e0b)
      .setStrokeStyle(1, 0x2c3440);
    this.launchBullet(bullet, angle, damage, 4, 520, 1200);
    SoundManager.playWeapon(this.scene, 'pistol');
  }

  flashAtMuzzle(angle, size) {
    const distance = this.player.radius * 0.86;
    showMuzzleFlash(this.scene, this.player.x + Math.cos(angle) * distance,
      this.player.y + Math.sin(angle) * distance, angle, size);
  }

  launchBullet(bullet, angle, damage, radius, speed, lifetime) {
    bullet.setRotation(angle).setDepth(5);
    this.scene.physics.add.existing(bullet);
    this.bullets.add(bullet);
    bullet.body.setCircle(radius, bullet.width / 2 - radius, bullet.height / 2 - radius);
    const boostedSpeed = speed * PROJECTILE_SPEED_MULTIPLIER;
    bullet.body.setVelocity(Math.cos(angle) * boostedSpeed, Math.sin(angle) * boostedSpeed);
    bullet.damageValue = damage;
    this.scene.time.delayedCall(lifetime / PROJECTILE_SPEED_MULTIPLIER, () => {
      if (bullet.active) bullet.destroy();
    });
    return bullet;
  }

  fireShotgun() {
    const target = this.getNearestEnemy(225);
    if (!target) return;

    const angle = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    const damage = this.shotgun.baseDamage + (this.shotgun.level - 1) * 4;
    this.flashAtMuzzle(angle, 1.35);
    for (let pellet = -2; pellet <= 2; pellet += 1) {
      const streak = this.scene.add.ellipse(this.player.x, this.player.y, 24, 4, 0xf59e0b)
        .setStrokeStyle(1, 0x2c3440);
      this.launchBullet(streak, angle + pellet * 0.14, damage, 3, 540, 460);
    }
    SoundManager.playWeapon(this.scene, 'shotgun');
    return true;
  }

  fireMissile() {
    const target = this.getNearestEnemy(450);
    if (!target) return;

    const angle = Math.atan2(target.y - this.player.y, target.x - this.player.x);
    const damage = this.missile.baseDamage + (this.missile.level - 1) * 12;
    this.flashAtMuzzle(angle, 0.85);
    const missile = this.scene.add.polygon(this.player.x, this.player.y, [
      0, 0, 10, 4, 23, 4, 32, 8, 23, 12, 10, 12, 0, 16, 4, 8
    ], 0xf59e0b).setStrokeStyle(2, 0x2c3440);
    this.launchBullet(missile, angle, damage, 7, MISSILE_BASE_SPEED, 2000).isMissile = true;
    SoundManager.playWeapon(this.scene, 'missile-launch');
    return true;
  }

  explodeMissile(missile, impact, damage) {
    const radius = 55;
    showMissileExplosion(this.scene, missile.x, missile.y, radius);
    SoundManager.playWeapon(this.scene, 'missile-impact');
    this.enemyManager.enemies.forEach(enemy => {
      if (!this.enemyManager.canTarget(enemy.sprite)) return;
      if (enemy.sprite === impact || Math.hypot(enemy.x - missile.x, enemy.y - missile.y) <= radius) {
        this.enemyManager.damageEnemy(enemy.sprite, damage);
      }
    });
  }

  // 2. 석궁 발사 (적 무리를 꿰뚫는 강력한 관통 볼트)
  fireCrossbow() {
    const target = this.getNearestEnemy(450);
    if (!target) return;

    const px = this.player.x;
    const py = this.player.y;
    const dx = target.x - px;
    const dy = target.y - py;
    const angle = Math.atan2(dy, dx);
    const dist = Math.hypot(dx, dy);
    if (dist === 0) return;

    const bolt = this.scene.add.polygon(px, py, [
      0, 0, 8, 3, 20, 3, 20, 0, 28, 5, 20, 10, 20, 7, 8, 7, 0, 10, 3, 5
    ], 0x38bdf8).setStrokeStyle(2, 0x2c3440).setRotation(angle).setDepth(5);
    this.scene.physics.add.existing(bolt);
    bolt.body.setSize(18, 5, true);
    bolt.damageValue = this.crossbow.baseDamage + (this.crossbow.level - 1) * 12;
    bolt.pierceLeft = 2 + this.crossbow.level; // 관통 횟수
    bolt.hitEnemies = new Set();
    bolt.canSplit = this.crossbowEvolved;

    this.bolts.add(bolt);
    const speed = 580 * PROJECTILE_SPEED_MULTIPLIER;
    bolt.body.setVelocity((dx / dist) * speed, (dy / dist) * speed);
    SoundManager.playWeapon(this.scene, 'crossbow');

    this.scene.time.delayedCall(1200 / PROJECTILE_SPEED_MULTIPLIER, () => {
      if (bolt && bolt.active) bolt.destroy();
    });
  }

  splitBolt(x, y, direction, damage, sourceEnemy) {
    for (const offset of [-0.48, 0.48]) {
      const angle = direction + offset;
      const fragment = this.scene.add.ellipse(
        x + Math.cos(angle) * 12, y + Math.sin(angle) * 12, 15, 4, 0xf59e0b
      ).setStrokeStyle(1, 0x2c3440);
      this.launchBullet(fragment, angle, damage, 3, 480, 380).sourceEnemy = sourceEnemy;
    }
  }

  // 3. 레이저 발사 (화면을 가로지르는 순간 관통 빔)
  fireLaser() {
    const target = this.getNearestEnemy(450);
    if (!target) return;
    const px = this.player.x;
    const py = this.player.y;
    const dx = target.x - px;
    const dy = target.y - py;
    const angle = Math.atan2(dy, dx);

    // 빔 끝점 계산 (화면 밖까지 연장)
    const beamLength = 650;
    const endX = px + Math.cos(angle) * beamLength;
    const endY = py + Math.sin(angle) * beamLength;

    // 빔 시각 효과 (Graphics)
    const beamWidth = 6 + (this.laser.level - 1) * 2;
    this.laserGraphics.clear().setAlpha(1);

    // 겉 테두리 광선
    this.laserGraphics.lineStyle(beamWidth + 4, 0x38bdf8, 0.5);
    this.laserGraphics.lineBetween(px, py, endX, endY);
    // 중심 코어 광선
    this.laserGraphics.lineStyle(beamWidth, 0xffffff, 0.9);
    this.laserGraphics.lineBetween(px, py, endX, endY);
    this.laserGraphics.fillStyle(0x38bdf8, 1).fillCircle(px, py, beamWidth + 3);
    SoundManager.playWeapon(this.scene, 'laser');

    this.scene.tweens.add({
      targets: this.laserGraphics,
      alpha: 0,
      duration: 180
    });

    // 빔 선상에 있는 모든 적 타격 판정
    const damage = this.getDamage(this.laser.baseDamage + (this.laser.level - 1) * 10);
    const hitThreshold = 22 + beamWidth;

    this.enemyManager.enemies.forEach(enemy => {
      if (!enemy.sprite || !enemy.sprite.active) return;
      const ex = enemy.x;
      const ey = enemy.y;

      // 점과 선분 사이의 최단 거리 계산
      const distToBeam = this.distToSegment(ex, ey, px, py, endX, endY);
      if (distToBeam <= hitThreshold) {
        this.enemyManager.damageEnemy(enemy.sprite, damage);
      }
    });
  }

  distToSegment(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  upgrade(type) {
    switch (type) {
      case 'gun':
        this.gun.level += 1;
        this.gun.interval = Math.max(220, 550 - (this.gun.level - 1) * 70);
        break;
      case 'crossbow':
        this.crossbow.level += 1;
        this.crossbow.interval = Math.max(500, 1100 - (this.crossbow.level - 1) * 120);
        break;
      case 'laser':
        this.laser.level += 1;
        this.laser.interval = Math.max(800, 1700 - (this.laser.level - 1) * 180);
        break;
      case 'shotgun':
        this.shotgun.level += 1;
        break;
      case 'missile':
        this.missile.level += 1;
        break;
      case 'add_orb':
        this.orbitWeapon.addOrb(2);
        break;
      case 'speed_up':
        this.orbitWeapon.increaseSpeed(0.30);
        break;
      case 'damage_boost':
        this.damageMultiplier += 0.30;
        break;
      case ORBIT_EVOLUTION.id:
        if (ORBIT_EVOLUTION.canEvolve(this.getState())) {
          this.orbitEvolved = true;
          this.orbitWeapon.orbitRadius = 92;
          this.orbitWeapon.addOrb();
        }
        break;
      case CROSSBOW_EVOLUTION.id:
        if (CROSSBOW_EVOLUTION.canEvolve(this.getState())) this.crossbowEvolved = true;
        break;
    }
  }

  update(delta) {
    const dt = delta || 16;
    const firingTime = dt * FIRE_RATE_MULTIPLIER;
    this.bladeSoundCooldown = Math.max(0, this.bladeSoundCooldown - dt);

    // 1. 궤도 무기 갱신
    if (this.orbitWeapon) {
      this.orbitWeapon.update(delta);
    }

    // 2. 총 발사 갱신
    if (this.gun.level > 0) {
      this.gun.timer += firingTime;
      if (this.gun.timer >= this.gun.interval) {
        this.gun.timer = 0;
        this.fireGun();
      }
    }

    // 3. 석궁 발사 갱신
    if (this.crossbow.level > 0) {
      this.crossbow.timer += firingTime;
      if (this.crossbow.timer >= this.crossbow.interval) {
        this.crossbow.timer = 0;
        this.fireCrossbow();
      }
    }

    // 4. 레이저 발사 갱신
    if (this.laser.level > 0) {
      const laserRate = this.player.level > 20 ? LASER_RATE_MULTIPLIER * 2 : LASER_RATE_MULTIPLIER;
      this.laser.timer += dt * laserRate;
      if (this.laser.timer >= this.laser.interval) {
        this.laser.timer = 0;
        this.fireLaser();
      }
    }

    for (const weapon of [this.shotgun, this.missile]) {
      if (weapon.level === 0) continue;
      weapon.timer = Math.min(weapon.timer + firingTime, weapon.interval);
      if (weapon.timer < weapon.interval) continue;
      const fire = weapon === this.shotgun ? this.fireShotgun : this.fireMissile;
      if (fire.call(this)) weapon.timer = 0;
    }

    this.missileTrails.clear();
    for (const bullet of this.bullets.getChildren()) {
      if (!bullet.isMissile) continue;
      const target = this.getNearestEnemy(450, bullet.x, bullet.y);
      if (target) {
        const angle = Math.atan2(target.y - bullet.y, target.x - bullet.x);
        bullet.setRotation(angle);
        const speed = MISSILE_BASE_SPEED * PROJECTILE_SPEED_MULTIPLIER;
        bullet.body.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      }
      const dx = Math.cos(bullet.rotation);
      const dy = Math.sin(bullet.rotation);
      this.missileTrails.lineStyle(7, 0xf59e0b, 0.65).lineBetween(
        bullet.x - dx * 13, bullet.y - dy * 13,
        bullet.x - dx * 37, bullet.y - dy * 37
      );
    }
  }

  // 스테이지 간 보존할 무기 상태 반환
  getState() {
    return {
      orbitCount: this.orbitWeapon.count,
      orbitSpeed: this.orbitWeapon.rotationSpeed,
      orbitDamage: this.orbitWeapon.damage,
      gunLevel: this.gun.level,
      crossbowLevel: this.crossbow.level,
      laserLevel: this.laser.level,
      shotgunLevel: this.shotgun.level,
      missileLevel: this.missile.level,
      orbitEvolved: this.orbitEvolved,
      crossbowEvolved: this.crossbowEvolved,
      damageMultiplier: this.damageMultiplier
    };
  }

  // 스테이지 시작 시 이전 무기 상태 복원
  loadState(state) {
    if (!state) return;
    this.orbitEvolved = state.orbitEvolved === true;
    this.crossbowEvolved = state.crossbowEvolved === true;
    if (this.orbitEvolved) this.orbitWeapon.orbitRadius = 92;
    if (state.orbitCount) {
      this.orbitWeapon.count = state.orbitCount;
      this.orbitWeapon.rotationSpeed = state.orbitSpeed || this.orbitWeapon.rotationSpeed;
      this.orbitWeapon.damage = state.orbitDamage || this.orbitWeapon.damage;
      this.orbitWeapon.createOrbs();
    }
    if (state.gunLevel) {
      this.gun.level = state.gunLevel;
      this.gun.interval = Math.max(220, 550 - (this.gun.level - 1) * 70);
    }
    if (state.crossbowLevel) {
      this.crossbow.level = state.crossbowLevel;
      this.crossbow.interval = Math.max(500, 1100 - (this.crossbow.level - 1) * 120);
    }
    if (state.laserLevel) {
      this.laser.level = state.laserLevel;
      this.laser.interval = Math.max(800, 1700 - (this.laser.level - 1) * 180);
    }
    if (state.damageMultiplier) {
      this.damageMultiplier = state.damageMultiplier;
    }
    this.shotgun.level = state.shotgunLevel || 0;
    this.missile.level = state.missileLevel || 0;
  }

  // 현재 장착된 무기 요약 텍스트
  getActiveWeaponsSummary() {
    const orbitName = this.orbitEvolved ? ORBIT_EVOLUTION.name : '공전 칼날';
    const crossbowName = this.crossbowEvolved ? CROSSBOW_EVOLUTION.name : '석궁';
    const list = [`${orbitName} ${this.orbitWeapon.count}기`];
    if (this.gun.level > 0) list.push(`권총 Lv.${this.gun.level}`);
    if (this.crossbow.level > 0) list.push(`${crossbowName} Lv.${this.crossbow.level}`);
    if (this.laser.level > 0) list.push(`레이저 Lv.${this.laser.level}`);
    if (this.shotgun.level > 0) list.push(`산탄총 Lv.${this.shotgun.level}`);
    if (this.missile.level > 0) list.push(`유도탄 Lv.${this.missile.level}`);
    return list.join(' · ');
  }
}
