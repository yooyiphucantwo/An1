export class TouchInput {
  constructor({ joystickPad, joystickKnob, cameraZone, runButton, jumpButton, punchButton }) {
    this.pad = joystickPad;
    this.knob = joystickKnob;
    this.cameraZone = cameraZone;
    this.runButton = runButton;
    this.jumpButton = jumpButton;
    this.punchButton = punchButton;

    this.moveX = 0;
    this.moveY = 0;
    this.isRunning = false;
    this.jumpQueued = false;
    this.punchQueued = false;
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    this.cameraSensitivity = 1;
    this.activePadPointer = null;
    this.activeCameraPointer = null;
    this.lastCameraPoint = null;

    this.bindJoystick();
    this.bindCamera();
    this.bindButtons();
  }

  bindJoystick() {
    const updateFromEvent = (event) => {
      const rect = this.pad.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxDistance = rect.width * 0.32;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const distance = Math.hypot(dx, dy);
      const scale = distance > maxDistance ? maxDistance / distance : 1;
      const clampedX = dx * scale;
      const clampedY = dy * scale;

      this.moveX = clampedX / maxDistance;
      this.moveY = clampedY / maxDistance;
      this.knob.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
    };

    this.pad.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (this.activePadPointer !== null) return;
      this.activePadPointer = event.pointerId;
      this.pad.setPointerCapture(event.pointerId);
      updateFromEvent(event);
    });

    this.pad.addEventListener('pointermove', (event) => {
      if (event.pointerId !== this.activePadPointer) return;
      event.preventDefault();
      updateFromEvent(event);
    });

    const releasePad = (event) => {
      if (event.pointerId !== this.activePadPointer) return;
      this.activePadPointer = null;
      this.moveX = 0;
      this.moveY = 0;
      this.knob.style.transform = 'translate(0px, 0px)';
    };
    this.pad.addEventListener('pointerup', releasePad);
    this.pad.addEventListener('pointercancel', releasePad);
    this.pad.addEventListener('lostpointercapture', releasePad);
  }

  bindCamera() {
    this.cameraZone.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      this.activeCameraPointer = event.pointerId;
      this.lastCameraPoint = { x: event.clientX, y: event.clientY };
      this.cameraZone.setPointerCapture(event.pointerId);
    });

    this.cameraZone.addEventListener('pointermove', (event) => {
      if (event.pointerId !== this.activeCameraPointer || !this.lastCameraPoint) return;
      this.lookDeltaX += (event.clientX - this.lastCameraPoint.x) * this.cameraSensitivity;
      this.lookDeltaY += (event.clientY - this.lastCameraPoint.y) * this.cameraSensitivity;
      this.lastCameraPoint = { x: event.clientX, y: event.clientY };
    });

    const releaseCamera = (event) => {
      if (event.pointerId !== this.activeCameraPointer) return;
      this.activeCameraPointer = null;
      this.lastCameraPoint = null;
    };
    this.cameraZone.addEventListener('pointerup', releaseCamera);
    this.cameraZone.addEventListener('pointercancel', releaseCamera);
    this.cameraZone.addEventListener('lostpointercapture', releaseCamera);
  }

  bindButtons() {
    this.runButton.addEventListener('click', () => {
      this.isRunning = !this.isRunning;
      this.runButton.setAttribute('aria-pressed', String(this.isRunning));
    });

    const queueAction = (button, queueName) => {
      const activate = (event) => {
        event.preventDefault();
        this[queueName] = true;
        button.classList.add('is-active');
      };
      const deactivate = () => button.classList.remove('is-active');
      button.addEventListener('pointerdown', activate);
      button.addEventListener('pointerup', deactivate);
      button.addEventListener('pointercancel', deactivate);
      button.addEventListener('lostpointercapture', deactivate);
      button.addEventListener('contextmenu', (event) => event.preventDefault());
    };

    queueAction(this.jumpButton, 'jumpQueued');
    queueAction(this.punchButton, 'punchQueued');
  }

  consumeJump() {
    const value = this.jumpQueued;
    this.jumpQueued = false;
    return value;
  }

  consumePunch() {
    const value = this.punchQueued;
    this.punchQueued = false;
    return value;
  }

  consumeLookDelta() {
    const delta = { x: this.lookDeltaX, y: this.lookDeltaY };
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    return delta;
  }

  setCameraSensitivity(value) {
    this.cameraSensitivity = Number(value) || 1;
  }

  reset() {
    this.moveX = 0;
    this.moveY = 0;
    this.isRunning = false;
    this.jumpQueued = false;
    this.punchQueued = false;
    this.runButton.setAttribute('aria-pressed', 'false');
    this.knob.style.transform = 'translate(0px, 0px)';
  }
}
