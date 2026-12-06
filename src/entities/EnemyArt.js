const SIZE = 48;
const OUTLINE = 0x361920;
const PALETTES = [
  [0xef4444, 0x991b1b, 0xfda4af],
  [0xe84a35, 0xa12422, 0xfca38d],
  [0xdc344a, 0x831b35, 0xfda4af],
  [0xea5455, 0x9f2539, 0xffb4a7],
  [0xeb3860, 0x8e1743, 0xfcb4cf],
  [0xcf3633, 0x7a2225, 0xff9686],
  [0xf05240, 0xa7342d, 0xffb197],
  [0xd84350, 0x802332, 0xf8a4a7],
  [0xd93240, 0x7f1d28, 0xfca5a5],
  [0xf02c51, 0x881534, 0xffa2b9]
];

export function getEnemyTexture(scene, stage, boss, flash = false) {
  const key = `enemy-${stage}-${boss ? 'boss' : 'standard'}${flash ? '-hit' : ''}`;
  if (scene.textures.exists(key)) return key;

  const [armor, shadow, highlight] = flash
    ? [0xffeee8, 0xe58d8d, 0xffffff]
    : PALETTES[stage - 1] || PALETTES[0];
  const art = scene.add.graphics();
  const plate = (x, y, w, h, r, fill) => {
    art.fillStyle(fill).fillRoundedRect(x, y, w, h, r);
    art.lineStyle(2, OUTLINE).strokeRoundedRect(x, y, w, h, r);
  };

  // 장화, 장갑, 몸통 순서로 그려 작은 크기에서도 팔다리를 구분한다.
  plate(12, 32, 10, 14, 4, shadow);
  plate(26, 32, 10, 14, 4, shadow);
  plate(boss ? 2 : 5, 22, boss ? 13 : 10, 13, 4, armor);
  plate(33, 22, boss ? 13 : 10, 13, 4, armor);
  plate(12, 21, 24, 17, 5, armor);
  plate(14, 29, 20, 6, 3, shadow);
  plate(10, 4, 28, 23, 7, armor);
  plate(13, 13, 22, 10, 4, OUTLINE);
  art.fillStyle(highlight).fillRect(16, 16, 6, 2).fillRect(26, 16, 6, 2);

  switch (stage) {
    case 2: // 공사장 안전모
      plate(8, 7, 32, 6, 3, highlight);
      break;
    case 3: // 지하철 헤드램프
      plate(19, 4, 10, 8, 3, highlight);
      break;
    case 4: // 공원 경비대 모자 챙
      plate(21, 8, 19, 5, 2, shadow);
      break;
    case 5: // 연구소 호흡기
      plate(17, 20, 14, 8, 3, shadow);
      art.fillStyle(highlight).fillRect(22, 23, 4, 2);
      break;
    case 6: // 산업 단지 안면 보호대
      plate(10, 11, 28, 11, 3, shadow);
      art.fillStyle(highlight).fillRect(14, 15, 20, 3);
      break;
    case 7: // 사막 방진 스카프
      plate(10, 22, 29, 7, 3, highlight);
      break;
    case 8: // 부두의 방수 후드
      plate(9, 4, 30, 8, 4, shadow);
      art.fillStyle(highlight).fillRect(16, 7, 16, 2);
      break;
    case 9: // 군사 기지 안테나
      art.lineStyle(3, OUTLINE).lineBetween(33, 13, 39, 2);
      art.fillStyle(highlight).fillCircle(39, 3, 2);
      break;
    case 10: // 오염 핵심구 방호 헬멧
      plate(8, 7, 8, 17, 3, shadow);
      plate(32, 7, 8, 17, 3, shadow);
      art.fillStyle(highlight).fillRect(22, 4, 4, 8);
      break;
  }

  if (boss) {
    plate(2, 21, 10, 8, 3, highlight);
    plate(36, 21, 10, 8, 3, highlight);
    art.fillStyle(highlight).fillTriangle(24, 28, 20, 34, 28, 34);
  }

  art.generateTexture(key, SIZE, SIZE);
  art.destroy();
  return key;
}
