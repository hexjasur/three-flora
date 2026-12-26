import type { BufferGeometry, Mesh, MeshPhysicalMaterial, Vector3 } from 'three';

export type SpeciesName =
  | 'tulip' | 'camellia' | 'poppy' | 'jade' | 'orchid' | 'bat'
  | 'echeveria' | 'barrel' | 'rafflesia' | 'titan' | 'cosmos' | 'lithops';

/** Every name `new Flower({ species })` accepts */
export declare const species: SpeciesName[];

export interface FlowerOptions {
  /** Default 'tulip' */
  species?: SpeciesName;
  /** Same seed, same plant. Default 7 */
  seed?: number;
  /** 0 = closed bud, 1 = fully open. Default 1 */
  bloom?: number;
  /** Wind strength, 0 = still. Default 1 */
  wind?: number;
}

export declare class Flower extends Mesh<BufferGeometry, MeshPhysicalMaterial> {
  constructor(options?: FlowerOptions);
  readonly species: SpeciesName;
  /** Rebuilds the plant when set */
  seed: number;
  /** Rebuilds the plant when set, and stops a running `grow()` */
  bloom: number;
  /** Changes immediately, without rebuilding */
  wind: number;
  /** Direction the sunlight comes from; change it with `flower.sun.copy(light.position)` */
  readonly sun: Vector3;
  /** Open from a bud to `to` */
  grow(seconds?: number, to?: number): void;
  /** Call every frame with the elapsed seconds since the last one */
  update(delta: number): void;
  dispose(): void;
}
