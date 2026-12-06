export function getBossSpawnPosition(boss, width, height) {
  switch (boss.spawnPos) {
    case 'bottom': return { x: width / 2, y: height + 50 };
    case 'left': return { x: -50, y: height / 2 };
    case 'right': return { x: width + 50, y: height / 2 };
    default: return { x: width / 2 + (boss.offsetX || 0), y: -50 };
  }
}

export function showBossWarning(scene, bosses) {
  const { width, height } = scene.scale;
  const warning = scene.add.container(0, 0).setDepth(13);
  const title = bosses.length === 1 ? `${bosses[0].name} 접근 중` : `보스 ${bosses.length}체 접근 중`;
  warning.add(scene.add.text(width / 2, 161, title, {
    fontFamily: 'sans-serif',
    fontSize: '24px',
    fontStyle: 'bold',
    color: '#ef4444',
    backgroundColor: '#2c3440',
    padding: { x: 12, y: 6 }
  }).setOrigin(0.5));
  const mechanic = bosses.some(boss => boss.splitOnDeath) ? '쓰러뜨리면 두 마리로 분열'
    : bosses.some(boss => boss.isFinal) ? '체력이 절반 아래로 내려가면 가속' : '';
  if (mechanic) {
    warning.add(scene.add.text(width / 2, 197, mechanic, {
      fontFamily: 'sans-serif',
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#2c3440',
      padding: { x: 8, y: 4 }
    }).setOrigin(0.5));
  }

  for (const boss of bosses) {
    const spawn = getBossSpawnPosition(boss, width, height);
    const x = Phaser.Math.Clamp(spawn.x, 22, width - 22);
    const y = Phaser.Math.Clamp(spawn.y, 113, height - 26);
    const direction = { bottom: '▲', left: '▶', right: '◀' }[boss.spawnPos] || '▼';
    const radius = boss.radius || 26;
    warning.add([
      scene.add.circle(x, y, radius, 0xef4444, 0.16).setStrokeStyle(2, 0xef4444),
      scene.add.text(x, y, direction, {
        fontFamily: 'sans-serif', fontSize: '18px', color: '#ef4444'
      }).setOrigin(0.5)
    ]);
  }
  return warning;
}
