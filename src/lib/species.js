import { CatmullRomCurve3, Color, Vector3 } from 'three';
import { GOLDEN, TAU, clamp01, lerp, outline, place, smooth } from './builder.js';

const cache = new Map();
const rgb = (hex) => {
  if (!cache.has(hex)) cache.set(hex, new Color(hex).toArray());
  return cache.get(hex);
};
const put = (out, a) => { out[0] = a[0]; out[1] = a[1]; out[2] = a[2]; };
const blend = (out, b, k) => { for (let i = 0; i < 3; i++) out[i] += (b[i] - out[i]) * k; };
const shade = (out, k) => { for (let i = 0; i < 3; i++) out[i] *= k; };

/** Solid colour, or a gradient along the part. */
const flat = (hex) => { const a = rgb(hex); return (t, s, out) => put(out, a); };
const fade = (from, to, start = 0, end = 1) => {
  const a = rgb(from);
  const b = rgb(to);
  return (t, s, out) => { put(out, a); blend(out, b, smooth(start, end, t)); };
};

const line = (a, b) => (t) => lerp(a, b, t);
const bend = (a, b, c) => (t) => (t < 0.5 ? lerp(a, b, t * 2) : lerp(b, c, t * 2 - 1));

const leafy = (dark, light, rib) => {
  const a = rgb(dark);
  const b = rgb(light);
  const r = rgb(rib);
  return (t, s, out) => {
    put(out, a);
    blend(out, b, 0.5 * t + 0.3 * Math.abs(s));
    blend(out, r, 0.6 * smooth(0.16, 0, Math.abs(s)));
  };
};

/** A low mound of soil with pebbles, so a stem has somewhere to stand. */
function mound(b, rng, radius = 0.34, height = radius * 0.27) {
  const soil = rgb('#3a2a20');
  const wobble = rng() * TAU;
  const profile = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 0.5;
    profile.push([radius * 0.82 * Math.max(0.001, Math.sin(a)), height * Math.cos(a)]);
  }
  const grain = (th, t) => {
    const a = Math.sin(Math.round(th * 100) * 12.9898 + Math.round(t * 100) * 78.233) * 43758.5453;
    return a - Math.floor(a);
  };
  // The last column repeats the first, so the noise has to wrap too.
  const wrap = (th) => (th > TAU - 0.001 ? 0 : th);
  b.lathe(profile, (t, k, out, th) => { put(out, soil); shade(out, 0.45 + 1.1 * grain(wrap(th) + 1, t)); }, {
    sides: 110,
    ridge: (th, t) => 1 + 0.05 * Math.sin(th * 3 + wobble) + 0.03 * Math.sin(th * 7) + 0.05 * (grain(wrap(th), t) - 0.5),
    bump: (th, t) => 1 + 0.3 * t * (grain(wrap(th) + 2, t) - 0.5),
  });
  for (let i = 0; i < 16; i++) {
    const th = rng() * TAU;
    const r = radius * rng.range(0.5, 0.95);
    const size = rng.range(0.012, 0.034);
    const tone = flat(rng() > 0.5 ? '#6f6257' : '#8d8175');
    b.within(place(Math.sin(th) * r, 0, Math.cos(th) * r, rng() * TAU), () => b.pod({
      length: size * 1.5, radius: size, shape: (t) => Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)), color: tone, rows: 5, sides: 7,
    }));
  }
}

function bowl(b, hex, radius, height) {
  const glaze = rgb(hex);
  const soil = rgb('#4b3a2d');
  const r = radius;
  const h = height;
  const profile = [[0.001, 0], [r * 0.62, 0], [r * 0.7, h * 0.04], [r * 0.88, h * 0.4], [r * 0.99, h * 0.8], [r * 1.02, h], [r * 0.97, h * 1.01], [r * 0.94, h * 0.86], [r * 0.5, h * 0.9], [0.001, h * 0.94]];
  b.lathe(profile, (t, k, out) => put(out, t > 0.74 ? soil : glaze), { sides: 72 });
}

const filament = (b, { length, radius, angle, stalk, tip, tipSize = 2.4 }) => {
  const a = rgb(stalk);
  const c = rgb(tip);
  b.pod({
    length, radius, angle, rows: 9, sides: 5,
    shape: (t) => (t > 0.8 ? tipSize * Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.1) ** 2)) : 1),
    color: (t, s, out) => put(out, t > 0.78 ? c : a),
  });
};

/* Tulipa greigii */
function tulip(b, { rng, bloom }) {
  mound(b, rng, 0.3);
  const lean = rng.around(0.07);
  const h = rng.range(0.92, 1.04);
  b.tube([[0, 0, 0], [lean * 0.3, h * 0.4, 0.02], [lean, h, 0]], (t) => lerp(0.026, 0.019, t), fade('#6f8a52', '#a98d5c', 0.5, 1));

  const base = rgb('#5f8468');
  const pale = rgb('#93ad8b');
  const stripe = rgb('#5b2140');
  for (let i = 0; i < 4; i++) {
    const seed = rng() * 50;
    const reach = [1.2, 1.05, 0.75, 0.55][i];
    b.within(place(0, 0.05 + i * 0.035, 0, i * 2.3 + rng.around(0.3)), () => b.sheet({
      length: rng.range(0.56, 0.7), width: 0.23 - i * 0.03, shape: outline(0.38, 0.55, 0.5),
      angle: bend(0.25, reach * 0.7, reach + 0.45), cup: 0.55, ruffle: 0.014, waves: 4, phase: seed, soft: 0.25, rows: 64, cols: 22,
      color: (t, s, out) => {
        put(out, base);
        blend(out, pale, 0.5 * Math.abs(s));
        const lane = Math.abs(Math.sin(s * 15 + seed));
        const dash = Math.sin(t * 34 + Math.floor((s * 15 + seed) / Math.PI) * 2.4 + seed) * 0.5 + 0.5;
        blend(out, stripe, 0.85 * smooth(0.55, 0.9, lane) * smooth(0.35, 0.65, dash) * smooth(1, 0.8, t));
      },
    }));
  }

  const red = rgb('#d4160c');
  const orange = rgb('#ff5a1c');
  const yellow = rgb('#ffc531');
  const black = rgb('#1c0a0c');
  const petal = (t, s, out) => {
    put(out, red);
    blend(out, orange, 0.55 * smooth(0.45, 1, Math.abs(s)) + 0.2 * t);
    blend(out, yellow, smooth(0.36, 0.25, t + 0.1 * s * s));
    blend(out, black, smooth(0.26, 0.19, t + 0.12 * s * s));
  };
  b.within(place(lean, h - 0.01, 0, rng() * TAU, 0.1), () => {
    for (let i = 0; i < 6; i++) {
      const outer = i % 2 === 0;
      const own = clamp01(bloom * 1.1 - (outer ? 0 : 0.1));
      b.within(place(0, 0, 0, (i / 6) * TAU + rng.around(0.05)), () => b.sheet({
        length: outer ? 0.52 : 0.48, width: outer ? 0.36 : 0.33, shape: outline(0.55, 0.62, 0.32),
        angle: (t) => lerp(1.15 - 2.0 * smooth(0, 0.45, t) + 0.68 * t, lerp(1.45, 0.42, smooth(0, 0.4, t)) + (outer ? 1.0 : 0.55) * smooth(0.45, 1, t), own),
        cup: lerp(0.75, 0.42, own), ruffle: 0.005, phase: rng() * 6, color: petal, rows: 26, cols: 16,
      }));
    }
    for (let i = 0; i < 6; i++) {
      b.within(place(0, 0.02, 0, (i / 6) * TAU + 0.3), () => filament(b, { length: 0.17, radius: 0.007, angle: line(0.55, 0.12), stalk: '#1c0a0c', tip: '#3b1a2e', tipSize: 2.2 }));
    }
    b.pod({ length: 0.19, radius: 0.022, shape: (t) => (t > 0.86 ? 1.5 : 1 - 0.25 * t), color: fade('#9aa956', '#e6d58a', 0.7, 0.9) });
  });
}

