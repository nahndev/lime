import { BoxGeometry, Group, Mesh, PlaneGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { getMapColliders } from './get-map-colliders';

const expectTuple = (actual: number[], expected: number[]) =>
  actual.forEach((value, index) => expect(value).toBeCloseTo(expected[index]));

describe('getMapColliders', () => {
  it('builds a world-aligned cuboid for a floor plane turned -90° about X', () => {
    const map = new Group();
    const floor = new Mesh(new PlaneGeometry(10, 4));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(1, 0, -2);
    map.add(floor);

    const [collider] = getMapColliders(map);

    expectTuple(collider.halfExtents, [5, 0.02, 2]);
    expectTuple(collider.position, [1, 0, -2]);
    expect(collider.rotation).toEqual([0, 0, 0]);
  });

  it('keeps the rotation of a wall turned by 45°', () => {
    const map = new Group();
    const wall = new Mesh(new BoxGeometry(4, 2, 0.2));
    wall.rotation.y = Math.PI / 4;
    map.add(wall);

    const [collider] = getMapColliders(map);

    expectTuple(collider.halfExtents, [2, 1, 0.1]);
    expectTuple(collider.rotation, [0, Math.PI / 4, 0]);
  });

  it('adds a ground slab under the whole map', () => {
    const map = new Group();
    map.add(new Mesh(new BoxGeometry(4, 2, 6)));

    const colliders = getMapColliders(map);
    const slab = colliders[colliders.length - 1];

    expect(colliders).toHaveLength(2);
    expectTuple(slab.halfExtents, [3, 0.5, 4]);
    expectTuple(slab.position, [0, -1.5, 0]);
  });
});
