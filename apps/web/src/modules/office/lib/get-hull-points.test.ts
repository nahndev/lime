import { BoxGeometry, Group, Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { getHullPoints } from './get-hull-points';

describe('getHullPoints', () => {
  it('returns one point array per mesh, in the root space', () => {
    const root = new Group();
    const top = new Mesh(new BoxGeometry(2, 2, 2));
    top.position.set(0, 5, 0);
    root.add(top, new Mesh(new BoxGeometry(1, 1, 1)));

    const [topPoints, basePoints] = getHullPoints(root);
    const topYs = topPoints.filter((_, index) => index % 3 === 1);

    expect(Math.min(...topYs)).toBe(4);
    expect(Math.max(...topYs)).toBe(6);
    expect(Math.max(...basePoints)).toBe(0.5);
  });
});
