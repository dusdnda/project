const AMBER = 0xf59e0b;
const OUTLINE = 0x2c3440;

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
