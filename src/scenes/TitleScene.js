import { createButton } from '../ui/UIHelper.js';
import { SoundManager } from '../audio/SoundManager.js';
import { showAudioSettings } from '../ui/AudioSettings.js';

export function preloadTitleAssets(scene) {
  if (!scene.textures.exists('player')) {
    scene.load.image('player', 'assets/images/player.png');
  }
  if (!scene.textures.exists('background')) {
    scene.load.image('background', 'assets/images/background.png');
  }
  SoundManager.preload(scene);
}

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  create() {
    const { width, height } = this.scale;

    const center = width / 2;
    const canContinue = this.scene.isSleeping('GameScene');
    if (this.sound.locked) {
      SoundManager.initUserInteraction(this);
    } else {
      SoundManager.playBGM(this);
    }

    // 배경 이미지
    if (this.textures.exists('background') && this.textures.get('background').key !== '__MISSING') {
      this.add.image(width / 2, height / 2, 'background')
        .setDisplaySize(width, height)
        .setAlpha(0.3);
    }

    // 제목
    this.add.text(center, height * 0.18, '탕탕 수호대', {
      fontFamily: 'sans-serif',
      fontSize: '32px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    const heroY = height * 0.36;
    this.add.circle(center, heroY, 80, 0x2c3440, 0.92).setStrokeStyle(3, 0x38bdf8);
    this.add.circle(center, heroY, 66).setStrokeStyle(1, 0x38bdf8, 0.5);
    if (this.textures.exists('player') && this.textures.get('player').key !== '__MISSING') {
      this.add.image(center, heroY, 'player').setDisplaySize(108, 108);
    } else {
      this.add.circle(center, heroY, 38, 0x38bdf8);
    }

    const menu = { width: 248, height: 48 };
    const continueButton = createButton(this, center, height * 0.53, '계속하기', () => {
      const battle = this.scene.get('GameScene');
      SoundManager.playBGM(this, battle.stageBGMKey);
      this.scene.wake('GameScene');
      this.scene.stop();
    }, { ...menu, type: canContinue ? 'primary' : 'secondary' });
    if (!canContinue) continueButton.disableInteractive().setAlpha(0.48);

    createButton(this, center, height * 0.61, '새로 하기', () => {
      if (canContinue) this.scene.stop('GameScene');
      this.scene.start('GameScene', { stage: 1 });
    }, { ...menu, type: canContinue ? 'secondary' : 'primary' });

    createButton(this, center, height * 0.69, '설정', () => showAudioSettings(this), {
      ...menu, type: 'secondary'
    });

    this.add.text(center, height * 0.81, '방향키 / WASD / 드래그로 이동\n공격은 자동으로 발동합니다', {
      fontFamily: 'sans-serif',
      fontSize: '15px',
      color: '#cbd5e1',
      align: 'center',
      lineSpacing: 8
    }).setOrigin(0.5);

  }
}
