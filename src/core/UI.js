export class GameUI {
  constructor({ onStart, onPause, onResume, onRestart, onSkipTime, onQualityChange, onSensitivityChange, onExit }) {
    this.callbacks = { onStart, onPause, onResume, onRestart, onSkipTime, onQualityChange, onSensitivityChange, onExit };
    this.modalLayer = document.querySelector('#modal-layer');
    this.mainMenu = document.querySelector('#main-menu');
    this.pauseMenu = document.querySelector('#pause-menu');
    this.settingsPanel = document.querySelector('#settings-panel');
    this.hud = document.querySelector('#hud');
    this.touchControls = document.querySelector('#touch-controls');
    this.toast = document.querySelector('#toast');
    this.toastTimer = null;
    this.settingsReturnTo = 'main';
    this.bindEvents();
  }

  bindEvents() {
    document.querySelector('#start-btn').addEventListener('click', () => {
      this.hideModal();
      this.showGameplay();
      this.callbacks.onStart();
    });

    document.querySelector('#pause-btn').addEventListener('click', () => {
      this.showPause();
      this.callbacks.onPause();
    });

    document.querySelector('#resume-btn').addEventListener('click', () => {
      this.hideModal();
      this.showGameplay();
      this.callbacks.onResume();
    });

    document.querySelector('#restart-btn').addEventListener('click', () => {
      this.hideModal();
      this.showGameplay();
      this.callbacks.onRestart();
    });

    document.querySelector('#skip-time-btn').addEventListener('click', () => this.callbacks.onSkipTime(10));

    document.querySelector('#open-settings-main').addEventListener('click', () => this.showSettings('main'));
    document.querySelector('#open-settings-pause').addEventListener('click', () => this.showSettings('pause'));
    document.querySelector('#close-settings-btn').addEventListener('click', () => this.closeSettings());

    document.querySelectorAll('.quality-button').forEach((button) => {
      button.addEventListener('click', () => {
        const quality = button.dataset.quality;
        this.setSelectedQuality(quality);
        this.callbacks.onQualityChange(quality);
      });
    });

    const sensitivity = document.querySelector('#camera-sensitivity');
    sensitivity.addEventListener('input', () => {
      const value = Number(sensitivity.value);
      document.querySelector('#camera-sensitivity-value').textContent = `${value.toFixed(1)}×`;
      this.callbacks.onSensitivityChange(value);
    });

    document.querySelector('#exit-btn').addEventListener('click', () => {
      this.callbacks.onExit();
      this.showToast('Bạn có thể đóng thẻ trình duyệt để thoát trò chơi.');
    });
  }

  showGameplay() {
    this.hud.classList.remove('is-hidden');
    this.touchControls.classList.remove('is-hidden');
  }

  hideGameplay() {
    this.hud.classList.add('is-hidden');
    this.touchControls.classList.add('is-hidden');
  }

  hideModal() {
    this.modalLayer.classList.add('is-hidden');
    this.mainMenu.classList.add('is-hidden');
    this.pauseMenu.classList.add('is-hidden');
    this.settingsPanel.classList.add('is-hidden');
  }

  showPause() {
    this.hideGameplay();
    this.modalLayer.classList.remove('is-hidden');
    this.mainMenu.classList.add('is-hidden');
    this.settingsPanel.classList.add('is-hidden');
    this.pauseMenu.classList.remove('is-hidden');
  }

  showSettings(returnTo) {
    this.settingsReturnTo = returnTo;
    this.modalLayer.classList.remove('is-hidden');
    this.mainMenu.classList.add('is-hidden');
    this.pauseMenu.classList.add('is-hidden');
    this.settingsPanel.classList.remove('is-hidden');
  }

  closeSettings() {
    this.settingsPanel.classList.add('is-hidden');
    if (this.settingsReturnTo === 'pause') {
      this.pauseMenu.classList.remove('is-hidden');
    } else {
      this.mainMenu.classList.remove('is-hidden');
    }
  }

  setClock(text) {
    document.querySelector('#game-clock').textContent = text;
  }

  setSelectedQuality(quality) {
    document.querySelectorAll('.quality-button').forEach((button) => {
      button.classList.toggle('is-selected', button.dataset.quality === quality);
    });
  }

  setSettingsValues(values) {
    this.setSelectedQuality(values.quality);
    const slider = document.querySelector('#camera-sensitivity');
    slider.value = String(values.cameraSensitivity);
    document.querySelector('#camera-sensitivity-value').textContent = `${values.cameraSensitivity.toFixed(1)}×`;
  }

  showToast(message) {
    this.toast.textContent = message;
    this.toast.classList.remove('is-hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast.classList.add('is-hidden'), 2200);
  }

  hideLoading() {
    const loading = document.querySelector('#loading-screen');
    loading.classList.add('is-done');
    setTimeout(() => loading.remove(), 550);
  }
}
