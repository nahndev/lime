import type { Mesh, Object3D } from 'three';

// Vertex positions of each mesh in `root`'s space, one array per mesh, for one convex hull collider each.
export function getHullPoints(root: Object3D): Float32Array[] {
  root.updateMatrixWorld(true);
  const hulls: Float32Array[] = [];

  root.traverse((object) => {
    // `isMesh`, not `instanceof`: the export script may load a second copy of three.
    if (!(object as Mesh).isMesh) return;
    const geometry = (object as Mesh).geometry.clone().applyMatrix4(object.matrixWorld);
    hulls.push(Float32Array.from(geometry.attributes.position.array));
    geometry.dispose();
  });

  return hulls;
}
