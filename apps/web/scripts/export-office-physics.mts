// Exports the office colliders for the realtime server, which simulates the furniture:
// map cuboids (`getMapColliders`) and one set of convex hull points per furniture model (`getHullPoints`).
// Run after changing a model in `public/models`: `pnpm --filter @lime/web physics:export`.
import { OfficeFurnitureModel } from '@lime/constants';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Box3, Euler, Quaternion, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { getHullPoints } from '../src/modules/office/lib/get-hull-points';
import { getMapColliders } from '../src/modules/office/lib/get-map-colliders';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MODELS_DIR = resolve(ROOT, 'public/models');
const OUTPUT = resolve(ROOT, '../realtime/src/modules/office/office-physics.data.json');
// Rounding of exported coordinates (m): 0.1 mm.
const PRECISION = 1e4;

const round = (value: number) => Math.round(value * PRECISION) / PRECISION;

const loadScene = async (fileName: string) => {
  const file = await readFile(resolve(MODELS_DIR, fileName));
  const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  return new Promise<Object3D>((resolveScene, reject) => {
    new GLTFLoader().parse(buffer, '', (gltf) => resolveScene(gltf.scene), reject);
  });
};

// Rounded, without duplicates: a hull only needs each distinct vertex once.
const toHullPoints = (points: Float32Array) => {
  const unique = new Set<string>();
  const result: number[] = [];
  for (let index = 0; index < points.length; index += 3) {
    const point = [round(points[index]), round(points[index + 1]), round(points[index + 2])];
    const key = point.join(',');
    if (unique.has(key)) continue;
    unique.add(key);
    result.push(...point);
  }
  return result;
};

const exportMap = async () => {
  const quaternion = new Quaternion();
  return getMapColliders(await loadScene('floor.glb')).map(({ halfExtents, position, rotation }) => {
    quaternion.setFromEuler(new Euler(...rotation));
    return {
      halfExtents: halfExtents.map(round),
      position: position.map(round),
      rotation: [quaternion.x, quaternion.y, quaternion.z, quaternion.w].map(round),
    };
  });
};

const exportModel = async (model: OfficeFurnitureModel) => {
  const scene = await loadScene(`${model}.glb`);
  const bounds = new Box3().setFromObject(scene);
  return {
    halfDepth: round(Math.max(-bounds.min.z, bounds.max.z)),
    hulls: getHullPoints(scene).map(toHullPoints),
  };
};

const models = Object.fromEntries(
  await Promise.all(
    Object.values(OfficeFurnitureModel).map(async (model) => [model, await exportModel(model)] as const),
  ),
);

await writeFile(OUTPUT, `${JSON.stringify({ map: await exportMap(), models })}\n`);
console.log(`Wrote ${OUTPUT}`);
