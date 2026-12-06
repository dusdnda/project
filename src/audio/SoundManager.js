/**
 * 사운드 매니저 (SoundManager)
 * - 효과음 볼륨: 0.5
 * - BGM 볼륨: 0.3 (타이틀 및 스테이지별 반복 재생)
 * - 반복 효과음(경험치, 피격 등): 재생 시 피치 미세 변조
 * - 버튼 효과음: 피치 고정
 * - 첫 터치/클릭 시 자동 BGM 재생 및 화면 구석 소리 토글 버튼 지원
 */

const WEAPON_SOUNDS = {
  pistol: 0.24,
  shotgun: 0.34,
  crossbow: 0.24,
  laser: 0.22,
  'missile-launch': 0.24,
  'missile-impact': 0.32,
  'blade-hit': 0.19
};

class SoundManagerClass {
  constructor() {
    this.isMuted = false;
    this.musicEnabled = true;
    this.effectsEnabled = true;
    this.bgm = null;
    this.bgmKey = null;
    this.sfxVolume = 0.5;
    this.bgmVolume = 0.3;
  }

  preload(scene) {
    if (!scene.cache.audio.exists('click')) scene.load.audio('click', 'assets/audio/click.wav');
    if (!scene.cache.audio.exists('gem')) scene.load.audio('gem', 'assets/audio/gem.wav');
    if (!scene.cache.audio.exists('levelup')) scene.load.audio('levelup', 'assets/audio/levelup.wav');
    if (!scene.cache.audio.exists('skill')) scene.load.audio('skill', 'assets/audio/skill.wav');
    if (!scene.cache.audio.exists('hit')) scene.load.audio('hit', 'assets/audio/hit.wav');
    if (!scene.cache.audio.exists('boss_alert')) scene.load.audio('boss_alert', 'assets/audio/boss_alert.wav');
    if (!scene.cache.audio.exists('boss_kill')) scene.load.audio('boss_kill', 'assets/audio/boss_kill.wav');
    if (!scene.cache.audio.exists('clear')) scene.load.audio('clear', 'assets/audio/clear.wav');
    if (!scene.cache.audio.exists('gameover')) scene.load.audio('gameover', 'assets/audio/gameover.wav');
    if (!scene.cache.audio.exists('bgm')) scene.load.audio('bgm', 'assets/audio/bgm.mp3');
    for (const name of Object.keys(WEAPON_SOUNDS)) {
      const key = `weapon-${name}`;
      if (!scene.cache.audio.exists(key)) scene.load.audio(key, `assets/audio/weapons/${name}.wav`);
    }
  }

  preloadStageBGM(scene, stageNumber) {
    const key = `stage-bgm-${stageNumber}`;
    if (!scene.cache.audio.exists(key)) {
      scene.load.audio(key, `assets/audio/stages/stage-${String(stageNumber).padStart(2, '0')}.wav`);
    }
    return key;
  }

  initUserInteraction(scene, key = 'bgm') {
    if (this.bgmKey === key && this.bgm?.isPlaying) return;

    const startAudio = () => {
      if (scene.sound && scene.sound.context && scene.sound.context.state === 'suspended') {
        scene.sound.context.resume();
      }
      this.playBGM(scene, key);
    };

    scene.input.once('pointerdown', startAudio);
  }

  playBGM(scene, key = 'bgm') {
    if (!scene || !scene.sound) return;
    if (!scene.cache.audio.exists(key)) key = 'bgm';
    if (!scene.cache.audio.exists(key)) return;

    if (this.bgmKey !== key) this.stopBGM();

    if (!this.bgm) {
      this.bgm = scene.sound.add(key, {
        loop: true,
        volume: this.musicVolume
      });
      this.bgmKey = key;
    }

    if (!this.bgm.isPlaying && !this.bgm.isPaused) {
      this.bgm.play();
    }
  }

  stopBGM() {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
    }
    this.bgm = null;
    this.bgmKey = null;
  }

  pauseAll() {
    if (this.bgm && this.bgm.isPlaying) {
      this.bgm.pause();
    }
  }

  resumeAll() {
    if (this.bgm && this.bgm.isPaused) {
      this.bgm.resume();
    }
  }

  get musicVolume() {
    return this.isMuted || !this.musicEnabled ? 0 : this.bgmVolume;
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    this.bgm?.setVolume(this.musicVolume);
    return this.musicEnabled;
  }

  toggleEffects() {
    this.effectsEnabled = !this.effectsEnabled;
    return this.effectsEnabled;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.bgm?.setVolume(this.musicVolume);
    return this.isMuted;
  }

  playSFX(scene, key, options = {}) {
    if (this.isMuted || !this.effectsEnabled || !scene || !scene.sound) return;
    if (!scene.cache.audio.exists(key)) return;

    const volume = options.volume !== undefined ? options.volume : this.sfxVolume;
    const detune = options.detune !== undefined ? options.detune : 0;

    try {
      scene.sound.play(key, { volume, detune });
    } catch (e) {
      // AudioContext 예외 안전 처리
    }
  }

  playWeapon(scene, name) {
    this.playSFX(scene, `weapon-${name}`, { volume: WEAPON_SOUNDS[name] });
  }

  // 1. 버튼 클릭 (피치 고정)
  playClick(scene) {
    this.playSFX(scene, 'click', { detune: 0 });
  }

  // 2. 보석 습득 (피치 미세 변조: -120 ~ 120 cents)
  playGem(scene) {
    const detune = Phaser.Math.Between(-120, 120);
    this.playSFX(scene, 'gem', { detune });
  }

  // 3. 레벨업
  playLevelUp(scene) {
    this.playSFX(scene, 'levelup');
  }

  // 4. 스킬 선택
  playSkill(scene) {
    this.playSFX(scene, 'skill');
  }

  // 5. 플레이어 피격 (피치 미세 변조: -80 ~ 80 cents)
  playHit(scene) {
    const detune = Phaser.Math.Between(-80, 80);
    this.playSFX(scene, 'hit', { detune });
  }

  // 6. 보스 출현 경고
  playBossAlert(scene) {
    this.playSFX(scene, 'boss_alert');
  }

  // 7. 보스 처치
  playBossKill(scene) {
    this.playSFX(scene, 'boss_kill');
  }

  // 8. 스테이지 클리어
  playClear(scene) {
    this.playSFX(scene, 'clear');
  }

  // 9. 게임오버
  playGameOver(scene) {
    this.playSFX(scene, 'gameover');
  }

  // 화면 구석 소리 토글 버튼 생성 헬퍼
  createSoundToggle(scene, x = 445, y = 30) {
    const container = scene.add.container(x, y).setDepth(150);

    const bg = scene.add.circle(0, 0, 18, 0x1f252e, 0.9)
      .setStrokeStyle(1.5, 0x38bdf8)
      .setInteractive({ useHandCursor: true });

    const icon = scene.add.text(0, 0, this.isMuted ? '🔇' : '🔊', {
      fontSize: '15px'
    }).setOrigin(0.5);
    const refreshIcon = () => icon.setText(this.isMuted ? '🔇' : '🔊');
    scene.events.on('wake', refreshIcon);
    scene.events.once('shutdown', () => scene.events.off('wake', refreshIcon));

    bg.on('pointerdown', (pointer, localX, localY, event) => {
      if (event && event.stopPropagation) event.stopPropagation();
      this.toggleMute();
      refreshIcon();
    });

    container.add([bg, icon]);
    return container;
  }
}

export const SoundManager = new SoundManagerClass();
