import * as THREE from 'three';

const STORAGE_KEY = 'happy-birthday-moaw-settings-v1';

const QUALITY = {
  low: { pixelRatioCap: 0.9, shadows: false },
  medium: { pixelRatioCap: 1.2, shadows: false },
  high: { pixelRatioCap: 1.6, shadows: true }
};

export class Settings {
  constructor() {
    this.values = { quality: 'medium', cameraSensitivity: 1 };
    this.load();
  }

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && QUALITY[saved.quality]) this.values.quality = saved.quality;
      if (saved && Number.isFinite(saved.cameraSensitivity)) {
        this.values.cameraSensitivity = Math.min(2, Math.max(0.5, saved.cameraSensitivity));
      }
    } catch {
      // Nếu bộ nhớ trình duyệt bị chặn hoặc dữ liệu lỗi, dùng thiết lập mặc định.
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.values));
    } catch {
      // Game vẫn chạy bình thường nếu không thể lưu cài đặt.
    }
  }

  setQuality(quality) {
    if (!QUALITY[quality]) return;
    this.values.quality = quality;
    this.save();
  }

  setCameraSensitivity(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return;
    this.values.cameraSensitivity = Math.min(2, Math.max(0.5, number));
    this.save();
  }

  getQualityConfig() {
    return QUALITY[this.values.quality];
  }

  getValues() {
    return { ...this.values };
  }

  apply(renderer, world) {
    const config = this.getQualityConfig();
    const deviceRatio = window.devicePixelRatio || 1;
    renderer.setPixelRatio(Math.min(deviceRatio, config.pixelRatioCap));
    renderer.shadowMap.enabled = config.shadows;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    if (world) world.setQuality(this.values.quality);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
}
