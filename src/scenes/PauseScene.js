import { SoundManager } from '../audio/SoundManager.js';
import { createButton } from '../ui/UIHelper.js';

export class PauseScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x15191f, 0.72)
      .setInteractive();
    this.add.text(width / 2, height / 2 - 50, '일시 정지', {
      fontFamily: 'sans-serif',
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    createButton(this, width / 2, height / 2 + 18, '계속하기', () => {
      SoundManager.resumeAll();
      this.scene.resume('GameScene');
      this.scene.stop();
    });
    createButton(this, width / 2, height / 2 + 80, '로비로 돌아가기', () => {
      // Phaser는 실행 중인 씬만 sleep으로 전환한다. 두 작업은 한 프레임의 업데이트 전에 처리된다.
      this.scene.resume('GameScene');
      this.scene.sleep('GameScene');
      this.scene.start('TitleScene');
    }, { type: 'secondary' });
  }
}
