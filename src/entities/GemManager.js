import { SoundManager } from '../audio/SoundManager.js';

const MAGNET_RADIUS = 144;

export class GemManager {
  constructor(scene, player, onGemCollected) {
    this.scene = scene;
    this.player = player;
    this.onGemCollected = onGemCollected;

    this.group = scene.physics.add.group();
  }

  spawnGem(x, y, expValue = 10) {
    const gem = this.scene.add.circle(x, y, 6, 0x10b981); // 초록색 보석
    this.scene.physics.add.existing(gem);
    gem.body.setCircle(6);
    gem.expValue = expValue;

    this.group.add(gem);
    gem.body.setImmovable(true);
  }

  collectGem(gemSprite) {
    if (!gemSprite || !gemSprite.active || gemSprite.isCollected) return;
    gemSprite.isCollected = true;
    if (gemSprite.body) {
      gemSprite.body.enable = false;
    }

    const expValue = gemSprite.expValue || 10;
    SoundManager.playGem(this.scene);
    
    // 젬 습득 시 살짝 커졌다가 사라지는 트윈 연출
    this.scene.tweens.add({
      targets: gemSprite,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 120,
      onComplete: () => {
        if (gemSprite && gemSprite.active) {
          gemSprite.destroy();
        }
      }
    });

    if (this.onGemCollected) {
      this.onGemCollected(expValue);
    }
  }

  update() {
    for (const gem of this.group.getChildren()) {
      if (!gem.active || gem.isCollected || !gem.body.enable) continue;
      const dx = this.player.x - gem.x;
      const dy = this.player.y - gem.y;
      const distance = Math.hypot(dx, dy);
      if (distance === 0 || (!gem.isAttracted && distance > MAGNET_RADIUS)) continue;

      gem.isAttracted = true;
      const speed = Math.min(this.player.speed + 110, distance * 18);
      gem.body.setVelocity(dx / distance * speed, dy / distance * speed);
    }
  }
}
