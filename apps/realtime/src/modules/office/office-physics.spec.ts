import { OfficeFurnitureModel } from '@lime/constants';
import { beforeEach, describe, expect, it } from 'vitest';
import { OfficePhysics } from './office-physics.js';
import {
  CHARACTER_SPAWN,
  CHARACTER_SPEED,
  HOLD_LIFT,
  PHYSICS_TIMESTEP,
  THROW_WINDUP_TIME,
} from './office.constants.js';

const PLAYER = 'alice';
// Right of the spawn (+X): open floor, away from the cafe counter.
const AHEAD = 0.8;

const steps = (physics: OfficePhysics, seconds: number) => {
  for (let index = 0; index < Math.round(seconds / PHYSICS_TIMESTEP); index++) physics.step();
};

describe('OfficePhysics', () => {
  let physics: OfficePhysics;

  beforeEach(async () => {
    physics = await OfficePhysics.create();
    physics.addPlayer(PLAYER, CHARACTER_SPAWN);
    steps(physics, 0.5);
  });

  const player = () => physics.getPlayer(PLAYER)!;
  const placeAhead = (id: number, model: OfficeFurnitureModel) => {
    const { x, z } = player();
    physics.addFurniture(id, { model, x: x + AHEAD, z, yaw: Math.PI / 2 });
    steps(physics, 0.2);
  };

  it('lands the player on the floor', () => {
    expect(player().y).toBeCloseTo(0, 1);
    expect(player().isMoving).toBe(false);
  });

  it('walks along the input at the character speed', () => {
    const start = player().x;
    physics.setInput(PLAYER, { x: -1, z: 0, yaw: 0 });
    steps(physics, 0.5);
    physics.setInput(PLAYER, { x: 0, z: 0, yaw: 0 });

    expect(start - player().x).toBeGreaterThan(CHARACTER_SPEED * 0.3);
    expect(start - player().x).toBeLessThan(CHARACTER_SPEED * 0.5 + 0.01);
  });

  it('normalizes a diagonal input', () => {
    const start = player();
    physics.setInput(PLAYER, { x: 1, z: 1, yaw: 0 });
    steps(physics, 1);
    const end = player();
    expect(Math.hypot(end.x - start.x, end.z - start.z)).toBeLessThan(CHARACTER_SPEED + 0.01);
  });

  it('jumps only from the ground', () => {
    physics.requestJump(PLAYER);
    steps(physics, 0.2);
    expect(player().isJumping).toBe(true);
    expect(player().y).toBeGreaterThan(0.4);

    steps(physics, 1.5);
    expect(player().isJumping).toBe(false);
    expect(player().y).toBeCloseTo(0, 1);
  });

  it('holds a light piece in the zone, then throws it toward the aim', () => {
    placeAhead(0, OfficeFurnitureModel.CHAIR);
    expect(player().holdableIds).toEqual([0]);

    physics.setInput(PLAYER, { x: 0, z: 0, yaw: Math.PI / 2 });
    physics.interact(PLAYER);
    steps(physics, 0.5);
    expect(player().heldId).toBe(0);
    expect(player().holdableIds).toEqual([]);
    expect(physics.getFurniturePose(0)!.y).toBeCloseTo(HOLD_LIFT, 1);

    physics.interact(PLAYER);
    steps(physics, THROW_WINDUP_TIME + 0.3);
    expect(player().heldId).toBeNull();
    expect(physics.getFurniturePose(0)!.x).toBeGreaterThan(player().x + 1);
  });

  it('picks the clicked piece when it is in the zone', () => {
    placeAhead(0, OfficeFurnitureModel.CHAIR);
    const { x, z } = player();
    physics.addFurniture(1, { model: OfficeFurnitureModel.CHAIR, x, z: z - AHEAD, yaw: 0 });
    steps(physics, 0.2);

    physics.interact(PLAYER, 1);
    expect(player().heldId).toBe(1);
  });

  it('cannot lift furniture heavier than the player', () => {
    placeAhead(0, OfficeFurnitureModel.TABLE);
    expect(physics.isHoldable(0)).toBe(false);
    physics.interact(PLAYER);
    expect(player().heldId).toBeNull();
  });

  it('pushes a light chair but not the cafe counter', async () => {
    placeAhead(0, OfficeFurnitureModel.CHAIR);
    const chairStart = physics.getFurniturePose(0)!.x;
    physics.setInput(PLAYER, { x: 1, z: 0, yaw: Math.PI / 2 });
    steps(physics, 1);
    expect(physics.getFurniturePose(0)!.x - chairStart).toBeGreaterThan(0.5);

    const other = await OfficePhysics.create();
    other.addPlayer(PLAYER, CHARACTER_SPAWN);
    steps(other, 0.5);
    const { x, z } = other.getPlayer(PLAYER)!;
    other.addFurniture(0, { model: OfficeFurnitureModel.CAFE_COUNTER, x: x + AHEAD + 0.2, z, yaw: Math.PI / 2 });
    steps(other, 0.2);
    const counterStart = other.getFurniturePose(0)!.x;
    other.setInput(PLAYER, { x: 1, z: 0, yaw: Math.PI / 2 });
    steps(other, 1);
    expect(other.getFurniturePose(0)!.x - counterStart).toBeLessThan(0.05);
  });

  it('drops the held piece when the player leaves', () => {
    placeAhead(0, OfficeFurnitureModel.CHAIR);
    physics.interact(PLAYER);
    steps(physics, 0.3);
    physics.removePlayer(PLAYER);
    steps(physics, 1);

    expect(physics.getPlayer(PLAYER)).toBeUndefined();
    expect(physics.getFurniturePose(0)!.y).toBeLessThan(0.05);
  });
});
