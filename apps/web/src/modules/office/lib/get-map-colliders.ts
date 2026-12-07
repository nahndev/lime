import { Box3, Euler, Matrix4, Quaternion, Vector3, type Mesh, type Object3D } from 'three';
import { AXIS_ALIGNED_EPSILON, MIN_COLLIDER_HALF_EXTENT } from '../office.constants';

type Tuple3 = [number, number, number];

export type MapCollider = {
  halfExtents: Tuple3;
  position: Tuple3;
  rotation: Tuple3;
};

const rotationMatrix = new Matrix4();

// True when the rotation only swaps or flips axes (multiples of 90°).
const isAxisAligned = (quaternion: Quaternion) =>
  rotationMatrix
    .makeRotationFromQuaternion(quaternion)
    .elements.every(
      (value) =>
        Math.abs(value) < AXIS_ALIGNED_EPSILON || Math.abs(Math.abs(value) - 1) < AXIS_ALIGNED_EPSILON,
    );

const toHalfExtents = (size: Vector3): Tuple3 => [
  Math.max(Math.abs(size.x) / 2, MIN_COLLIDER_HALF_EXTENT),
  Math.max(Math.abs(size.y) / 2, MIN_COLLIDER_HALF_EXTENT),
  Math.max(Math.abs(size.z) / 2, MIN_COLLIDER_HALF_EXTENT),
];

// One cuboid per mesh (floor, walls, glass, columns) plus a ground slab under the whole map.
// Meshes turned by multiples of 90° get a world-aligned cuboid: Rapier's character controller
// stalls on a rotated thin floor cuboid.
export function getMapColliders(map: Object3D): MapCollider[] {
  map.updateMatrixWorld(true);

  const box = new Box3();
  const center = new Vector3();
  const size = new Vector3();
  const position = new Vector3();
  const quaternion = new Quaternion();
  const scale = new Vector3();
  const euler = new Euler();
  const colliders: MapCollider[] = [];

  map.traverse((object) => {
    if (!(object as Mesh).isMesh) return;
    const mesh = object as Mesh;

    mesh.geometry.computeBoundingBox();
    mesh.matrixWorld.decompose(position, quaternion, scale);

    if (isAxisAligned(quaternion)) {
      box.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld);
      box.getCenter(center);
      box.getSize(size);
      colliders.push({
        halfExtents: toHalfExtents(size),
        position: [center.x, center.y, center.z],
        rotation: [0, 0, 0],
      });
      return;
    }

    box.copy(mesh.geometry.boundingBox!);
    box.getCenter(center).applyMatrix4(mesh.matrixWorld);
    box.getSize(size).multiply(scale);
    euler.setFromQuaternion(quaternion);

    colliders.push({
      halfExtents: toHalfExtents(size),
      position: [center.x, center.y, center.z],
      rotation: [euler.x, euler.y, euler.z],
    });
  });

  const bounds = new Box3().setFromObject(map);
  bounds.getSize(size);
  bounds.getCenter(center);
  colliders.push({
    halfExtents: [size.x / 2 + 1, 0.5, size.z / 2 + 1],
    position: [center.x, bounds.min.y - 0.5, center.z],
    rotation: [0, 0, 0],
  });

  return colliders;
}
