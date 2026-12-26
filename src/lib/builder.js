import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Matrix4, Euler, Quaternion, Vector3 } from 'three';

export const TAU = Math.PI * 2;
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function createRng(seed) {
  let s = (Math.imul(seed | 0, 0x9e3779b1) ^ 0x5bd1e995) >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.around = (x) => (next() * 2 - 1) * x;
  return next;
}

/** Petal outline: widest at `peak`, `base` keeps the foot from closing to a point. */
export function outline(peak = 0.5, power = 0.7, base = 0.1) {
  const tip = (power * (1 - peak)) / peak;
  return (t) => {
    const w = Math.pow(t / peak, power) * Math.pow((1 - t) / (1 - peak), tip);
    return Math.max(t < 1 ? w : 0, base * (1 - t) * (1 - t));
  };
}

const _e = new Euler(0, 0, 0, 'YXZ');
const _q = new Quaternion();
const _p = new Vector3();
const _s = new Vector3();

/** Position, then turn around Y, lean forward (X), roll (Z). */
export function place(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, scale = 1) {
  return new Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.setScalar(scale));
}

/** Growable float buffer. The store is shared between builds, so an opening flower does not allocate each frame. */
class Floats {
  constructor() { this.data = new Float32Array(1 << 16); this.length = 0; }
  room(n) {
    if (this.length + n <= this.data.length) return;
    const next = new Float32Array(this.data.length * 2);
    next.set(this.data);
    this.data = next;
  }
}
const store = { position: new Floats(), color: new Floats(), uv: new Floats(), soft: new Floats() };

// Rows sit closer together near the tip, where the outline curves most.
const tipward = (u) => 0.3 * u + 0.7 * (1 - (1 - u) ** 2.4);

/**
 * Collects every part of a plant into one indexed geometry.
 * Parts grow from the origin along +Y and lean toward +Z.
 */
export class Builder {
  /** `detail` below 1 draws every part with fewer pieces, for a plant that is seen from afar. */
  constructor(detail = 1) {
    this.detail = detail;
    for (const key in store) {
      store[key].length = 0;
      this[key] = store[key];
    }
    this.index = [];
    this.seams = [];
    this.matrix = new Matrix4();
    this.rgb = [0, 0, 0];
  }

  /** `count` pieces at full detail, never fewer than `least` (or than asked for). */
  pieces(count, least) {
    return Math.max(Math.min(count, least), Math.round(count * this.detail));
  }

  within(matrix, draw) {
    const outer = this.matrix;
    this.matrix = outer.clone().multiply(matrix);
    draw();
    this.matrix = outer;
  }

  vertex(x, y, z, u, v, soft) {
    const e = this.matrix.elements;
    const { position, color, uv, soft: soften } = this;
    position.room(3); color.room(3); uv.room(2); soften.room(1);
    let i = position.length;
    position.data[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
    position.data[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    position.data[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    color.data[i] = this.rgb[0];
    color.data[i + 1] = this.rgb[1];
    color.data[i + 2] = this.rgb[2];
    position.length = color.length = i + 3;
    i = uv.length;
    uv.data[i] = u;
    uv.data[i + 1] = v;
    uv.length = i + 2;
    soften.data[soften.length++] = soft;
  }

  /** `closed` grids meet themselves: first and last column share their normals. */
  grid(rows, cols, closed = false) {
    const start = this.position.length / 3 - (rows + 1) * (cols + 1);
    if (closed) for (let i = 0; i <= rows; i++) this.seams.push(start + i * (cols + 1), start + i * (cols + 1) + cols);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = start + i * (cols + 1) + j;
        const c = a + cols + 1;
        this.index.push(a, a + 1, c, c, a + 1, c + 1);
      }
    }
  }

  /** A thin petal or leaf. `angle(t)` is the lean from vertical along its length. */
  sheet({ length, width, shape, angle, color, cup = 0, ruffle = 0, waves = 5, phase = 0, notch = 0, twist = 0, soft = 1, rows = 14, cols = 8 }) {
    rows = this.pieces(rows, 4);
    cols = this.pieces(cols, 2);
    let y = 0;
    let z = 0;
    let before = 0;
    for (let i = 0; i <= rows; i++) {
      const t = tipward(i / rows);
      const mid = angle((t + before) / 2);
      y += Math.cos(mid) * length * (t - before);
      z += Math.sin(mid) * length * (t - before);
      before = t;
      const a = angle(t);
      const half = Math.max(shape(t) * width * 0.5, 0.0004);
      const turn = twist * t;
      const wave = ruffle * t * Math.min(1, half / (width * 0.3));
      for (let j = 0; j <= cols; j++) {
        const s = (j / cols) * 2 - 1;
        const edge = s * s;
        const lift = cup * half * edge + wave * edge * Math.sin(t * waves * TAU * 0.5 + phase + s * 2.2);
        const x0 = s * half * (1 - 0.22 * Math.abs(cup) * edge);
        const x = x0 * Math.cos(turn) - lift * Math.sin(turn);
        const n = x0 * Math.sin(turn) + lift * Math.cos(turn);
        const back = notch * t * t * t * (1 - Math.min(1, Math.abs(s) * 2.2));
        color(t, s, this.rgb);
        this.vertex(x, y + Math.sin(a) * n - Math.cos(a) * back, z - Math.cos(a) * n - Math.sin(a) * back, s * 0.5 + 0.5, t, soft);
      }
    }
    this.grid(rows, cols);
  }

  /** A solid part: fleshy leaf, claw, stamen, whisker. `flat` squashes it, `keel` sharpens the underside. */
  pod({ length, radius, shape = () => 1, angle = () => 0, color, flat = 1, keel = 0, soft = 0, rows = 10, sides = 8 }) {
    rows = this.pieces(rows, rows > 2 ? 3 : 1);
    sides = this.pieces(sides, 3);
    let y = 0;
    let z = 0;
    let before = 0;
    for (let i = 0; i <= rows; i++) {
      const t = tipward(i / rows);
      const mid = angle((t + before) / 2);
      y += Math.cos(mid) * length * (t - before);
      z += Math.sin(mid) * length * (t - before);
      before = t;
      const a = angle(t);
      const r = Math.max(radius * shape(t), 0.0003);
      for (let j = 0; j <= sides; j++) {
        const th = (j / sides) * TAU;
        const sn = Math.sin(th);
        const x = Math.cos(th) * r;
        const n = sn * r * flat * (sn < 0 ? 1 + keel : 1);
        color(t, sn, this.rgb);
        this.vertex(x, y + Math.sin(a) * n, z - Math.cos(a) * n, j / sides, t, soft);
      }
    }
    this.grid(rows, sides, true);
  }

  /** A stem or root through points. `radius` is a number or a function of t. */
  tube(points, radius, color, { rows = 24, sides = 8 } = {}) {
    rows = this.pieces(rows, 6);
    sides = this.pieces(sides, 3);
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
    const { normals, binormals } = curve.computeFrenetFrames(rows, false);
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const c = curve.getPointAt(t);
      const r = typeof radius === 'function' ? radius(t) : radius;
      for (let j = 0; j <= sides; j++) {
        const th = (j / sides) * TAU;
        const nx = Math.cos(th) * r;
        const bx = Math.sin(th) * r;
        color(t, Math.sin(th), this.rgb);
        this.vertex(
          c.x + normals[i].x * nx + binormals[i].x * bx,
          c.y + normals[i].y * nx + binormals[i].y * bx,
          c.z + normals[i].z * nx + binormals[i].z * bx,
          j / sides, t, 0,
        );
      }
    }
    this.grid(rows, sides, true);
    return curve;
  }

