import { Box3, Euler, Mesh, Quaternion, Vector3, type Object3D } from 'three';
import { MIN_COLLIDER_HALF_EXTENT } from '../office.constants';

type Tuple3 = [number, number, number];

export type MapCollider = {
  halfExtents: Tuple3;
  position: Tuple3;
  rotation: Tuple3;
};

// One cuboid per mesh (floor, walls, glass, columns), oriented like the mesh,
// plus a ground slab under the whole map.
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
    if (!(object instanceof Mesh)) return;

    object.geometry.computeBoundingBox();
    box.copy(object.geometry.boundingBox);
    box.getCenter(center).applyMatrix4(object.matrixWorld);
    box.getSize(size);
    object.matrixWorld.decompose(position, quaternion, scale);
    euler.setFromQuaternion(quaternion);

    const halfExtent = (axis: 'x' | 'y' | 'z') =>
      Math.max((size[axis] * Math.abs(scale[axis])) / 2, MIN_COLLIDER_HALF_EXTENT);

    colliders.push({
      halfExtents: [halfExtent('x'), halfExtent('y'), halfExtent('z')],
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
