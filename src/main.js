import { Game } from './core/Game.js';
import { GameUI } from './core/UI.js';
import { Settings } from './systems/Settings.js';

const loadingText = document.querySelector('#loading-screen p');

try {
  const settings = new Settings();
  let game;
  const ui = new GameUI({
    onStart: () => game.start(),
    onPause: () => game.pause(),
    onResume: () => game.resume(),
    onRestart: () => {
      game.reset();
      game.start();
    },
    onSkipTime: (minutes) => game.skipTime(minutes),
    onQualityChange: (quality) => {
      settings.setQuality(quality);
      game.applySettings();
    },
    onSensitivityChange: (value) => {
      settings.setCameraSensitivity(value);
      game.applySettings();
    },
    onExit: () => game.pause()
  });

  game = new Game({
    settings,
    onClockChange: (text) => ui.setClock(text),
    onToast: (message) => ui.showToast(message)
  });

  ui.setSettingsValues(settings.getValues());
  ui.setClock(game.clock.getText());
  ui.hideLoading();
} catch (error) {
  console.error(error);
  loadingText.textContent = 'Không thể khởi tạo đồ họa 3D. Hãy mở bằng Chrome hoặc trình duyệt Chromium mới.';
  const heart = document.querySelector('.loading-heart');
  if (heart) heart.textContent = '♡';
}
