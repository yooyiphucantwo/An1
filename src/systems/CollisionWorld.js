export class CollisionWorld {
  constructor({ obstacles = [], homeCenter = { x: 0, z: -5.5 }, maxDistance = 20 } = {}) {
    this.obstacles = obstacles;
    this.homeCenter = homeCenter;
    this.maxDistance = maxDistance;
  }

  isBlocked(x, z, radius) {
    for (const obstacle of this.obstacles) {
      if (x + radius > obstacle.minX && x - radius < obstacle.maxX &&
          z + radius > obstacle.minZ && z - radius < obstacle.maxZ) {
        return true;
      }
    }
    return false;
  }

  resolve(position, deltaX, deltaZ, radius = 0.34) {
    let nextX = position.x + deltaX;
    let nextZ = position.z;
    if (!this.isBlocked(nextX, nextZ, radius)) position.x = nextX;

    nextX = position.x;
    nextZ = position.z + deltaZ;
    if (!this.isBlocked(nextX, nextZ, radius)) position.z = nextZ;

    const fromHomeX = position.x - this.homeCenter.x;
    const fromHomeZ = position.z - this.homeCenter.z;
    const distance = Math.hypot(fromHomeX, fromHomeZ);
    if (distance > this.maxDistance) {
      const scale = this.maxDistance / distance;
      position.x = this.homeCenter.x + fromHomeX * scale;
      position.z = this.homeCenter.z + fromHomeZ * scale;
    }

    return position;
  }
}
