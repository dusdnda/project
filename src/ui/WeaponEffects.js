const AMBER = 0xf59e0b;
const OUTLINE = 0x2c3440;
const SKY = 0x38bdf8;

export function showDamageImpact(scene, x, y, radius, damage, isBoss) {
  const { width, height } = scene.scale;
  const textX = Phaser.Math.Clamp(x, 22, width - 22);
  const textY = Phaser.Math.Clamp(y - radius - 16, 116, height - 18);
  const label = scene.add.text(textX, textY, String(damage), {
    fontFamily: 'sans-serif',
    fontSize: isBoss ? '24px' : '18px',
    fontStyle: 'bold',
    color: '#f59e0b',
    stroke: '#2c3440',
    strokeThickness: 4
  }).setOrigin(0.5).setScale(1.22).setDepth(11);
  scene.tweens.add({
    targets: label,
    y: textY - 22,
    scale: 1,
    duration: 130,
    ease: 'Quad.easeOut'
  });
  scene.tweens.add({
    targets: label,
    alpha: 0,
    y: textY - 38,
    delay: 130,
    duration: 270,
    onComplete: () => label.destroy()
  });

  const sparks = scene.add.graphics().setPosition(x, y).setDepth(8);
  const angle = Phaser.Math.FloatBetween(0, Math.PI);
  const reach = isBoss ? 26 : 19;
  for (let i = 0; i < 6; i++) {
    const ray = angle + i * Math.PI / 3;
    const dx = Math.cos(ray);
    const dy = Math.sin(ray);
    sparks.lineStyle(i % 2 ? 2 : 3, i % 2 ? SKY : AMBER);
    sparks.lineBetween(dx * 7, dy * 7, dx * reach, dy * reach);
  }
  sparks.lineStyle(2, AMBER, 0.75).strokeCircle(0, 0, reach * 0.65);
  sparks.setScale(0.55);
  scene.tweens.add({
    targets: sparks,
    scale: 1.65,
    alpha: 0,
    duration: 170,
    ease: 'Quad.easeOut',
    onComplete: () => sparks.destroy()
  });
}

export function showMuzzleFlash(scene, x, y, angle, size) {
  const flash = scene.add.polygon(x, y, [
    0, 9, 9, 5, 10, 0, 17, 5, 28, 9, 17, 13, 10, 18, 9, 13
  ], AMBER).setStrokeStyle(2, OUTLINE).setRotation(angle).setScale(size).setDepth(7);
  scene.tweens.add({
    targets: flash,
    scaleX: size * 1.35,
    alpha: 0,
    duration: 100,
    onComplete: () => flash.destroy()
  });
}

export function showMissileExplosion(scene, x, y, radius) {
  const ring = scene.add.circle(x, y, radius, AMBER, 0.22)
    .setStrokeStyle(4, AMBER).setScale(0.28).setDepth(6);
  const burst = scene.add.star(x, y, 8, radius * 0.2, radius * 0.55, AMBER)
    .setStrokeStyle(2, OUTLINE).setDepth(7);
  scene.tweens.add({
    targets: ring,
    scale: 1,
    alpha: 0,
    duration: 240,
    ease: 'Quad.easeOut',
    onComplete: () => ring.destroy()
  });
  scene.tweens.add({
    targets: burst,
    scale: 1.35,
    alpha: 0,
    duration: 150,
    onComplete: () => burst.destroy()
  });
}