/* Camellia 'Middlemist's Red' */
function camellia(b, { rng, bloom }) {
  mound(b, rng, 0.3);
  const bark = fade('#6b5444', '#7d8a4e', 0.6, 1);
  const main = b.tube([[0, 0, 0], [0.05, 0.35, -0.03], [-0.04, 0.7, 0], [0.02, 1.02, 0.06]], (t) => lerp(0.026, 0.014, t), bark, { rows: 30 });
  const side = b.tube([[-0.015, 0.55, -0.01], [-0.18, 0.72, 0.02], [-0.33, 0.8, 0.1]], (t) => lerp(0.014, 0.008, t), bark);
  const leaf = leafy('#123d22', '#2f6b35', '#8fae62');

  const foliage = (curve, count, from) => {
    for (let i = 0; i < count; i++) {
      const p = curve.getPointAt(lerp(from, 0.66, i / (count - 1)));
      b.within(place(p.x, p.y, p.z, i * GOLDEN + rng.around(0.4), rng.range(0.35, 0.65)), () => b.sheet({
        length: rng.range(0.27, 0.37), width: 0.16, shape: outline(0.45, 0.7, 0.06), angle: bend(0.2, 0.65, 1.15),
        cup: 0.45, ruffle: 0.006, waves: 9, soft: 0.2, color: leaf, rows: 18, cols: 10,
      }));
    }
  };
  foliage(main, 10, 0.35);
  foliage(side, 5, 0.3);

  const deep = rgb('#d02a5c');
  const pink = rgb('#f06d92');
  const light = rgb('#ffb9c9');
  const head = (count, size, open) => {
    for (let i = 0; i < count; i++) {
      const k = i / (count - 1);
      const own = clamp01(open * 1.7 - k * 0.7);
      const jitter = rng.around(0.05);
      b.within(place(0, 0.05 * k * size, 0, i * GOLDEN + jitter), () => b.sheet({
        length: size * lerp(0.36, 0.1, k ** 0.85), width: size * lerp(0.31, 0.085, k), shape: outline(0.66, 0.6, 0.4),
        angle: (t) => lerp(lerp(1.0, -0.42, smooth(0, 0.55, t)), lerp(1.52, 0.1, k ** 1.15) + jitter + 0.22 * (1 - k) * t * t - 0.35 * k * t, own),
        cup: lerp(0.8, 0.28 + 0.4 * k, own), ruffle: 0.004, phase: i, notch: 0.028 * size * (1 - k),
        color: (t, s, out) => {
          put(out, deep);
          blend(out, pink, smooth(0.1, 0.75, t));
          blend(out, light, 0.65 * smooth(0.72, 1, t + 0.12 * s * s) * (1 - 0.5 * k));
        },
        rows: 12, cols: 10,
      }));
    }
    for (let i = 0; i < 6; i++) {
      b.within(place(0, -0.012, 0, i * GOLDEN), () => b.sheet({ length: 0.1 * size, width: 0.1 * size, shape: outline(0.5, 0.5, 0.4), angle: line(1.6, 0.9), cup: 0.6, soft: 0, color: flat('#7f9a55'), rows: 6, cols: 6 }));
    }
  };
  b.within(place(0.02, 1.02, 0.06, 0.12, 0.95), () => head(64, 1.05, bloom));
  b.within(place(-0.33, 0.8, 0.1, -0.7, 0.75), () => head(40, 0.52, bloom * 0.45));
}

/* Meconopsis baileyi */
function poppy(b, { rng, bloom }) {
  mound(b, rng, 0.3);
  const green = fade('#5d7f45', '#7c9a5c');
  const hair = flat('#c9b98a');
  const hairs = (curve, count, r) => {
    for (let i = 0; i < count; i++) {
      const p = curve.getPointAt(lerp(0.08, 0.98, rng()));
      const th = rng() * TAU;
      b.within(place(p.x + Math.sin(th) * r, p.y, p.z + Math.cos(th) * r, th, 1.35), () => b.pod({ length: rng.range(0.018, 0.034), radius: 0.0012, shape: (t) => 1 - t, color: hair, rows: 1, sides: 3 }));
    }
  };
  const top = [0.05 + rng.around(0.03), 1.2, 0.03];
  const main = b.tube([[0, 0, 0], [-0.03, 0.5, 0], [0.01, 0.95, 0], top], (t) => lerp(0.02, 0.011, t), green, { rows: 30 });
  const bud = b.tube([[-0.018, 0.7, 0], [-0.12, 0.86, 0.02], [-0.23, 0.98, 0.05], [-0.29, 0.95, 0.09]], 0.008, green);
  hairs(main, 220, 0.013);
  hairs(bud, 70, 0.007);

  const leaf = leafy('#4c7340', '#86a765', '#b9c88c');
  for (let i = 0; i < 9; i++) {
    const low = i < 6;
    const y = low ? 0.05 : 0.3 + (i - 6) * 0.17;
    b.within(place(0, y, 0, i * GOLDEN + rng.around(0.2)), () => b.sheet({
      length: low ? rng.range(0.42, 0.54) : 0.3 - (i - 6) * 0.05, width: low ? 0.15 : 0.1, shape: outline(0.55, 0.75, 0.16),
      angle: low ? bend(0.45, 0.95, 1.6) : bend(0.5, 0.9, 1.35), cup: 0.35, ruffle: 0.012, waves: 11, phase: rng() * 6, soft: 0.35, color: leaf, rows: 26, cols: 10,
    }));
  }

  const sky = rgb('#3f9be8');
  const violet = rgb('#5470d8');
  const ice = rgb('#a9dcf7');
  const head = (open, size) => {
    for (let i = 0; i < 6; i++) {
      const outer = i % 2 === 0;
      const phase = rng() * 6;
      b.within(place(0, outer ? 0 : 0.008, 0, (i / 6) * TAU + rng.around(0.12)), () => b.sheet({
        length: size * (outer ? 0.35 : 0.32), width: size * 0.4, shape: outline(0.68, 0.72, 0.16),
        angle: (t) => lerp(lerp(1.1, -0.55, smooth(0, 0.6, t)), lerp(1.3, 1.02, t) + 0.35 * t * t + (outer ? 0.08 : -0.08), open),
        cup: lerp(0.85, 0.3, open), ruffle: 0.026 * size * (0.4 + 0.6 * open), waves: 5, phase,
        color: (t, s, out) => {
          put(out, ice);
          blend(out, sky, smooth(0.02, 0.4, t));
          blend(out, violet, 0.45 * smooth(0.5, 1, t) * (0.6 + 0.4 * Math.sin(s * 3 + phase)));
        },
        rows: 24, cols: 18,
      }));
    }
    for (let i = 0; i < 90; i++) {
      const k = Math.sqrt((i + 0.5) / 90);
      b.within(place(0, 0.01, 0, i * GOLDEN), () => filament(b, {
        length: size * rng.range(0.085, 0.12) * lerp(0.6, 1, open), radius: 0.0016, angle: line(k * 1.15 * lerp(0.4, 1, open), k * 0.7 * open), stalk: '#dfeef2', tip: '#f6a91d', tipSize: 3.4,
      }));
    }
    b.pod({ length: size * 0.12, radius: size * 0.02, shape: (t) => (t < 0.65 ? Math.sin((t / 0.65) * Math.PI * 0.8 + 0.4) : 0.4 + 0.5 * smooth(0.8, 1, t)), color: fade('#8dab4c', '#e8e2a0', 0.6, 0.9) });
  };
  b.within(place(...top, 0.15, 1.02), () => head(bloom, 1.12));
  b.within(place(-0.29, 0.95, 0.09, -0.6, 2.2), () => {
    head(bloom * 0.12, 0.42);
    for (let i = 0; i < 2; i++) {
      b.within(place(0, -0.006, 0, i * Math.PI), () => b.sheet({ length: 0.13, width: 0.12, shape: outline(0.45, 0.55, 0.4), angle: line(1.0, -0.25), cup: 1, soft: 0.2, color: flat('#7d9a58'), rows: 10, cols: 8 }));
    }
  });
}

