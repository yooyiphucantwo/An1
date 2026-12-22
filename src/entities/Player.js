import * as THREE from 'three';

function makeCapsule(radius, length, material) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), material);
}

export class Player {
  constructor(scene, collisionWorld) {
    this.scene = scene;
    this.collisionWorld = collisionWorld;
    this.group = new THREE.Group();
    this.group.position.set(0, 0, 1.7);
    this.scene.add(this.group);

    this.velocityY = 0;
    this.grounded = true;
    this.walkTime = 0;
    this.punchTime = 0;
    this.radius = 0.34;
    this.baseSpeed = 2.45;
    this.runSpeed = 4.35;

    this.createPlaceholderModel();
  }

  createPlaceholderModel() {
    const skin = new THREE.MeshStandardMaterial({ color: 0xf4c9b5, roughness: 0.78 });
    const hair = new THREE.MeshStandardMaterial({ color: 0x59374f, roughness: 0.88 });
    const outfit = new THREE.MeshStandardMaterial({ color: 0xd88eae, roughness: 0.82 });
    const outfitLight = new THREE.MeshStandardMaterial({ color: 0xf0c3d2, roughness: 0.82 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x33354b, roughness: 0.9 });

    this.visual = new THREE.Group();
    this.group.add(this.visual);

    const torso = makeCapsule(0.235, 0.43, outfit);
    torso.position.y = 1.03;
    this.visual.add(torso);

    const collar = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), outfitLight);
    collar.scale.set(1, 0.35, 0.72);
    collar.position.set(0, 1.31, 0.015);
    this.visual.add(collar);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.265, 18, 14), skin);
    head.scale.set(0.92, 1.08, 0.93);
    head.position.set(0, 1.72, 0.04);
    this.visual.add(head);

    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.275, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hair);
    hairCap.scale.set(1.02, 1.05, 1.03);
    hairCap.position.set(0, 1.79, 0.025);
    this.visual.add(hairCap);

    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), hair);
    fringe.scale.set(1.12, 0.44, 0.7);
    fringe.position.set(0, 1.71, 0.225);
    this.visual.add(fringe);

    // Mắt và miệng tối giản để placeholder có nét mặt, sẽ thay bằng model rig ở build tài nguyên.
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x392b3d });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
      eye.position.set(side * 0.09, 1.75, 0.284);
      this.visual.add(eye);
    }

    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.29, 1.28, 0);
    const leftArmMesh = makeCapsule(0.075, 0.36, outfitLight);
    leftArmMesh.position.y = -0.22;
    this.leftArm.add(leftArmMesh);
    this.visual.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.29, 1.28, 0);
    const rightArmMesh = makeCapsule(0.075, 0.36, outfitLight);
    rightArmMesh.position.y = -0.22;
    this.rightArm.add(rightArmMesh);
    this.visual.add(this.rightArm);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.115, 0.54, 0);
    const leftLegMesh = makeCapsule(0.09, 0.48, dark);
    leftLegMesh.position.y = -0.25;
    this.leftLeg.add(leftLegMesh);
    this.visual.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.115, 0.54, 0);
    const rightLegMesh = makeCapsule(0.09, 0.48, dark);
    rightLegMesh.position.y = -0.25;
    this.rightLeg.add(rightLegMesh);
    this.visual.add(this.rightLeg);

    const shoesMaterial = new THREE.MeshStandardMaterial({ color: 0xf0e6e4, roughness: 0.8 });
    for (const side of [-1, 1]) {
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), shoesMaterial);
      shoe.scale.set(1.05, 0.55, 1.5);
      shoe.position.set(side * 0.115, 0.105, 0.075);
      this.visual.add(shoe);
    }

    this.group.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }

  update(delta, input, cameraYaw) {
    const moveX = input.moveX;
    const moveY = input.moveY;
    const magnitude = Math.min(1, Math.hypot(moveX, moveY));

    const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    const forward = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    const movement = new THREE.Vector3()
      .addScaledVector(right, moveX)
      .addScaledVector(forward, -moveY);

    if (movement.lengthSq() > 0.0001) {
      movement.normalize();
      const speed = input.isRunning ? this.runSpeed : this.baseSpeed;
      const step = speed * magnitude * delta;
      this.collisionWorld.resolve(this.group.position, movement.x * step, movement.z * step, this.radius);
      this.group.rotation.y = Math.atan2(movement.x, movement.z);
      this.walkTime += delta * (input.isRunning ? 12 : 8);
    } else {
      this.walkTime = THREE.MathUtils.damp(this.walkTime, 0, 4, delta);
    }

    if (input.consumeJump() && this.grounded) {
      this.velocityY = 5.2;
      this.grounded = false;
    }

    if (!this.grounded) {
      this.velocityY -= 13.5 * delta;
      this.group.position.y += this.velocityY * delta;
      if (this.group.position.y <= 0) {
        this.group.position.y = 0;
        this.velocityY = 0;
        this.grounded = true;
      }
    }

    if (input.consumePunch()) this.punchTime = 0.42;
    if (this.punchTime > 0) this.punchTime = Math.max(0, this.punchTime - delta);

    const moving = magnitude > 0.08;
    const stride = moving ? Math.sin(this.walkTime) * (input.isRunning ? 0.62 : 0.42) : 0;
    this.leftLeg.rotation.x = stride;
    this.rightLeg.rotation.x = -stride;
    this.leftArm.rotation.x = -stride * 0.65;
    this.rightArm.rotation.x = stride * 0.65;

    if (this.punchTime > 0) {
      const punchProgress = 1 - this.punchTime / 0.42;
      const punchAmount = Math.sin(punchProgress * Math.PI);
      this.rightArm.rotation.x = -1.9 * punchAmount;
      this.rightArm.rotation.z = -0.25 * punchAmount;
    } else {
      this.rightArm.rotation.z = THREE.MathUtils.damp(this.rightArm.rotation.z, 0, 12, delta);
    }

    this.visual.position.y = moving && this.grounded ? Math.abs(Math.sin(this.walkTime * 2)) * (input.isRunning ? 0.075 : 0.035) : 0;
  }

  reset() {
    this.group.position.set(0, 0, 1.7);
    this.group.rotation.set(0, 0, 0);
    this.velocityY = 0;
    this.grounded = true;
    this.walkTime = 0;
    this.punchTime = 0;
    this.visual.position.y = 0;
    this.leftArm.rotation.set(0, 0, 0);
    this.rightArm.rotation.set(0, 0, 0);
    this.leftLeg.rotation.set(0, 0, 0);
    this.rightLeg.rotation.set(0, 0, 0);
  }
}
