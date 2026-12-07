import { ErrorCode as ColyseusErrorCode, Room, ServerError, type Client } from '@colyseus/core';
import { ErrorCode, OfficeCloseCode, OfficeMessage } from '@lime/constants';
import { getFurnitureLayout } from './get-furniture-layout.js';
import { OfficePhysics } from './office-physics.js';
import {
  MAX_STEPS_PER_TICK,
  OFFICE_MAX_CLIENTS,
  PATCH_INTERVAL_MS,
  PHYSICS_TIMESTEP,
  POSE_EPSILON,
  RECONNECTION_SECONDS,
} from './office.constants.js';
import {
  inputMessageSchema,
  interactMessageSchema,
  officeJoinOptionsSchema,
  type OfficeJoinOptions,
} from './office.schemas.js';
import { OfficeFurniture, OfficePlayer, OfficeState } from './office.state.js';

const NO_INPUT = { x: 0, z: 0 };

// Writes only real changes, so resting bodies cost no bandwidth.
const assignChanged = <T extends object>(target: T, values: Partial<Record<keyof T, number>>) => {
  for (const key of Object.keys(values) as (keyof T)[]) {
    const value = values[key] as number;
    if (Math.abs((target[key] as number) - value) > POSE_EPSILON) (target[key] as number) = value;
  }
};

// One shared office simulated here: players send their input, everyone receives the resulting state.
export class OfficeRoom extends Room<{ state: OfficeState }> {
  maxClients = OFFICE_MAX_CLIENTS;
  state = new OfficeState();
  private physics!: OfficePhysics;
  private pendingTime = 0;

  async onCreate() {
    this.physics = await OfficePhysics.create();
    getFurnitureLayout().forEach((placement, id) => {
      this.physics.addFurniture(id, placement);
      const furniture = new OfficeFurniture({ model: placement.model });
      assignChanged(furniture, this.physics.getFurniturePose(id) ?? {});
      this.state.furniture.set(String(id), furniture);
    });

    this.onMessage(OfficeMessage.INPUT, inputMessageSchema, (client, input) => {
      this.physics.setInput(client.sessionId, input);
    });
    this.onMessage(OfficeMessage.JUMP, (client) => this.physics.requestJump(client.sessionId));
    this.onMessage(OfficeMessage.INTERACT, interactMessageSchema, (client, { id }) => {
      this.physics.interact(client.sessionId, id);
    });

    this.setPatchRate(PATCH_INTERVAL_MS);
    this.setSimulationInterval((deltaMs) => this.tick(deltaMs), PHYSICS_TIMESTEP * 1000);
  }

  // The profile kept in the browser's localStorage is the identity.
  onAuth(_client: Client, options: unknown): OfficeJoinOptions {
    const result = officeJoinOptionsSchema.safeParse(options);
    if (!result.success) throw new ServerError(ColyseusErrorCode.AUTH_FAILED, ErrorCode.UNAUTHORIZED);
    return result.data;
  }

  // One character per user: a new tab replaces the previous session.
  onJoin(client: Client, _options: unknown, auth: OfficeJoinOptions) {
    this.state.players.forEach((player, sessionId) => {
      if (player.userId !== auth.userId) return;
      this.removePlayer(sessionId);
      this.kickClient(sessionId, OfficeCloseCode.REPLACED);
    });
    this.physics.addPlayer(client.sessionId);
    this.state.players.set(client.sessionId, new OfficePlayer({ userId: auth.userId, name: auth.name }));
    this.writePlayers();
  }

  // The character stops while the client may reconnect.
  async onDrop(client: Client, code?: number) {
    if (code === OfficeCloseCode.REPLACED) return;
    const player = this.state.players.get(client.sessionId);
    this.physics.setInput(client.sessionId, { ...NO_INPUT, yaw: player?.yaw ?? 0 });
    await this.allowReconnection(client, RECONNECTION_SECONDS);
  }

  onLeave(client: Client) {
    this.removePlayer(client.sessionId);
  }

  private removePlayer(sessionId: string) {
    this.physics.removePlayer(sessionId);
    this.state.players.delete(sessionId);
  }

  // Fixed physics steps for the elapsed time, then the new poses into the state.
  private tick(deltaMs: number) {
    this.pendingTime = Math.min(this.pendingTime + deltaMs / 1000, PHYSICS_TIMESTEP * MAX_STEPS_PER_TICK);
    while (this.pendingTime >= PHYSICS_TIMESTEP) {
      this.physics.step();
      this.pendingTime -= PHYSICS_TIMESTEP;
    }
    this.writePlayers();
    this.state.furniture.forEach((furniture, key) => {
      assignChanged(furniture, this.physics.getFurniturePose(Number(key)) ?? {});
    });
  }

  private writePlayers() {
    this.state.players.forEach((player, sessionId) => {
      const snapshot = this.physics.getPlayer(sessionId);
      if (!snapshot) return;
      const { x, y, z, yaw, isMoving, isJumping, heldId, holdableIds } = snapshot;
      assignChanged(player, { x, y, z, yaw });
      player.isMoving = isMoving;
      player.isJumping = isJumping;
      player.heldId = heldId ?? -1;
      if (player.holdableIds.join() !== holdableIds.join()) {
        player.holdableIds.clear();
        player.holdableIds.push(...holdableIds);
      }
    });
  }
}
