// The jelly as three damped springs: sideways, up and down, and squash.
// No rendering in here, so it runs in Node too (see test/jelly.test.js).

export const K = 95;        // stiffness at firmness 1
export const DAMPING = 3.4; // at wobble 1
export const REACH = 70;    // hard limit on displacement, in image pixels
export const SQUASH = 0.22; // hard limit on squash
export const SUBSTEP = 0.002;

const clamp = (v, m) => Math.min(m, Math.max(-m, v));

// Natural frequency in Hz. Firmness 1 gives 1.55.
export function frequency({ firmness = 1 } = {}) {
  return Math.sqrt(K * firmness) / (Math.PI * 2);
}

export class Jelly {
  constructor({ firmness = 1, wobble = 1 } = {}) {
    Object.assign(this, { firmness, wobble });
    this.x = this.y = this.q = 0;    // offset and squash
    this.vx = this.vy = this.vq = 0;
    this.grab = null;                // { x, y }: where a finger is pulling to
  }

  // Advance by dt seconds, split into substeps so a slow frame stays stable.
  update(dt) {
    if (!(dt > 0)) return;
    const n = Math.max(1, Math.ceil(dt / SUBSTEP));
    for (let i = 0; i < n; i++) this.step(dt / n);
  }

  step(dt) {
    const k = K * this.firmness, c = DAMPING / this.wobble;
    let ax = -k * this.x - c * this.vx, ay = -k * this.y - c * this.vy;
    if (this.grab) {
      ax += (this.grab.x - this.x) * 400 - this.vx * 20;
      ay += (this.grab.y - this.y) * 400 - this.vy * 20;
    }
    // Squash is stiffer than the offset, and moving down flattens the jelly.
    const aq = -k * 2.4 * this.q - c * 1.3 * this.vq + this.vy * 0.03;
    // Semi-implicit Euler: velocity first, then position.
    this.vx += ax * dt; this.vy += ay * dt; this.vq += aq * dt;
    this.x += this.vx * dt; this.y += this.vy * dt; this.q += this.vq * dt;
    const d = Math.hypot(this.x, this.y);
    if (d > REACH) { this.x *= REACH / d; this.y *= REACH / d; }
    this.q = clamp(this.q, SQUASH);
  }

  // (dx, dy) points from the touch to the centre, so a poke pushes away from it.
  poke(dx, dy, power = 420) {
    const d = Math.hypot(dx, dy) || 1;
    this.vx += (dx / d) * power;
    this.vy += (dy / d) * power;
    this.vq += 2.2;
  }

  hop(power = 520) { this.vy -= power; this.vq -= 2; }

  shake(ax, ay) { this.vx += ax; this.vy += ay; }
}