/* Strongylodon macrobotrys */
function jade(b, { rng, bloom }) {
  const bark = fade('#5a4636', '#77684a');
  b.tube([[-0.75, 1.72, -0.05], [-0.3, 1.8, 0], [0.1, 1.76, 0.02], [0.45, 1.83, -0.02], [0.8, 1.77, 0]], (t) => 0.026 - 0.008 * t, bark, { rows: 40 });
  b.tube([[-0.7, 1.77, 0.03], [-0.35, 1.77, 0.05], [0, 1.82, -0.02], [0.36, 1.77, 0.03], [0.62, 1.84, 0.04]], 0.009, bark, { rows: 40 });

  const leaf = leafy('#1f5a35', '#4b8a4b', '#a3c27c');
  for (let i = 0; i < 11; i++) {
    const x = lerp(-0.68, 0.74, i / 10) + rng.around(0.03);
    b.within(place(x, 1.79, 0, rng() * TAU, rng.range(0.7, 1.5)), () => b.sheet({
      length: rng.range(0.24, 0.34), width: 0.16, shape: outline(0.42, 0.65, 0.08), angle: bend(0.1, 0.55, 1.1), cup: 0.3, ruffle: 0.008, soft: 0.45, color: leaf, rows: 16, cols: 8,
    }));
  }

  const drop = rng.range(1.32, 1.42);
  const sway = rng.around(0.05);
  const stem = b.tube([[0.03, 1.78, 0], [0.03 + sway, 1.2, 0.01], [0.02, 1.78 - drop, 0]], (t) => lerp(0.013, 0.004, t), fade('#6a4a6a', '#8f6f9a'), { rows: 30 });

  const teal = rgb('#0fa79a');
  const mint = rgb('#7fe6cf');
  const blue = rgb('#2f7fc0');
  const claw = (t, s, out) => { put(out, teal); blend(out, mint, smooth(0.2, 0.9, t)); blend(out, blue, 0.35 * smooth(0.25, 0, t)); };
  const calyx = fade('#7a5a92', '#4aa79c');
  const whorls = 21;
  for (let w = 0; w < whorls; w++) {
    const k = w / (whorls - 1);
    const p = stem.getPointAt(lerp(0.16, 0.985, k));
    const own = smooth(0, 1, clamp01(bloom * 1.9 - k * 1.1));
    const size = lerp(1, 0.4, k ** 1.7) * lerp(0.42, 1, own);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const jitter = rng.around(0.16);
      b.within(place(p.x, p.y + rng.around(0.012), p.z, (i / n) * TAU + w * 0.62 + jitter, 1.25 + rng.around(0.12), 0, size), () => {
        b.pod({ length: 0.075, radius: 0.0045, color: calyx, rows: 3, sides: 5 });
        b.within(place(0, 0.073, 0), () => {
          b.pod({ length: 0.035, radius: 0.016, shape: (t) => Math.sin(0.5 + t * 1.4), color: calyx, rows: 4, sides: 8 });
          b.within(place(0, 0.02, 0, 0, lerp(0.2, 0.75, own)), () => b.pod({
            length: 0.165, radius: 0.027, shape: (t) => Math.pow(1 - t, 0.65) * (0.6 + 0.9 * Math.sin(t * 2.4)), flat: 0.72,
            angle: (t) => lerp(0.1, -2.1, t * t) * lerp(0.35, 1, own), color: claw, soft: 0.6, rows: 13, sides: 9,
          }));
          b.within(place(0, 0.02, 0, 0, lerp(0.05, -0.35, own)), () => b.sheet({
            length: 0.1, width: 0.07, shape: outline(0.5, 0.6, 0.3), angle: bend(0, -0.5 * own, -1.7 * own), cup: -0.7, color: claw, rows: 9, cols: 6,
          }));
        });
      });
    }
  }
}

