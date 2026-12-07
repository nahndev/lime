import { boot, type ColyseusTestServer } from '@colyseus/testing';
import { OFFICE_ROOM_NAME, OfficeCloseCode, OfficeMessage } from '@lime/constants';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createServer } from '../../server.js';
import type { OfficeRoom } from './office.room.js';

const POSE = { x: 1, y: 0.5, z: -2, qx: 0, qy: 0, qz: 0, qw: 1 };
const profile = (name = 'Lime') => ({ userId: randomUUID(), name });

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

  it('updates the sender only on move', async () => {
    const alice = await colyseus.connectTo(room, profile());
    alice.send(OfficeMessage.MOVE, { x: 2, y: 1, z: 3, yaw: 0.5, isMoving: true, isJumping: false });
    await room.waitForMessage(OfficeMessage.MOVE);

    expect(room.state.players.get(alice.sessionId)).toMatchObject({ x: 2, y: 1, z: 3, isMoving: true });
  });

  it('gives furniture to one owner at a time', async () => {
    const alice = await colyseus.connectTo(room, profile());
    const bob = await colyseus.connectTo(room, profile());

    alice.send(OfficeMessage.CLAIM_FURNITURE, { id: 3, isHeld: true, ...POSE });
    await room.waitForMessage(OfficeMessage.CLAIM_FURNITURE);
    bob.send(OfficeMessage.CLAIM_FURNITURE, { id: 3, isHeld: true, ...POSE, x: 9 });
    await room.waitForMessage(OfficeMessage.CLAIM_FURNITURE);
    bob.send(OfficeMessage.SYNC_FURNITURE, { items: [{ id: 3, isHeld: false, ...POSE, x: 9 }] });
    await room.waitForMessage(OfficeMessage.SYNC_FURNITURE);

    expect(room.state.furniture.get('3')).toMatchObject({ ownerId: alice.sessionId, isHeld: true, x: 1 });

    alice.send(OfficeMessage.RELEASE_FURNITURE, { id: 3, ...POSE, x: 4 });
    await room.waitForMessage(OfficeMessage.RELEASE_FURNITURE);
    expect(room.state.furniture.get('3')).toMatchObject({ ownerId: '', isHeld: false, x: 4 });

    bob.send(OfficeMessage.CLAIM_FURNITURE, { id: 3, isHeld: false, ...POSE });
    await room.waitForMessage(OfficeMessage.CLAIM_FURNITURE);
    expect(room.state.furniture.get('3')?.ownerId).toBe(bob.sessionId);
  });

  it('frees the furniture of a player who leaves', async () => {
    const alice = await colyseus.connectTo(room, profile());
    // Keeps the room from being disposed once Alice leaves.
    await colyseus.connectTo(room, profile());
    alice.send(OfficeMessage.CLAIM_FURNITURE, { id: 0, isHeld: true, ...POSE });
    await room.waitForMessage(OfficeMessage.CLAIM_FURNITURE);

    await alice.leave();
    await room.waitForNextPatch();
    expect(room.state.furniture.get('0')).toMatchObject({ ownerId: '', isHeld: false, x: 1 });
  });
});
