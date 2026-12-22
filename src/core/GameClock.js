const GAME_SECONDS_PER_REAL_SECOND = 2.5;
const START_UTC_MS = Date.UTC(2027, 0, 24, 16, 0, 0); // 23:00 ngày 24/01 tại Việt Nam (UTC+7)

export class GameClock {
  constructor(onChange = () => {}) {
    this.elapsedGameSeconds = 0;
    this.onChange = onChange;
    this.lastText = '';
    this.formatter = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
  }

  update(realDeltaSeconds) {
    this.elapsedGameSeconds += Math.max(0, realDeltaSeconds) * GAME_SECONDS_PER_REAL_SECOND;
    return this.getText();
  }

  skipMinutes(gameMinutes = 10) {
    this.elapsedGameSeconds += Math.max(0, gameMinutes) * 60;
    return this.getText();
  }

  getDate() {
    return new Date(START_UTC_MS + this.elapsedGameSeconds * 1000);
  }

  getText() {
    const parts = this.formatter.formatToParts(this.getDate());
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.day}/${values.month}/${values.year} · ${values.hour}:${values.minute}`;
  }

  getElapsedGameSeconds() {
    return this.elapsedGameSeconds;
  }

  reset() {
    this.elapsedGameSeconds = 0;
    this.lastText = '';
    this.onChange(this.getText());
  }
}
