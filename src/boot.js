const message = document.querySelector('#boot-message');
const retry = document.querySelector('#boot-retry');
retry.addEventListener('click', () => location.reload());
const loadingTimeout = setTimeout(() => {
  message.textContent = '게임을 불러오는 데 시간이 걸리고 있습니다.';
  retry.hidden = false;
}, 15000);

async function boot() {
  try {
    if (!window.Phaser) throw new Error('Phaser failed to load');
    const { startGame, pauseGame, resumeGame } = await import('./main.js');
    let sdk;
    let paused = false;
    let ready = false;

    // 원스토어는 게임을 iframe으로 실행한다.
    if (window.parent !== window) {
      let createSDK;
      try {
        ({ createSDK } = await import('https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js'));
      } catch (error) {
        console.warn('ONE store SDK failed to load:', error);
      }

      if (createSDK) {
        sdk = createSDK();
        window.oneStoreSDK = sdk;
        sdk.on('pause', () => {
          paused = true;
          if (ready) pauseGame();
        });
        sdk.on('resume', () => {
          paused = false;
          if (ready) resumeGame();
        });
        sdk.on('exit', () => {});
        sdk.onBackPressed(() => false);
        const info = await sdk.initializeAsync();
        if (info.err) sdk = undefined;
      }
    }

    startGame({
      onProgress(progress) {
        message.textContent = `게임을 불러오는 중입니다… ${progress}%`;
        sdk?.setLoadingProgress(progress);
      },
      async beforeTitle() {
        if (sdk) {
          const info = await sdk.startGameAsync();
          if (info?.err) throw new Error(info.err.reason || 'ONE store start failed');
        }
      },
      onReady() {
        clearTimeout(loadingTimeout);
        document.querySelector('#boot-status').hidden = true;
        ready = true;
        if (paused) pauseGame();
      },
      onError: showError
    });
  } catch (error) {
    showError(error);
  }
}

function showError(error) {
  clearTimeout(loadingTimeout);
  console.warn('Game boot failed:', error);
  message.textContent = '게임을 시작하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.';
  retry.hidden = false;
}

boot();