/* Dendrophylax lindenii */
function orchid(b, { rng, bloom }) {
  const bark = rgb('#6a5a4c');
  const dark = rgb('#352b25');
  const moss = rgb('#6d8447');
  const knots = rng() * 9;
  const rows = 46;
  const trunk = Array.from({ length: rows + 1 }, (_, i) => [0.15 + 0.012 * Math.sin(i * 0.4 + knots), (i / rows) * 1.55]);
  trunk.unshift([0.001, 0]);
  trunk.push([0.001, 1.56]);
  const groove = (th, t) => 1 + 0.045 * Math.sin(th * 13 + Math.sin(t * 17 + knots) * 1.6) + 0.03 * Math.sin(th * 5 + t * 23) + 0.02 * Math.sin(th * 29 + t * 40);
  b.within(place(-0.3, 0, -0.14, 0, 0, 0.05), () => {
    b.lathe(trunk, (t, k, out, th) => {
      put(out, dark);
      blend(out, bark, smooth(0.93, 1.06, k));
      blend(out, moss, 0.75 * smooth(0.2, 0.9, Math.sin(th * 2 + knots) * Math.sin(t * 9 + th * 3)));
    }, { sides: 96, ridge: groove });
    const root = (t, s, out) => { put(out, rgb('#8fa287')); blend(out, rgb('#dfe5d2'), 0.45 + 0.4 * Math.sin(t * 60)); blend(out, rgb('#7fb04e'), smooth(0.9, 1, t)); };
    for (let i = 0; i < 13; i++) {
      const start = 0.45 + rng.around(0.35);
      const run = rng.range(0.35, 0.75) * (i % 3 ? -1 : 1);
      const curl = rng.around(1.4);
      const pts = [];
      for (let j = 0; j <= 8; j++) {
        const t = j / 8;
        const th = start + curl * t + 0.22 * Math.sin(t * 7 + i);
        const loose = 0.163 + (i % 4 === 0 ? 0.1 * t * t : 0.004);
        pts.push([Math.sin(th) * loose, 0.84 - Math.sign(run) * 0.05 + run * t + 0.02 * Math.sin(t * 9 + i), Math.cos(th) * loose]);
      }
      b.tube(pts, (t) => 0.0125 * (1 - 0.45 * t) * Math.sqrt(Math.max(0.001, 1 - Math.max(0, (t - 0.94) / 0.06) ** 2)), root, { rows: 34, sides: 7 });
    }
  });

  const tip = [0.24, 1.1, 0.2];
  b.tube([[-0.2, 0.8, 0.0], [-0.04, 0.95, 0.14], [0.12, 1.13, 0.2], tip], (t) => lerp(0.0075, 0.005, t), fade('#7a8a4c', '#a7bb78'), { rows: 30 });

  const white = rgb('#fbfdf4');
  const lime = rgb('#cfe0a0');
  const ghost = (t, s, out) => { put(out, white); blend(out, lime, 0.75 * smooth(0.35, 0, t) + 0.15 * smooth(0.2, 0, Math.abs(s))); };
  const open = smooth(0, 1, bloom);
  // The flower faces the viewer: its local +Y points out of the page.
  b.within(place(...tip, 0.12, 1.45), () => {
    const spread = [[Math.PI, 0.27, 0.05], [Math.PI - 0.95, 0.25, 0.055], [Math.PI + 0.95, 0.25, 0.055], [Math.PI - 1.95, 0.27, 0.05], [Math.PI + 1.95, 0.27, 0.05]];
    for (const [turn, length, width] of spread) {
      b.within(place(0, 0, 0, turn + rng.around(0.06)), () => b.sheet({
        length, width, shape: outline(0.4, 0.6, 0.3), angle: (t) => lerp(0.12 - 0.3 * t, 1.35 + 0.5 * t * t, open), cup: 0.4, ruffle: 0.004, color: ghost, rows: 18, cols: 8,
      }));
    }
    b.sheet({ length: 0.21, width: 0.2, shape: (t) => (0.3 + 0.7 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62)) * (1 - 0.42 * smooth(0.6, 1, t)), notch: 0.05, angle: (t) => lerp(0.1, 1.2 + 0.55 * t, open), cup: lerp(1.1, 0.35, open), ruffle: 0.012, color: ghost, rows: 18, cols: 14 });
    // Two long tails of the lip.
    const y = Math.cos(lerp(0.1, 1.45, open)) * 0.2;
    const z = Math.sin(lerp(0.1, 1.45, open)) * 0.2;
    for (const side of [-1, 1]) {
      b.within(place(side * 0.045, y, z, side * lerp(0.05, 0.42, open)), () => b.sheet({
        length: 0.62 * lerp(0.55, 1, open), width: 0.062, shape: (t) => Math.pow(1 - t, 0.7) * (1 - 0.3 * t) + 0.06,
        angle: (t) => lerp(0.3, 1.62, open) + 0.55 * Math.sin(t * 5.2 + side * 0.5) * t, twist: side * 4.2, cup: 0.5, color: ghost, rows: 44, cols: 6,
      }));
    }
    b.pod({ length: 0.045, radius: 0.017, shape: (t) => Math.sqrt(Math.max(0.02, 1 - t * t)), color: fade('#e9f0c4', '#ffffff'), rows: 7 });
    b.within(place(0, -0.004, 0.02, 0, 2.5), () => b.pod({ length: 0.42, radius: 0.0055, shape: (t) => 1 - 0.55 * t, angle: (t) => -0.95 * t, color: fade('#e6efc6', '#b9cf86'), rows: 22, sides: 6 }));
  });
}

/* Tacca chantrieri */
function bat(b, { rng, bloom }) {
  mound(b, rng, 0.32);
  const leaf = leafy('#1f4a2c', '#4a7d40', '#94ad68');
  for (let i = 0; i < 6; i++) {
    const turn = Math.PI + (i - 2.5) * 0.92 + rng.around(0.12);
    const stalk = rng.range(0.2, 0.34);
    b.within(place(0, 0.04, 0, turn, 0.36 + rng.around(0.08)), () => {
      b.pod({ length: stalk, radius: 0.012, color: flat('#4d6b3a'), rows: 4 });
      b.within(place(0, stalk, 0), () => b.sheet({ length: rng.range(0.5, 0.62), width: 0.24, shape: outline(0.42, 0.7, 0.1), angle: bend(0.05, 0.7, 1.6), cup: 0.32, ruffle: 0.013, waves: 8, soft: 0.35, color: leaf, rows: 26, cols: 12 }));
    });
  }
  const top = [0.02, 1.08, 0.07];
  b.tube([[0, 0, 0], [0.02, 0.55, 0.0], top], (t) => lerp(0.019, 0.014, t), fade('#4a5a34', '#3a2230', 0.4, 1));

  const night = rgb('#21101f');
  const wine = rgb('#6a2a55');
  const vein = rgb('#0f060f');
  const wing = (t, s, out) => {
    put(out, night);
    blend(out, wine, 0.55 * smooth(0.25, 1, Math.abs(s)) + 0.25 * t);
    blend(out, vein, 0.7 * smooth(0.55, 0.95, Math.abs(Math.cos(s * 14 + t * 2))));
  };
  const open = smooth(0, 1, bloom);
  b.within(place(...top), () => {
    for (const side of [-1, 1]) {
      // Broad pair that stands up like wings.
      b.within(place(side * 0.01, 0, -0.02, side * lerp(2.9, 2.2, open)), () => b.sheet({
        length: 0.44 * lerp(0.6, 1, open), width: 0.36, shape: outline(0.46, 0.62, 0.18), angle: (t) => lerp(-0.05, 0.42 + 0.75 * t * t, open), cup: lerp(0.9, 0.22, open), ruffle: 0.02, waves: 5, phase: side, soft: 0.5, color: wing, rows: 24, cols: 20,
      }));
      b.within(place(0, 0, 0.01, side * 0.75), () => b.sheet({
        length: 0.25 * lerp(0.6, 1, open), width: 0.13, shape: outline(0.4, 0.62, 0.3), angle: (t) => lerp(0.1, 1.7 + 0.7 * t, open), cup: 0.4, ruffle: 0.006, soft: 0.5, color: wing, rows: 14, cols: 10,
      }));
    }
    for (let i = 0; i < 13; i++) {
      const turn = i * GOLDEN;
      const k = (i + 1) / 13;
      const own = clamp01(open * 1.6 - k * 0.6);
      const drop = lerp(0.2, 1.15 + 0.75 * k, open);
      const stalk = 0.09 + 0.06 * rng();
      b.within(place(0, 0, 0.025, turn * 0.5 - 1.2 + (i % 2) * 1.1, drop), () => {
        b.pod({ length: stalk, radius: 0.0055, color: flat('#3b1a33'), rows: 4, sides: 6 });
        b.within(place(0, stalk, 0), () => {
          b.pod({ length: 0.036, radius: 0.015, shape: (t) => Math.sin(0.35 + t * 1.9), color: flat('#2a1226'), rows: 6 });
          for (let j = 0; j < 6; j++) {
            b.within(place(0, 0.03, 0, (j / 6) * TAU), () => b.sheet({ length: 0.042, width: 0.034, shape: outline(0.5, 0.55, 0.4), angle: (t) => lerp(-0.1, 0.7 + 2 * t, own), cup: 0.4, soft: 0.6, color: fade('#6a2a55', '#2a1024'), rows: 6, cols: 6 }));
          }
          b.pod({ length: 0.04, radius: 0.008, color: flat('#c79a6a'), rows: 3, sides: 6 });
        });
      });
    }
    const whisker = fade('#5a2a4c', '#a9809a');
    for (let i = 0; i < 26; i++) {
      const turn = (i / 26 - 0.5) * 4.2 + rng.around(0.12);
      const length = rng.range(0.6, 0.95) * lerp(0.45, 1, open);
      const wave = rng() * 6;
      b.within(place(0, 0, 0.02, turn, rng.range(0.55, 1.15)), () => b.pod({
        length, radius: 0.0032, shape: (t) => 1 - 0.65 * t, angle: (t) => lerp(0, 2.1, t ** 0.75) * open + 0.14 * Math.sin(t * 6 + wave), color: whisker, rows: 22, sides: 4,
      }));
    }
  });
}

