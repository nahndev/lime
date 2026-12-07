import { boot, type ColyseusTestServer } from '@colyseus/testing';
import { OFFICE_ROOM_NAME, OfficeCloseCode, OfficeMessage } from '@lime/constants';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createServer } from '../../server.js';
import { getFurnitureLayout } from './get-furniture-layout.js';
import type { OfficeRoom } from './office.room.js';

const profile = (name = 'Lime') => ({ userId: randomUUID(), name });
const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

describe('OfficeRoom', () => {
  let colyseus: ColyseusTestServer;
  let room: OfficeRoom;

  beforeAll(async () => {
    colyseus = await boot(createServer());
  });
  afterAll(() => colyseus.shutdown());
  beforeEach(async () => {
    await colyseus.cleanup();
    room = await colyseus.createRoom<OfficeRoom>(OFFICE_ROOM_NAME);
  });

  it('builds the furniture of the floor plan', () => {
    const layout = getFurnitureLayout();
    expect(room.state.furniture.size).toBe(layout.length);
    expect(room.state.furniture.get('0')?.model).toBe(layout[0].model);
  });

  it('rejects a join without a valid profile', async () => {
    await expect(colyseus.connectTo(room, { userId: 'nope', name: '' })).rejects.toThrow();
    expect(room.state.players.size).toBe(0);
  });

  it('adds a player per session and removes it on leave', async () => {
    const alice = await colyseus.connectTo(room, profile('Alice'));
    const bob = await colyseus.connectTo(room, profile('Bob'));
    expect([...room.state.players.values()].map(({ name }) => name).sort()).toEqual(['Alice', 'Bob']);

    await bob.leave();
    await room.waitForNextPatch();
    expect(room.state.players.has(bob.sessionId)).toBe(false);
    expect(room.state.players.has(alice.sessionId)).toBe(true);
  });

  it('replaces the previous session of the same user', async () => {
    const user = profile();
    const first = await colyseus.connectTo(room, user);
    const left = new Promise<number>((resolve) => first.onLeave((code) => resolve(code)));
    const second = await colyseus.connectTo(room, user);

    expect(await left).toBe(OfficeCloseCode.REPLACED);
    await room.waitForNextPatch();
    expect([...room.state.players.keys()]).toEqual([second.sessionId]);
  });

  it('moves the player from its input and syncs the pose to every client', async () => {
    const alice = await colyseus.connectTo(room, profile('Alice'));
    const bob = await colyseus.connectTo(room, profile('Bob'));
    await wait(300);
    const start = room.state.players.get(alice.sessionId)!.x;

    alice.send(OfficeMessage.INPUT, { x: 1, z: 0, yaw: Math.PI / 2 });
    await wait(400);
    const player = room.state.players.get(alice.sessionId)!;
    expect(player.x - start).toBeGreaterThan(0.5);
    expect(player.isMoving).toBe(true);

    await bob.waitForNextPatch();
    expect(bob.state.players.get(alice.sessionId)?.x).toBeCloseTo(player.x, 0);
  });

  it('ignores an input out of range', async () => {
    const alice = await colyseus.connectTo(room, profile());
    await wait(300);
    const start = room.state.players.get(alice.sessionId)!.x;

    alice.send(OfficeMessage.INPUT, { x: 50, z: 0, yaw: 0 });
    await wait(300);
    expect(room.state.players.get(alice.sessionId)!.x).toBeCloseTo(start, 1);
  });
});
