import { BASE_ORBIT_SPEED } from '../config/WeaponEvolutions.js';

const BLADE_TEXTURE = 'orbit-blade';
const BLADE_SIZE = 28;
const ORBIT_SPEED_MULTIPLIER = 1.5;

function prepareBladeTexture(scene) {
  if (scene.textures.exists(BLADE_TEXTURE)) return;
  const art = scene.add.graphics();
  const center = BLADE_SIZE / 2;
  for (let i = 0; i < 3; i++) {
    const angle = i * Math.PI * 2 / 3;
    const point = (x, y) => ({
      x: center + x * Math.cos(angle) - y * Math.sin(angle),
      y: center + x * Math.sin(angle) + y * Math.cos(angle)
    });
    const blade = [point(0, -3), point(7, -6), point(13, -4), point(10, 2), point(6, 5), point(1, 5)];
    art.fillStyle(0xf59e0b).fillPoints(blade, true);
    art.lineStyle(2, 0x2c3440).strokePoints(blade, true);
    const tip = point(12, -4);
    const heel = point(6, -4);
    art.lineStyle(2, 0xffffff).lineBetween(heel.x, heel.y, tip.x, tip.y);
  }
  art.fillStyle(0x2c3440).fillCircle(center, center, 5);
  art.fillStyle(0xf59e0b).fillCircle(center, center, 2);
  art.generateTexture(BLADE_TEXTURE, BLADE_SIZE, BLADE_SIZE);
  art.destroy();
}

export class OrbitWeapon {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;

    this.orbitRadius = 65; // 회전 반경
    this.rotationSpeed = BASE_ORBIT_SPEED;
    this.currentAngle = 0;
    this.count = 1; // 무기 개수 (기본 1개)
    this.damage = 15;

    this.group = scene.physics.add.group();
    this.orbs = [];
    this.trails = scene.add.graphics().setDepth(3);

    prepareBladeTexture(scene);
    this.createOrbs();
  }

  createOrbs() {
    this.orbs.forEach(orb => orb.destroy());
    this.orbs = [];
    this.group.clear(true, true);

    for (let i = 0; i < this.count; i++) {
      const orb = this.scene.physics.add.sprite(0, 0, BLADE_TEXTURE).setDepth(4);
      this.group.add(orb);
      const inset = BLADE_SIZE / 2 - 9;
      orb.body.setCircle(9, inset, inset);
      orb.body.setImmovable(true);
      orb.body.moves = false;

      this.orbs.push(orb);
    }
    this.update(0);
  }

  addOrb(amount = 1) {
    this.count += amount;
    this.createOrbs();
  }

  increaseSpeed(rate = 0.25) {
    this.rotationSpeed *= (1 + rate);
  }

  increaseDamage(amount = 5) {
    this.damage += amount;
  }

  update(delta) {
    if (!this.player || !this.player.sprite || !this.player.sprite.active) return;

    const dt = (delta ?? 16) / 1000;
    this.currentAngle += this.rotationSpeed * ORBIT_SPEED_MULTIPLIER * dt;

    const px = this.player.x;
    const py = this.player.y;
    const total = this.orbs.length;
    if (total === 0) return;

    const angleStep = (Math.PI * 2) / total;
    this.trails.clear().lineStyle(3, 0xf59e0b, 0.55);

    this.orbs.forEach((orb, index) => {
      const orbAngle = this.currentAngle + angleStep * index;
      const x = px + Math.cos(orbAngle) * this.orbitRadius;
      const y = py + Math.sin(orbAngle) * this.orbitRadius;

      orb.setPosition(x, y).setRotation(orbAngle + this.currentAngle * 2);
      this.trails.beginPath();
      this.trails.arc(px, py, this.orbitRadius, orbAngle - 0.48, orbAngle - 0.10);
      this.trails.strokePath();
    });
  }
}