/* Echeveria laui */
function echeveria(b, { rng, bloom }) {
  bowl(b, '#f2efe8', 0.31, 0.24);
  for (let i = 0; i < 70; i++) {
    const r = 0.27 * Math.sqrt(rng.range(0.2, 1));
    const th = rng() * TAU;
    const size = rng.range(0.014, 0.027);
    const tone = flat(['#cfc3b2', '#a89c8d', '#e5dccd'][i % 3]);
    b.within(place(Math.sin(th) * r, 0.2, Math.cos(th) * r, th), () => b.pod({ length: size * 1.5, radius: size, shape: (t) => Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)), color: tone, rows: 5, sides: 7 }));
  }
  const powder = rgb('#aebfc9');
  const blush = rgb('#e7a9ad');
  const lilac = rgb('#a9a3bd');
  const plump = outline(0.68, 0.62, 0.42);
  const count = 58;
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    const own = clamp01(bloom * 1.25 - k * 0.25);
    const jitter = rng.around(0.05);
    b.within(place(0, 0.25 + 0.1 * k, 0, i * GOLDEN + jitter), () => b.pod({
      length: lerp(0.4, 0.07, k ** 0.9), radius: lerp(0.105, 0.022, k), shape: plump, flat: lerp(0.36, 0.5, k), keel: 0.45,
      angle: (t) => lerp(lerp(0.95, -0.25, t), lerp(1.42, 0.08, k ** 1.05) + jitter - 0.42 * t * (0.4 + k), own),
      color: (t, s, out) => {
        put(out, powder);
        blend(out, lilac, 0.5 * smooth(0.3, 0, t) + 0.25 * smooth(0, -1, s));
        blend(out, blush, 0.75 * smooth(0.86, 1, t) + 0.05);
      },
      rows: 16, sides: 16,
    }));
  }
  const reach = lerp(0.35, 1, smooth(0, 0.8, bloom));
  const stem = b.tube([[0.16, 0.3, -0.05], [0.24, 0.3 + 0.3 * reach, -0.06], [0.3, 0.3 + 0.58 * reach, 0], [0.42, 0.3 + 0.66 * reach, 0.08], [0.52, 0.3 + 0.56 * reach, 0.13]], (t) => 0.012 - 0.006 * t, fade('#d99a94', '#e8b3a6'), { rows: 34 });
  const coral = fade('#f4a58d', '#e8593f', 0.1, 0.9);
  const sepal = flat('#c5c9d2');
  for (let i = 0; i < 11; i++) {
    const k = i / 10;
    const p = stem.getPointAt(lerp(0.56, 1, k));
    const own = clamp01(bloom * 2 - 0.5 - 0.5 * k);
    const size = lerp(1, 0.65, k) * lerp(0.35, 1, smooth(0.2, 0.9, bloom));
    b.within(place(p.x, p.y, p.z, (i % 2 ? 1 : -1) * 0.9 + 0.5, 1.7 + rng.around(0.2), 0, size), () => {
      b.pod({ length: 0.045, radius: 0.004, color: flat('#e0a59b'), rows: 3, sides: 5 });
      for (let j = 0; j < 5; j++) {
        b.within(place(0, 0.045, 0, (j / 5) * TAU), () => {
          b.sheet({ length: 0.085, width: 0.05, shape: outline(0.45, 0.45, 0.6), angle: (t) => lerp(0.75, -0.5, smooth(0, 0.6, t)) + own * 1.7 * smooth(0.6, 1, t), cup: 0.8, color: coral, rows: 10, cols: 6 });
          b.sheet({ length: 0.045, width: 0.022, shape: outline(0.4, 0.6, 0.5), angle: line(1.1, 0.3), cup: 0.5, soft: 0, color: sepal, rows: 5, cols: 4 });
        });
      }
    });
  }
  // A few leaves hide the foot of the flower stalk.
  b.within(place(0.16, 0.29, -0.05), () => b.pod({ length: 0.05, radius: 0.016, color: flat('#c8b6bd'), rows: 3 }));
}

/* Kroenleinia grusonii */
function barrel(b, { rng, bloom }) {
  bowl(b, '#d9603b', 0.44, 0.27);
  const ribs = 26;
  const R = 0.5;
  const H = 0.94;
  const base = 0.17;
  const at = (t) => {
    const a = lerp(0.42, Math.PI, t);
    return [R * Math.pow(Math.sin(a), 0.86), base + (H * (1 - Math.cos(a))) / 2];
  };
  const rows = 54;
  const crest = (th) => Math.pow(Math.abs(Math.cos((th * ribs) / 2)), 0.8);
  const depth = (t) => 0.2 * smooth(1, 0.72, t) + 0.05;
  const ridge = (th, t) => 1 - depth(t) * (1 - crest(th));
  const deep = rgb('#1d4a2c');
  const fresh = rgb('#5b9446');
  const wool = rgb('#f1e3b2');
  b.lathe(Array.from({ length: rows + 1 }, (_, i) => { const p = at(i / rows); return [Math.max(p[0], 0.001), p[1]]; }), (t, k, out, th) => {
    put(out, deep);
    blend(out, fresh, crest(th));
    blend(out, wool, smooth(0.9, 0.97, t));
  }, { sides: ribs * 8, folds: ribs, ridge });

  const gold = fade('#c98f1e', '#ffe48a', 0, 0.8);
  const tuft = flat('#efe0ae');
  for (let r = 0; r < ribs; r++) {
    const th = (r / ribs) * TAU;
    for (let i = 0; i < 17; i++) {
      const t = lerp(0.1, 0.93, (i / 16) ** 0.92) + rng.around(0.004);
      const p = at(t);
      const size = lerp(1, 0.55, smooth(0.6, 1, t));
      b.within(place(Math.sin(th) * p[0], p[1], Math.cos(th) * p[0], th, Math.PI / 2 - smooth(0.45, 1, t) * 1.45, 0, size), () => {
        b.pod({ length: 0.012, radius: 0.013, shape: (u) => Math.sqrt(1 - u * u), color: tuft, rows: 2, sides: 6 });
        for (let j = 0; j < 9; j++) {
          const main = j === 8;
          b.within(place(0, 0.004, 0, (j / 8) * TAU + 0.2, main ? 0.12 : 1.02 + rng.around(0.16)), () => b.pod({
            length: main ? 0.125 : rng.range(0.085, 0.115), radius: 0.0036, shape: (u) => 1 - u * 0.96, angle: (u) => 0.45 * u, color: gold, rows: 2, sides: 3,
          }));
        }
      });
    }
  }

  const petal = fade('#e79a12', '#ffe23d', 0, 0.55);
  const blooms = 12;
  for (let i = 0; i < blooms; i++) {
    const th = (i / blooms) * TAU + rng.around(0.12);
    const own = clamp01(bloom * 1.6 - rng() * 0.6);
    const p = at(0.925);
    const size = lerp(0.45, 1, own) * rng.range(0.9, 1.1);
    b.within(place(Math.sin(th) * p[0] * 0.86, p[1] - 0.005, Math.cos(th) * p[0] * 0.86, th, 0.45, 0, size), () => {
      b.pod({ length: 0.055, radius: 0.026, shape: (t) => 0.7 + 0.35 * t, color: fade('#d8c78a', '#b58a2c'), rows: 4 });
      b.within(place(0, 0.05, 0), () => {
        for (let j = 0; j < 22; j++) {
          const inner = j % 2;
          b.within(place(0, 0, 0, (j / 22) * TAU), () => b.sheet({
            length: inner ? 0.075 : 0.09, width: 0.026, shape: outline(0.55, 0.6, 0.4), angle: (t) => lerp(0.55 - 1.0 * t, (inner ? 0.6 : 1.0) + 0.4 * t, own), cup: 0.4, color: petal, rows: 6, cols: 4,
          }));
        }
        b.pod({ length: 0.035, radius: 0.018, shape: (t) => Math.sqrt(1 - t * t), color: flat('#f7c21f'), rows: 4, sides: 9 });
      });
    });
  }
}

