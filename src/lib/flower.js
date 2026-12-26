import { BufferGeometry, DoubleSide, Mesh, MeshDepthMaterial, MeshPhysicalMaterial, RGBADepthPacking, Vector3 } from 'three';
import { Builder, clamp01, createRng } from './builder.js';
import { SPECIES } from './species.js';

const SWAY_HEAD = `
attribute vec2 part;
uniform float uTime;
uniform float uWind;
varying float vSoft;
varying vec2 vPetal;
`;
const SWAY_BODY = `
#include <begin_vertex>
vSoft = part.x;
vPetal = uv;
{
  float gust = 0.65 + 0.35 * sin(uTime * 0.37);
  float w = part.y * uWind * gust;
  transformed.x += w * (0.035 * sin(uTime * 1.3) + 0.012 * sin(uTime * 2.9 + position.y * 3.0));
  transformed.z += w * 0.022 * sin(uTime * 1.05 + 1.3);
  transformed += normal * part.x * uWind * 0.0035 * sin(uTime * 4.1 + position.x * 9.0 + position.z * 7.0);
}
`;

function sway(material, uniforms, fragment) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SWAY_HEAD}`)
      .replace('#include <begin_vertex>', SWAY_BODY);
    fragment?.(shader);
  };
  return material;
}

/** Veins on petals, and sunlight that shines through them from behind. */
function petalLight(shader) {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>
uniform vec3 uSun;
uniform float uGlow;
varying float vSoft;
varying vec2 vPetal;`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{
  float lane = vPetal.x * 34.0 + sin(vPetal.y * 9.0 + vPetal.x * 21.0) * 0.35;
  float width = fwidth(lane);
  float vein = smoothstep(0.62, 1.0, abs(fract(lane) * 2.0 - 1.0)) * (1.0 - smoothstep(0.25, 0.7, width));
  diffuseColor.rgb *= 1.0 - 0.16 * vSoft * vein;
}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  vec3 sun = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
  float through = pow(clamp(dot(-normal, sun) * 0.6 + 0.4, 0.0, 1.0), 2.0);
  totalEmissiveRadiance += diffuseColor.rgb * through * vSoft * uGlow;
}`);
}

export const species = Object.keys(SPECIES);

/**
 * One procedural plant.
 *   const flower = new Flower({ species: 'tulip', seed: 7 });
 *   scene.add(flower); flower.grow();
 *   // each frame: flower.update(delta)
 */
export class Flower extends Mesh {
  #species;
  #seed;
  #bloom;
  #opening = null;

  constructor({ species: name = 'tulip', seed = 7, bloom = 1, wind = 1 } = {}) {
    if (!SPECIES[name]) throw new Error(`Unknown species "${name}". Use one of: ${species.join(', ')}`);
    const uniforms = {
      uTime: { value: 0 },
      uWind: { value: wind },
      uSun: { value: new Vector3(3, 6, 3) },
      uGlow: { value: 0.55 },
    };
    const material = sway(new MeshPhysicalMaterial({
      vertexColors: true,
      side: DoubleSide,
      roughness: 0.58,
      sheen: 0.25,
      sheenRoughness: 0.6,
      ...SPECIES[name].material,
    }), uniforms, petalLight);
    super(new BufferGeometry(), material);
    this.customDepthMaterial = sway(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), uniforms);
    this.uniforms = uniforms;
    this.castShadow = this.receiveShadow = true;
    this.name = name;
    this.#species = name;
    this.#seed = seed;
    this.#bloom = clamp01(bloom);
    this.#build();
  }

  get species() { return this.#species; }

  get seed() { return this.#seed; }
  set seed(value) { this.#seed = value; this.#build(); }

  /** 0 is a closed bud, 1 is fully open. Setting it stops a running `grow()`. */
  get bloom() { return this.#bloom; }
  set bloom(value) { this.#opening = null; this.#setBloom(value); }

  get wind() { return this.uniforms.uWind.value; }
  set wind(value) { this.uniforms.uWind.value = value; }

  /** How strongly sunlight shines through thin petals. Lower it at dusk, 0 at night. */
  get glow() { return this.uniforms.uGlow.value; }
  set glow(value) { this.uniforms.uGlow.value = value; }

  /** Direction the sun shines from, used for light passing through petals. */
  get sun() { return this.uniforms.uSun.value; }

  grow(seconds = 3.2, to = 1) {
    this.#opening = { time: 0, seconds, to };
    this.#setBloom(0);
  }

  update(delta) {
    this.uniforms.uTime.value += delta;
    const run = this.#opening;
    if (!run) return;
    run.time += delta;
    const t = clamp01(run.time / run.seconds);
    this.#setBloom((1 - (1 - t) ** 3) * run.to);
    if (t === 1) this.#opening = null;
  }

  /**
   * A new, much lighter geometry of the plant as it is now, for the distance and for shadows.
   * Use it with `flower.material`, so it sways with the original. `detail` is 0 to 1, 1 being the full plant.
   */
  lightGeometry(detail = 0.35) {
    return this.#build(new BufferGeometry(), detail);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.customDepthMaterial.dispose();
  }

  #setBloom(value) {
    this.#bloom = clamp01(value);
    this.#build();
  }

  #build(geometry = this.geometry, detail = 1) {
    const builder = new Builder(detail);
    const { build, sway: weight } = SPECIES[this.#species];
    build(builder, { rng: createRng(this.#seed), bloom: this.#bloom });
    return builder.write(geometry, weight);
  }
}
