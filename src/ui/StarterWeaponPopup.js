import { createSkillCard } from './UIHelper.js';

const choices = [
  ['gun', '권총', '가장 가까운 적에게 빠르게 단발 사격'],
  ['crossbow', '석궁', '여러 적을 꿰뚫는 화살 발사'],
  ['laser', '레이저', '일직선상의 적을 관통하는 광선'],
  ['shotgun', '산탄총', '가까운 적에게 부채꼴로 5발 발사'],
  ['missile', '유도탄', '적을 추적해 충돌 지점 주변에 피해']
];

export function showStarterWeaponPopup(scene, onSelect) {
  const { width, height } = scene.scale;
  const popup = scene.add.container(0, 0).setDepth(100);
  popup.add(scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.78)
    .setInteractive());

  const top = height / 2 - 235;
  popup.add(scene.add.text(width / 2, top, '시작 무기 선택', {
    fontFamily: 'sans-serif',
    fontSize: '24px',
    fontStyle: 'bold',
    color: '#f59e0b'
  }).setOrigin(0.5));
  popup.add(scene.add.text(width / 2, top + 32, '궤도 무기와 함께 사용할 무기를 고르세요', {
    fontFamily: 'sans-serif',
    fontSize: '14px',
    color: '#ffffff'
  }).setOrigin(0.5));

  choices.forEach(([id, name, description], index) => {
    popup.add(createSkillCard(scene, width / 2, top + 88 + index * 76, Math.min(360, width - 32),
      66, name, description, () => {
        popup.destroy();
        onSelect(id);
      }));
  });
}