/* Rafflesia arnoldii */
function rafflesia(b, { rng, bloom }) {
  mound(b, rng, 0.62, 0.1);
  for (let i = 0; i < 34; i++) {
    const th = rng() * TAU;
    const r = 0.62 * Math.sqrt(rng.range(0.25, 1.1));
    const tone = fade(['#6b4a2c', '#8a6334', '#54402b', '#7a5a3f'][i % 4], '#a58252');
    b.within(place(Math.sin(th) * r, 0.045 * (1 - r) + 0.02, Math.cos(th) * r, rng() * TAU, rng.range(1.35, 1.6), rng.around(0.3)), () => b.sheet({
      length: rng.range(0.14, 0.24), width: rng.range(0.06, 0.1), shape: outline(0.45, 0.7, 0.05), angle: bend(-0.15, 0.05, 0.25), cup: rng.range(-0.4, 0.6), ruffle: 0.012, waves: 3, phase: i, soft: 0.1, color: tone, rows: 10, cols: 6,
    }));
  }
  const open = smooth(0, 1, bloom);
  const flesh = rgb('#a8321d');
  const deep = rgb('#7a1d14');
  const wart = rgb('#f0c4a0');
  // Pale warts: one soft spot per cell of a jittered grid.
  const spots = (u, v, seed) => {
    let best = 0;
    const cu = Math.floor(u);
    const cv = Math.floor(v);
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const h = Math.sin((cu + i) * 127.1 + (cv + j) * 311.7 + seed) * 43758.5453;
        const a = h - Math.floor(h);
        const k = h * 7.13 - Math.floor(h * 7.13);
        const d = Math.hypot(u - cu - i - 0.25 - a * 0.5, v - cv - j - 0.25 - k * 0.5);
        best = Math.max(best, smooth(0.42, 0.2, d / (0.55 + 0.6 * a)));
      }
    }
    return best;
  };
  b.within(place(0, 0.1, 0, rng() * TAU, 0, 0, lerp(0.72, 1, open)), () => {
    for (let i = 0; i < 5; i++) {
      const order = (i * 2) % 5;
      const own = smooth(0, 1, clamp01(bloom * 1.35 - order * 0.07));
      const seed = rng() * 90;
      b.within(place(0, 0.004 * order, 0, (i / 5) * TAU + rng.around(0.05)), () => b.within(place(0, 0, 0.2 * lerp(0.75, 1, own)), () => b.sheet({
        length: 0.52, width: 0.56, shape: outline(0.5, 0.42, 0.72),
        angle: (t) => lerp(0.95 - 2.9 * t, 0.85 + 1.5 * smooth(0, 0.75, t) - 0.35 * smooth(0.7, 1, t), own),
        cup: lerp(0.75, 0.12, own), ruffle: 0.022, waves: 3, phase: seed, soft: 0.25,
        color: (t, s, out) => { put(out, flesh); blend(out, deep, 0.6 * smooth(0.35, 0, t)); blend(out, wart, 0.85 * spots(s * 4.2, t * 7.5, seed)); },
        rows: 46, cols: 40,
      })));
    }
    // The bowl, its overhanging rim and the spiked disc inside.
    const r = lerp(0.8, 1, open);
    const profile = [[0.001, 0.02], [0.14, 0.02], [0.2, 0.05], [0.235, 0.11], [0.225, 0.165], [0.18, 0.195], [0.135, 0.2], [0.128, 0.206], [0.14, 0.212], [0.19, 0.208], [0.24, 0.175], [0.262, 0.11], [0.25, 0.03], [0.22, -0.02]].map(([x, y]) => [x * r, y]);
    const smoothBowl = new CatmullRomCurve3(profile.map(([x, y]) => new Vector3(x, y, 0))).getPoints(78).map((p) => [Math.max(0.001, p.x), p.y]);
    b.lathe(smoothBowl, (t, k, out, th) => {
      put(out, t < 0.42 ? deep : flesh);
      if (t > 0.5) blend(out, wart, 0.75 * spots((th / TAU) * 26, t * 15, 5));
      else blend(out, wart, 0.4 * smooth(0.25, 0.45, t));
    }, { sides: 132, ridge: (th) => 1 + 0.015 * Math.sin(th * 5) });
    b.lathe([[0.03, 0.02], [0.035, 0.07], [0.1, 0.085], [0.115, 0.098], [0.1, 0.108], [0.001, 0.104]].map(([x, y]) => [x * r, y]), (t, k, out) => { put(out, rgb('#c4552b')); shade(out, 0.75 + 0.3 * t); }, { sides: 48 });
    for (let i = 0; i < 34; i++) {
      const q = 0.092 * r * Math.sqrt((i + 0.5) / 34);
      const th = i * GOLDEN;
      b.within(place(Math.sin(th) * q, 0.102, Math.cos(th) * q, th, q * 3), () => b.pod({ length: rng.range(0.034, 0.05), radius: 0.0055, shape: (t) => 1 - 0.7 * t, color: fade('#c4552b', '#f0b27a'), rows: 4, sides: 6 }));
    }
  });
}

