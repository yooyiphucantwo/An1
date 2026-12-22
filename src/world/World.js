import * as THREE from 'three';
import { CollisionWorld } from '../systems/CollisionWorld.js';

function standard(color, roughness = 0.85, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addBox(parent, size, position, material, castShadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export class World {
  constructor(scene) {
    this.scene = scene;
    this.fireflies = [];
    this.clock = 0;
    this.shadowLights = [];
    this.createEnvironment();
    this.createHouse();
    this.createShed();
    this.createNeighbourhood();
    this.createFireflies();

    this.collisionWorld = new CollisionWorld({
      homeCenter: { x: 0, z: -5.5 },
      maxDistance: 20,
      obstacles: [
        { minX: -4.65, maxX: 4.65, minZ: -9.1, maxZ: -3.0 },
        { minX: 6.3, maxX: 9.7, minZ: -2.2, maxZ: 1.3 },
        { minX: -13.3, maxX: -8.7, minZ: -10.8, maxZ: -4.5 },
        { minX: 10.4, maxX: 14.8, minZ: -12.4, maxZ: -6.0 },
        { minX: -7.5, maxX: -6.9, minZ: -1.7, maxZ: 1.8 },
        { minX: 5.9, maxX: 6.5, minZ: 4.0, maxZ: 7.2 },
        { minX: -3.3, maxX: -2.7, minZ: 8.3, maxZ: 11.5 }
      ]
    });
  }

  createEnvironment() {
    this.scene.background = new THREE.Color(0x11162d);
    this.scene.fog = new THREE.FogExp2(0x11162d, 0.0105);

    const hemi = new THREE.HemisphereLight(0x9cafd9, 0x333044, 1.45);
    this.scene.add(hemi);

    const moonLight = new THREE.DirectionalLight(0xb7c7ef, 1.15);
    moonLight.position.set(-12, 22, 8);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.left = -24;
    moonLight.shadow.camera.right = 24;
    moonLight.shadow.camera.top = 24;
    moonLight.shadow.camera.bottom = -24;
    moonLight.shadow.bias = -0.0004;
    this.scene.add(moonLight);
    this.shadowLights.push(moonLight);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), standard(0x293b39));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const path = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 34), standard(0x77736f));
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, -0.015, 9);
    this.scene.add(path);

    const verge = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), standard(0x354b43));
    verge.rotation.x = -Math.PI / 2;
    verge.position.set(0, -0.012, -0.2);
    this.scene.add(verge);

    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 18), new THREE.MeshBasicMaterial({ color: 0xf4e8d7 }));
    moon.position.set(-18, 15, -33);
    this.scene.add(moon);

    const starPositions = [];
    for (let i = 0; i < 440; i += 1) {
      const x = (Math.random() - 0.5) * 90;
      const y = 10 + Math.random() * 35;
      const z = -18 - Math.random() * 65;
      starPositions.push(x, y, z);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xe7e8ff, size: 0.12, sizeAttenuation: true, transparent: true, opacity: 0.9 }));
    this.scene.add(stars);

    this.createAurora();
  }

  createAurora() {
    const palettes = [0x65d6c4, 0x719bdc, 0xb78bd6];
    for (let band = 0; band < 3; band += 1) {
      const points = [];
      for (let i = 0; i <= 16; i += 1) {
        const x = -30 + i * 3.75;
        const y = 14.6 + Math.sin(i * 0.55 + band * 0.9) * 1.9 + band * 0.8;
        const z = -32 - Math.cos(i * 0.35 + band) * 2.5;
        points.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const ribbon = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 70, 0.11 + band * 0.025, 5, false),
        new THREE.MeshBasicMaterial({ color: palettes[band], transparent: true, opacity: 0.28 - band * 0.045 })
      );
      this.scene.add(ribbon);
    }
  }

  createHouse() {
    const house = new THREE.Group();
    house.position.set(0, 0, -6.1);
    this.scene.add(house);

    const wall = standard(0xe2cdbb);
    const roof = standard(0x4e4557);
    const trim = standard(0x725d5a);
    const glass = new THREE.MeshStandardMaterial({ color: 0xffd99d, emissive: 0xffb968, emissiveIntensity: 1.1, roughness: 0.3 });
    const darkGlass = standard(0x37445d, 0.35);

    addBox(house, [9, 4.6, 6], [0, 2.3, 0], wall);
    const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(6.7, 2.8, 4), roof);
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.position.set(0, 5.6, 0);
    roofMesh.castShadow = true;
    house.add(roofMesh);
    addBox(house, [1.35, 2.55, 0.2], [0, 1.28, 3.08], trim);
    addBox(house, [1.05, 2.25, 0.08], [0, 1.25, 3.2], standard(0x775e59));
    addBox(house, [0.85, 0.55, 0.1], [0, 2.0, 3.27], standard(0xd9b78d));

    for (const x of [-2.85, 2.85]) {
      addBox(house, [1.55, 1.35, 0.14], [x, 2.55, 3.06], darkGlass);
      addBox(house, [1.34, 1.14, 0.05], [x, 2.55, 3.16], glass, false);
      addBox(house, [1.72, 0.12, 0.18], [x, 3.26, 3.08], trim);
      addBox(house, [0.12, 1.55, 0.18], [x, 2.55, 3.08], trim);
    }

    addBox(house, [9.6, 0.22, 6.5], [0, 0.1, 0], standard(0x9e8a7a));
    addBox(house, [5.5, 0.2, 1.4], [0, 0.15, 3.75], standard(0xc9ad99));

    const porchLight = new THREE.PointLight(0xffc98a, 2.5, 9, 2);
    porchLight.position.set(0, 3.3, 4.0);
    house.add(porchLight);

    const houseLabel = new THREE.Group();
    houseLabel.position.set(0, 6.9, -0.2);
    house.add(houseLabel);
  }

  createShed() {
    const shed = new THREE.Group();
    shed.position.set(8, 0, -0.45);
    this.scene.add(shed);
    const shedWall = standard(0x9a8d83);
    const shedRoof = standard(0x514b59);
    addBox(shed, [3.2, 2.65, 3], [0, 1.33, 0], shedWall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.25, 4), shedRoof);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 3.2;
    shed.add(roof);
    addBox(shed, [1.15, 2.1, 0.12], [0, 1.05, 1.56], standard(0x604f4b));
    addBox(shed, [0.2, 0.2, 0.08], [0.4, 1.05, 1.66], standard(0xd8c49e), false);
    const lamp = new THREE.PointLight(0xffbd8c, 0.45, 5, 2);
    lamp.position.set(0, 2.1, 1.8);
    shed.add(lamp);
  }

  createNeighbourhood() {
    const neighbourSpecs = [
      { x: -11, z: -7.7, wall: 0xb6a8a0, roof: 0x46556a },
      { x: 12.6, z: -9.1, wall: 0xc0b3a1, roof: 0x60505d }
    ];
    for (const spec of neighbourSpecs) {
      const home = new THREE.Group();
      home.position.set(spec.x, 0, spec.z);
      this.scene.add(home);
      addBox(home, [4.4, 3.6, 4.8], [0, 1.8, 0], standard(spec.wall));
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 2.0, 4), standard(spec.roof));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 4.4;
      home.add(roof);
      for (const x of [-1.25, 1.25]) {
        const window = addBox(home, [0.85, 0.85, 0.08], [x, 2.0, 2.45], standard(0x6b7185), false);
        window.material.emissive = new THREE.Color(0x171d34);
      }
    }

    const trunk = standard(0x4c3d37);
    const leaves = standard(0x29463e);
    const treePositions = [
      [-7.2, -2.5], [6.2, 5.6], [-3.0, 10.0], [15.5, 2.0], [-15.5, 2.5], [4.7, -14.0], [-7.0, -14.0]
    ];
    for (const [x, z] of treePositions) {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      this.scene.add(tree);
      const trunkMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 7), trunk);
      trunkMesh.position.y = 1.1;
      trunkMesh.castShadow = true;
      tree.add(trunkMesh);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.25, 9, 7), leaves);
      canopy.scale.set(1.0, 1.35, 1.0);
      canopy.position.y = 2.7;
      canopy.castShadow = true;
      tree.add(canopy);
    }
  }

  createFireflies() {
    const geometry = new THREE.SphereGeometry(0.045, 6, 5);
    const material = new THREE.MeshBasicMaterial({ color: 0xffe9a1 });
    for (let i = 0; i < 18; i += 1) {
      const mesh = new THREE.Mesh(geometry, material);
      const base = new THREE.Vector3((Math.random() - 0.5) * 15, 0.45 + Math.random() * 1.4, (Math.random() - 0.5) * 16 + 1);
      mesh.position.copy(base);
      mesh.userData.base = base;
      mesh.userData.phase = Math.random() * Math.PI * 2;
      this.scene.add(mesh);
      this.fireflies.push(mesh);
    }
  }

  update(delta) {
    this.clock += delta;
    for (const fly of this.fireflies) {
      const phase = this.clock * 1.15 + fly.userData.phase;
      fly.position.x = fly.userData.base.x + Math.sin(phase) * 0.28;
      fly.position.y = fly.userData.base.y + Math.sin(phase * 1.7) * 0.2;
      fly.position.z = fly.userData.base.z + Math.cos(phase * 0.8) * 0.22;
      fly.visible = fly.position.z > -13;
    }
  }

  setQuality(quality) {
    const enabled = quality === 'high';
    for (const light of this.shadowLights) light.castShadow = enabled;
  }
}
