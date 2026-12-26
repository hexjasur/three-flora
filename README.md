<div align="center">

# three-flora

**Procedural 3D flowers for [Three.js](https://threejs.org): 12 real, rare plants that open from bud to bloom.**

[![Demo deploy](https://github.com/hexjasur/three-flora/actions/workflows/pages.yml/badge.svg)](https://github.com/hexjasur/three-flora/actions/workflows/pages.yml)
[![npm version](https://img.shields.io/npm/v/three-flora?color=5b1230)](https://www.npmjs.com/package/three-flora)
[![Three.js r180+](https://img.shields.io/badge/three.js-r180%2B-5b1230)](https://threejs.org)
[![MIT license](https://img.shields.io/badge/license-MIT-5b1230)](LICENSE)

[![Twelve 3D plants on colored posters: Greig's tulip, Middlemist camellia, blue poppy, jade vine, ghost orchid, bat flower, Laui echeveria, golden barrel cactus, rafflesia, titan arum, chocolate cosmos and living stones](https://raw.githubusercontent.com/hexjasur/three-flora/main/docs/media/flowers.jpg)](https://hexjasur.github.io/three-flora/)

**[Open the live gallery](https://hexjasur.github.io/three-flora/)** · [O‘zbekcha](https://hexjasur.github.io/three-flora/uz/) · [Report a bug](https://github.com/hexjasur/three-flora/issues)

</div>

## Why three-flora

- **Real species.** Each plant is modelled on one real plant, not a generic flower.
- **They open.** `bloom` goes from `0` (bud) to `1` (open), and the petals really bend. `grow()` animates it.
- **Alive.** Wind sways stems and petals on the GPU, and sunlight shines through thin petals.
- **Repeatable.** The same seed always gives the same plant.
- **Nothing to download.** No models and no image files: every petal, spine and pebble is built in code.
- **Small.** One dependency, and it is the Three.js you already have.
- **Typed.** TypeScript definitions included.

## Install

```sh
npm install three-flora three
```

## Quick start

```js
import { Flower } from 'three-flora';

const flower = new Flower({ species: 'orchid', seed: 7 });
scene.add(flower);
flower.grow(); // optional: open from a bud

// in your render loop, delta in seconds
flower.update(delta);
```

Tell the flower where your sun is, so light passes through the petals from the right side:

```js
flower.sun.copy(directionalLight.position);
```

Petals are thin, so give shadow-casting lights a small bias to avoid stripes:

```js
directionalLight.shadow.normalBias = 0.012;
directionalLight.shadow.bias = -0.0004;
```

## Species

| `species` | Plant | Red List |
|---|---|---|
| `tulip` | Greig’s tulip, *Tulipa greigii* | Least concern |
| `camellia` | *Camellia* ‘Middlemist’s Red’ | Garden cultivar |
| `poppy` | Himalayan blue poppy, *Meconopsis baileyi* | Not evaluated |
| `jade` | Jade vine, *Strongylodon macrobotrys* | Not evaluated |
| `orchid` | Ghost orchid, *Dendrophylax lindenii* | Critically endangered |
| `bat` | Black bat flower, *Tacca chantrieri* | Not evaluated |
| `echeveria` | *Echeveria laui* | Not evaluated |
| `barrel` | Golden barrel cactus, *Kroenleinia grusonii* | Endangered |
| `rafflesia` | *Rafflesia arnoldii* | Not evaluated |
| `titan` | Titan arum, *Amorphophallus titanum* | Endangered |
| `cosmos` | Chocolate cosmos, *Cosmos atrosanguineus* | Not evaluated |
| `lithops` | Living stones, *Lithops optica* | Critically endangered |

Red List categories were read from [GBIF](https://www.gbif.org) in December 2026. The [gallery](https://hexjasur.github.io/three-flora/) links the sources for each plant.

Plants are not to scale with each other: all are roughly one to two units tall, standing on `y = 0`. The jade vine hangs from a branch at about `y = 1.8`.

## API

| | |
|---|---|
| `new Flower({ species, seed, bloom, wind })` | A `THREE.Mesh`. Defaults: `'tulip'`, `7`, `1`, `1` |
| `flower.update(delta)` | Advance wind and opening; call every frame |
| `flower.grow(seconds = 3.2, to = 1)` | Open from a bud |
| `flower.bloom` | Set opening yourself, `0` to `1`. Rebuilds the mesh |
| `flower.seed` | Another plant of the same species. Rebuilds the mesh |
| `flower.wind` | Wind strength, `0` is still. No rebuild |
| `flower.glow` | How strongly sunlight shines through petals, default `0.55`. Use `0` at night |
| `flower.lightGeometry(detail = 0.35)` | A lighter copy of the geometry, see below |
| `flower.sun` | `Vector3`, direction the light comes from |
| `flower.dispose()` | Free GPU memory |
| `species` | Array of all species names |

A plant has 10,000 to 80,000 vertices, and changing `bloom` rebuilds them on the CPU. That is fine for a few plants in close-up. For a meadow, set `bloom` once and share the geometry with `InstancedMesh`.

### Far away

`lightGeometry()` gives a copy with about 3,000 to 12,000 triangles instead of 19,000 to 75,000 (the spiny barrel cactus goes from 96,000 to 34,000). Draw it with the same material, and it sways together with the original:

```js
import { LOD, Mesh } from 'three';

const lod = new LOD();
lod.addLevel(flower, 0);
lod.addLevel(new Mesh(flower.lightGeometry(), flower.material), 8); // from 8 units away
scene.add(lod);
```

It is also a good shadow caster. The copy keeps the shape it was made from: after changing `bloom` or `seed`, make a new one.

## Development

```sh
npm install
npm run dev     # the gallery, http://localhost:5173
npm test
npm run build   # library in build/, gallery in dist/
```

`src/lib` is the library, `src/app` is the gallery. Plant facts live in `src/app/plants.js`; please add a source with every correction.

See also [three-buta](https://github.com/hexjasur/three-buta), procedural 3D bushes.

## License

[MIT](LICENSE)