/* Amorphophallus titanum */
function titan(b, { rng, bloom }) {
  mound(b, rng, 0.36);
  const open = smooth(0, 1, bloom);
  const base = 0.24;
  b.tube([[0, 0, 0], [0.004, base * 0.5, 0], [0, base + 0.03, 0]], (t) => 0.062 + 0.012 * t, (t, s, out) => { put(out, rgb('#7d9a5a')); blend(out, rgb('#d9e2b8'), 0.55 * smooth(0.55, 0.9, Math.sin(t * 31 + s * 5) * 0.5 + 0.5)); }, { rows: 40, sides: 28 });
  for (let i = 0; i < 3; i++) {
    b.within(place(0, 0.02, 0, i * 2.1 + rng.around(0.3)), () => b.within(place(0, 0, 0.05), () => b.sheet({
      length: rng.range(0.24, 0.34), width: 0.17, shape: outline(0.4, 0.5, 0.6), angle: (t) => 0.1 + (0.5 + 0.5 * open) * t * t, cup: 0.9, soft: 0.25, color: fade('#a9b678', '#c79a86'), rows: 14, cols: 10,
    })));
  }

  const pleats = 17;
  const twist = rng() * TAU;
  const spathe = (inside) => {
    const rows = 40;
    const profile = [];
    const gap = inside ? -0.005 : 0.005;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const shut = 0.075 + 0.075 * Math.sin(Math.min(1, t * 1.5) * Math.PI * 0.6) - 0.1 * smooth(0.55, 1, t);
      const wide = 0.075 + 0.12 * smooth(0, 0.4, t) + 0.42 * Math.pow(smooth(0.2, 1.08, t), 1.35);
      const tall = lerp(0.86 * t, 0.66 * Math.pow(t, 0.85) - 0.05 * smooth(0.82, 1, t), open);
      profile.push([lerp(shut, wide, open) + gap, base + tall]);
    }
    const green = rgb('#8fae5c');
    const pale = rgb('#cfdca0');
    const wine = rgb('#5a0f26');
    const plum = rgb('#8a1f3f');
    b.lathe(profile, (t, k, out, th) => {
      const rib = Math.pow(Math.abs(Math.sin((th * pleats) / 2 + twist)), 0.7);
      if (inside) {
        put(out, pale);
        blend(out, wine, smooth(0.12, 0.5, t));
        blend(out, plum, 0.5 * smooth(0.6, 1, t) * rib);
      } else {
        put(out, pale);
        blend(out, green, 0.45 + 0.4 * rib);
        blend(out, wine, 0.85 * smooth(0.9, 1, t));
      }
    }, {
      sides: pleats * 10,
      ridge: (th, t) => 1 + (0.02 + 0.09 * open) * t * t * Math.sin(th * pleats + twist * 2),
      bump: (th, t) => 1 + 0.055 * open * t * t * t * Math.sin(th * pleats + twist * 2 + 1.2) + 0.04 * t * t * Math.sin(th * 2 + twist),
    });
  };
  spathe(false);
  spathe(true);

  const cream = rgb('#e3cf86');
  const ochre = rgb('#b99a4e');
  b.within(place(0, base, 0, 0, rng.around(0.025)), () => b.pod({
    length: lerp(1.12, 1.3, open), radius: 0.088, rows: 60, sides: 40,
    shape: (t) => (t < 0.1 ? 0.62 : 0.62 + 0.38 * smooth(0.1, 0.22, t)) * Math.pow(Math.max(0, 1 - t ** 3.2), 0.6) * (1 - 0.35 * t) * (1 + 0.025 * Math.sin(t * 90) * Math.sin(t * 37)),
    color: (t, s, out) => { put(out, cream); blend(out, ochre, 0.45 + 0.4 * Math.sin(t * 60 + s * 6) * Math.sin(t * 23 - s * 3)); },
  }));
}

/* Cosmos atrosanguineus */
function cosmos(b, { rng, bloom }) {
  mound(b, rng, 0.28);
  const green = fade('#4f6b3a', '#6b4a3c', 0.45, 1);
  const leaf = leafy('#2f5a33', '#5d8a4a', '#9bb572');
  const velvet = rgb('#2a050e');
  const maroon = rgb('#4d0a1a');
  const ember = rgb('#74182e');

  const head = (size, open) => {
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const phase = rng() * 6;
      const droop = rng.around(0.08);
      b.within(place(0, i % 2 ? 0.003 : 0, 0, (i / rays) * TAU + rng.around(0.04)), () => b.within(place(0, 0, 0.03 * size), () => b.sheet({
        length: 0.21 * size, width: 0.165 * size, shape: outline(0.68, 0.62, 0.32),
        angle: (t) => lerp(0.5 - 1.15 * t, 1.32 + droop + 0.32 * t * t, open), cup: lerp(0.9, 0.2, open), ruffle: 0.007 * size, waves: 4, phase, notch: 0.022 * size,
        color: (t, s, out) => {
          put(out, velvet);
          blend(out, maroon, smooth(0.05, 0.6, t));
          blend(out, ember, 0.5 * smooth(0.55, 1, t) + 0.25 * smooth(0.6, 1, Math.abs(Math.sin(s * 9))));
        },
        rows: 18, cols: 16,
      })));
      b.within(place(0, -0.01 * size, 0, (i / rays) * TAU + 0.2), () => b.sheet({ length: 0.065 * size, width: 0.03 * size, shape: outline(0.4, 0.6, 0.6), angle: line(1.5, lerp(0.1, 1.0, open)), cup: 0.5, soft: 0.1, color: flat('#4a3a2c'), rows: 6, cols: 4 }));
    }
    for (let i = 0; i < 70; i++) {
      const k = Math.sqrt((i + 0.5) / 70);
      const lit = i % 3 === 0;
      b.within(place(Math.sin(i * GOLDEN) * k * 0.042 * size, 0.008 * size * (1 - k * k), Math.cos(i * GOLDEN) * k * 0.042 * size, i * GOLDEN, k * 0.45), () => b.pod({
        length: size * (0.022 + 0.012 * open * k), radius: 0.0036 * size, color: fade('#3a0a14', lit ? '#e0a23a' : '#6b1a24', 0.6, 0.9), shape: (t) => (t > 0.7 ? 1.25 * Math.sqrt(Math.max(0, 1 - ((t - 0.85) / 0.15) ** 2)) + 0.05 : 1), rows: 5, sides: 5,
      }));
    }
  };

  const stems = [
    { to: [0.05, 1.12, 0.08], turn: 0.25, tilt: 0.85, size: 1.12, late: 0 },
    { to: [-0.34, 0.9, 0.06], turn: -0.75, tilt: 0.8, size: 0.95, late: 0.15 },
    { to: [0.36, 0.8, -0.04], turn: 0.95, tilt: 0.75, size: 0.88, late: 0.3 },
    { to: [-0.1, 0.72, -0.26], turn: 2.9, tilt: 0.7, size: 0.78, late: 0.4 },
    { to: [0.17, 0.95, -0.2], turn: 2.2, tilt: 0.3, size: 0.42, late: 1.1 },
  ];
  for (const { to, turn, tilt, size, late } of stems) {
    const [x, y, z] = to.map((v) => v + rng.around(0.02));
    const curve = b.tube([[x * 0.06, 0, z * 0.06], [x * 0.25, y * 0.4, z * 0.25], [x * 0.75, y * 0.8, z * 0.75], [x, y, z]], (t) => lerp(0.0085, 0.005, t), green, { rows: 26, sides: 7 });
    b.within(place(x, y, z, turn, tilt), () => head(size, smooth(0, 1, clamp01(bloom * (1 + late) - late))));
    for (let i = 0; i < 2; i++) {
      const p = curve.getPointAt(0.16 + i * 0.24);
      b.within(place(p.x, p.y, p.z, rng() * TAU, 0.55 + rng.around(0.15)), () => {
        const reach = 0.24 - i * 0.05;
        b.pod({ length: reach, radius: 0.0035, angle: line(0, 0.5), color: flat('#4f6b3a'), rows: 8, sides: 5 });
        for (const [at, side, scale] of [[0.98, 0, 1.15], [0.62, 1, 1], [0.62, -1, 1], [0.34, 1, 0.75], [0.34, -1, 0.75]]) {
          const lean = 0.25 * at;
          b.within(place(0, Math.cos(lean) * reach * at, Math.sin(lean) * reach * at, 0, lean * 2, -side * 0.85), () => b.sheet({ length: 0.13 * scale, width: 0.05 * scale, shape: outline(0.42, 0.75, 0.06), angle: line(0, 0.55), cup: 0.4, ruffle: 0.004, soft: 0.3, color: leaf, rows: 12, cols: 6 }));
        }
      });
    }
  }
}