  /**
   * A turned body. `profile` is [[radius, y], ...]; `ridge(theta, t)` scales the radius, `bump` the height.
   * `folds` is how often the ridge repeats, so that every fold keeps the same number of sides.
   */
  lathe(profile, color, { sides = 48, ridge = () => 1, bump = () => 1, folds = 1 } = {}) {
    const last = profile.length - 1;
    const rows = this.pieces(last, 6);
    sides = folds * this.pieces(sides / folds, folds > 1 ? 2 : 10);
    for (let n = 0; n <= rows; n++) {
      const i = Math.round((n / rows) * last);
      const t = i / last;
      for (let j = 0; j <= sides; j++) {
        const th = (j / sides) * TAU;
        const k = ridge(th, t);
        color(t, k, this.rgb, th);
        this.vertex(Math.sin(th) * profile[i][0] * k, profile[i][1] * bump(th, t), Math.cos(th) * profile[i][0] * k, j / sides, t, 0);
      }
    }
    this.grid(rows, sides, true);
  }

  /** Same result as computeVertexNormals, on plain arrays, which is several times faster. */
  normals(geometry) {
    const p = geometry.getAttribute('position').array;
    const index = geometry.index.array;
    let normal = geometry.getAttribute('normal');
    if (normal?.array.length === p.length) normal.array.fill(0);
    else geometry.setAttribute('normal', normal = new BufferAttribute(new Float32Array(p.length), 3));
    normal.needsUpdate = true;
    const n = normal.array;
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i] * 3;
      const b = index[i + 1] * 3;
      const c = index[i + 2] * 3;
      const ux = p[c] - p[b], uy = p[c + 1] - p[b + 1], uz = p[c + 2] - p[b + 2];
      const vx = p[a] - p[b], vy = p[a + 1] - p[b + 1], vz = p[a + 2] - p[b + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      n[a] += x; n[a + 1] += y; n[a + 2] += z;
      n[b] += x; n[b + 1] += y; n[b + 2] += z;
      n[c] += x; n[c + 1] += y; n[c + 2] += z;
    }
    for (let i = 0; i < n.length; i += 3) {
      const l = Math.sqrt(n[i] * n[i] + n[i + 1] * n[i + 1] + n[i + 2] * n[i + 2]) || 1;
      n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
    }
    return n;
  }

  /** Writes into `geometry`, reusing its buffers when the size has not changed. */
  write(geometry = new BufferGeometry(), swayWeight = (y) => y * y) {
    const count = this.position.length / 3;
    const part = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      part[i * 2] = this.soft.data[i];
      part[i * 2 + 1] = swayWeight(this.position.data[i * 3 + 1]);
    }
    const put = (name, source, size) => {
      const data = source.data ? source.data.subarray(0, source.length) : source;
      const old = geometry.getAttribute(name);
      if (old && old.array.length === data.length) {
        old.array.set(data);
        old.needsUpdate = true;
      } else {
        geometry.setAttribute(name, new BufferAttribute(new Float32Array(data), size));
      }
    };
    put('position', this.position, 3);
    put('color', this.color, 3);
    put('uv', this.uv, 2);
    put('part', part, 2);
    if (geometry.index?.count !== this.index.length) {
      geometry.setIndex(new BufferAttribute(new Uint32Array(this.index), 1));
    }
    const n = this.normals(geometry);
    for (let i = 0; i < this.seams.length; i += 2) {
      const a = this.seams[i] * 3;
      const c = this.seams[i + 1] * 3;
      const x = n[a] + n[c];
      const y = n[a + 1] + n[c + 1];
      const z = n[a + 2] + n[c + 2];
      const l = Math.hypot(x, y, z) || 1;
      n[a] = n[c] = x / l;
      n[a + 1] = n[c + 1] = y / l;
      n[a + 2] = n[c + 2] = z / l;
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return geometry;
  }
}
