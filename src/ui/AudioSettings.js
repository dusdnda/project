import { SoundManager } from '../audio/SoundManager.js';
import { createButton } from './UIHelper.js';

export function showAudioSettings(scene) {
  const { width, height } = scene.scale;
  const x = width / 2;
  const y = height / 2;
  const popup = scene.add.container(0, 0).setDepth(160);
  popup.add(scene.add.rectangle(x, y, width, height, 0x15191f, 0.8).setInteractive());
  const panel = scene.add.graphics().fillStyle(0x2c3440).fillRoundedRect(x - 155, y - 174, 310, 348, 10);
  popup.add(panel);

  const makeLabel = (atY, text, size) => scene.add.text(x, atY, text, {
    fontFamily: 'sans-serif',
    fontSize: size,
    color: '#ffffff'
  }).setOrigin(0.5);
  popup.add(makeLabel(y - 135, '소리 설정', '24px'));

  const rows = [
    ['전체 소리', () => !SoundManager.isMuted, () => !SoundManager.toggleMute()],
    ['배경음악', () => SoundManager.musicEnabled, () => SoundManager.toggleMusic()],
    ['효과음', () => SoundManager.effectsEnabled, () => SoundManager.toggleEffects()]
  ];

  rows.forEach(([name, enabled, toggle], index) => {
    const rowY = y - 80 + index * 58;
    const button = createButton(scene, x, rowY, '', () => {
      const active = toggle();
      label.setText(`${name}  ·  ${active ? '켜짐' : '꺼짐'}`);
    }, { width: 220, type: 'secondary' });
    const label = makeLabel(rowY, `${name}  ·  ${enabled() ? '켜짐' : '꺼짐'}`, '18px');
    label.setPosition(0, 0);
    button.add(label);
    popup.add(button);
  });
  popup.add(createButton(scene, x, y + 104, '닫기', () => popup.destroy(), { width: 220 }));
}
