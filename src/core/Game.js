import * as THREE from 'three';
import { World } from '../world/World.js';
import { Player } from '../entities/Player.js';
import { GameClock } from './GameClock.js';
import { TouchInput } from './Input.js';

export class Game {
  constructor({ settings, onClockChange = () => {}, onToast = () => {} }) {
    this.settings = settings;
    this.onClockChange = onClockChange;
    this.onToast = onToast;
    this.started = false;
    this.paused = true;
    this.lastFrameTime = 0;
    this.clockUiTimer = 0;
    this.cameraYaw = 0;
    this.cameraPitch = 0.04;
    this.cameraDistance = 7.1;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.domElement.setAttribute('aria-label', 'Khung cảnh trò chơi 3D');
    this.renderer.domElement.style.pointerEvents = 'none';
    document.querySelector('#game-root').prepend(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
    this.world = new World(this.scene);
    this.player = new Player(this.scene, this.world.collisionWorld);
    this.clock = new GameClock((text) => this.onClockChange(text));

    this.input = new TouchInput({
      joystickPad: document.querySelector('#joystick-pad'),
      joystickKnob: document.querySelector('#joystick-knob'),
      cameraZone: document.querySelector('#camera-zone'),
      runButton: document.querySelector('#run-btn'),
      jumpButton: document.querySelector('#jump-btn'),
      punchButton: document.querySelector('#punch-btn')
    });
    this.input.setCameraSensitivity(settings.getValues().cameraSensitivity);

    this.settings.apply(this.renderer, this.world);
    this.updateCamera(1);

    window.addEventListener('resize', () => this.handleResize(), { passive: true });
    document.addEventListener('visibilitychange', () => {
      this.lastFrameTime = 0;
      if (document.hidden) this.input.reset();
    });

    this.renderer.setAnimationLoop((time) => this.animate(time));
  }

  animate(time) {
    const now = time * 0.001;
    const rawDelta = this.lastFrameTime ? now - this.lastFrameTime : 0;
    this.lastFrameTime = now;
    const delta = Math.min(Math.max(rawDelta, 0), 0.05);

    if (this.started && !this.paused && !document.hidden) {
      this.player.update(delta, this.input, this.cameraYaw);
      this.world.update(delta);
      this.clock.update(delta);
      this.clockUiTimer += delta;
      if (this.clockUiTimer >= 0.2) {
        this.clockUiTimer = 0;
        this.onClockChange(this.clock.getText());
      }
      const look = this.input.consumeLookDelta();
      this.cameraYaw -= look.x * 0.0045;
      this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch + look.y * 0.0035, -0.12, 0.78);
      this.updateCamera(delta);
    }

    this.renderer.render(this.scene, this.camera);
  }

  updateCamera(delta) {
    const target = new THREE.Vector3(
      this.player.group.position.x,
      this.player.group.position.y + 1.28,
      this.player.group.position.z
    );
    const horizontal = Math.cos(this.cameraPitch) * this.cameraDistance;
    const desired = new THREE.Vector3(
      target.x + Math.sin(this.cameraYaw) * horizontal,
      target.y + Math.sin(this.cameraPitch) * this.cameraDistance + 0.45,
      target.z + Math.cos(this.cameraYaw) * horizontal
    );
    const smoothing = delta >= 1 ? 1 : 1 - Math.exp(-7 * Math.max(delta, 0.016));
    this.camera.position.lerp(desired, smoothing);
    this.camera.lookAt(target);
  }

  handleResize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.settings.apply(this.renderer, this.world);
  }

  start() {
    this.started = true;
    this.paused = false;
    this.lastFrameTime = 0;
    this.input.reset();
    this.onClockChange(this.clock.getText());
    this.requestLandscape();
  }

  pause() {
    this.paused = true;
    this.input.reset();
  }

  resume() {
    this.paused = false;
    this.lastFrameTime = 0;
    this.requestLandscape();
  }

  skipTime(minutes = 10) {
    const text = this.clock.skipMinutes(minutes);
    this.onClockChange(text);
    this.onToast(`Đã bỏ qua ${minutes} phút trong game.`);
  }

  reset() {
    this.player.reset();
    this.clock.reset();
    this.cameraYaw = 0;
    this.cameraPitch = 0.04;
    this.cameraDistance = 7.1;
    this.input.reset();
    this.clockUiTimer = 0;
    this.updateCamera(1);
    this.onClockChange(this.clock.getText());
  }

  applySettings() {
    this.settings.apply(this.renderer, this.world);
    this.input.setCameraSensitivity(this.settings.getValues().cameraSensitivity);
  }

  requestLandscape() {
    try {
      const lockPromise = screen.orientation?.lock?.('landscape');
      if (lockPromise && typeof lockPromise.catch === 'function') lockPromise.catch(() => {});
    } catch {
      // Nhiều trình duyệt chỉ cho phép đổi hướng trong chế độ cài đặt hệ thống.
    }
  }
}