/* Lithops optica */
function lithops(b, { rng, bloom }) {
  const sand = rgb('#c9a06c');
  const grain = (x, y) => { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return h - Math.floor(h); };
  const wrap = (th) => (th > TAU - 0.001 ? 0 : th);
  const steps = 30;
  b.lathe(Array.from({ length: steps + 1 }, (_, i) => { const a = (i / steps) * Math.PI * 0.5; return [Math.max(0.001, 0.5 * Math.sin(a)), 0.09 * Math.cos(a) ** 0.6]; }), (t, k, out, th) => { put(out, sand); shade(out, 0.78 + 0.36 * grain(Math.round(wrap(th) * 60), Math.round(t * 90))); }, {
    sides: 130, ridge: (th, t) => 1 + 0.02 * Math.sin(th * 3 + 1) + 0.02 * grain(Math.round(wrap(th) * 60), Math.round(t * 90)),
  });
  const bodies = [[0, 0.02, 1.1, 1], [-0.24, 0.12, 0.95, 1], [0.21, 0.16, 0.92, 0], [0.2, -0.17, 1, 1], [-0.13, -0.2, 0.88, 0], [-0.02, 0.3, 0.78, 0], [-0.33, -0.1, 0.7, 0]];
  for (let i = 0; i < 120; i++) {
    const th = rng() * TAU;
    const r = 0.47 * Math.sqrt(rng());
    const size = rng.range(0.012, 0.038);
    const x = Math.sin(th) * r;
    const z = Math.cos(th) * r;
    const near = bodies.some(([bx, bz, s]) => Math.hypot(x - bx, z - bz) < 0.115 * s + size);
    const tone = flat(['#e9dcc4', '#b9a084', '#93796a', '#d8bfa0', '#f3ece0'][i % 5]);
    // Pebbles that would sit inside a plant move out to the rim instead of vanishing: the vertex count stays fixed.
    const q = near ? 0.45 / Math.max(r, 0.01) : 1;
    b.within(place(x * q, 0.085 * Math.sqrt(Math.max(0, 1 - (r * q / 0.5) ** 2)) - size * 0.3, z * q, th * 3), () => b.pod({ length: size * 1.3, radius: size, flat: rng.range(0.7, 1), shape: (t) => Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)), color: tone, rows: 7, sides: 9 }));
  }
  const skin = rgb('#a9ac94');
  const shadeSkin = rgb('#7f8571');
  const window_ = rgb('#dcd3bd');
  const milk = rgb('#c58f86');
  for (const [x, z, size, flowers] of bodies) {
    const turn = rng() * TAU;
    b.within(place(x, 0.05, z, turn, 0, 0, size), () => {
      for (const side of [0, 1]) {
        const tall = side ? 0.2 : 0.185;
        const seed = rng() * 20;
        b.within(place(0, 0, 0, side * Math.PI), () => b.within(place(0, 0, 0.041, 0, 0.05), () => b.pod({
          length: tall, radius: 0.094, flat: 0.52, keel: 0.02, rows: 30, sides: 34,
          shape: (t) => (0.74 + 0.26 * smooth(0, 0.7, t)) * Math.pow(Math.max(0, 1 - clamp01((t - 0.62) / 0.38) ** 2.6), 0.5),
          color: (t, s, out) => {
            put(out, shadeSkin);
            blend(out, skin, smooth(0.1, 0.65, t));
            const top = smooth(0.84, 0.93, t);
            blend(out, window_, top);
            blend(out, milk, 0.55 * top * grain(Math.round(t * 60) + seed, Math.round(s * 9)) + 0.35 * smooth(0.78, 0.86, t) * (1 - top));
          },
        })));
      }
      if (!flowers) return;
      const own = smooth(0, 1, clamp01(bloom * 1.25 - rng() * 0.25));
      b.within(place(0, 0.1, 0, 0, 0, 0, 1), () => {
        const rise = lerp(0.03, 0.115, own);
        b.pod({ length: rise, radius: 0.016, color: fade('#b9bf98', '#d6dbb0'), rows: 4 });
        b.within(place(0, rise, 0, rng() * TAU, 0.12, 0, lerp(0.45, 1, own)), () => {
          for (let i = 0; i < 54; i++) {
            const ring = i % 3;
            b.within(place(0, 0.004 * (2 - ring), 0, i * GOLDEN + rng.around(0.05)), () => b.within(place(0, 0, 0.012), () => b.sheet({
              length: 0.135 - ring * 0.018 + rng.around(0.008), width: 0.019, shape: outline(0.62, 0.4, 0.5), angle: (t) => lerp(0.4 - 0.7 * t, 1.42 - ring * 0.22 + 0.25 * t * t, own), cup: 0.35, color: fade('#f3f0dc', '#ffffff', 0, 0.3), rows: 8, cols: 4,
            })));
          }
          for (let i = 0; i < 46; i++) {
            const k = Math.sqrt((i + 0.5) / 46);
            b.within(place(0, 0, 0, i * GOLDEN), () => filament(b, { length: rng.range(0.032, 0.044), radius: 0.0011, angle: line(k * 0.75, k * 0.35), stalk: '#f7f1cf', tip: '#f0bb2b', tipSize: 2.8 }));
          }
        });
      });
    });
  }
}

const still = (k) => (y) => k * y * y;

export const SPECIES = {
  tulip: { build: tulip, sway: still(1) },
  camellia: { build: camellia, sway: still(0.7) },
  poppy: { build: poppy, sway: still(1.1) },
  jade: { build: jade, sway: (y) => Math.max(0, 1.76 - y) ** 1.5, material: { roughness: 0.42 } },
  orchid: { build: orchid, sway: () => 0.12 },
  bat: { build: bat, sway: still(0.8), material: { roughness: 0.46 } },
  echeveria: { build: echeveria, sway: () => 0, material: { roughness: 0.72, sheen: 0.7, sheenRoughness: 0.45 } },
  barrel: { build: barrel, sway: () => 0 },
  rafflesia: { build: rafflesia, sway: () => 0, material: { roughness: 0.5 } },
  titan: { build: titan, sway: still(0.25) },
  cosmos: { build: cosmos, sway: still(1.2), material: { roughness: 0.7, sheen: 0.5 } },
  lithops: { build: lithops, sway: () => 0 },
};
