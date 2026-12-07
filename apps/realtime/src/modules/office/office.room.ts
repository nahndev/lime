import { ErrorCode as ColyseusErrorCode, Room, ServerError, type Client } from '@colyseus/core';
import { ErrorCode, OfficeCloseCode, OfficeMessage } from '@lime/constants';
import { canClaimFurniture } from './can-claim-furniture.js';
import { OFFICE_MAX_CLIENTS, RECONNECTION_SECONDS } from './office.constants.js';
import {
  furnitureUpdateSchema,
  moveMessageSchema,
  officeJoinOptionsSchema,
  releaseFurnitureMessageSchema,
  syncFurnitureMessageSchema,
  type FurniturePose,
  type OfficeJoinOptions,
} from './office.schemas.js';
import { OfficeFurniture, OfficePlayer, OfficeState } from './office.state.js';

const applyPose = (furniture: OfficeFurniture, { x, y, z, qx, qy, qz, qw }: FurniturePose) => {
  Object.assign(furniture, { x, y, z, qx, qy, qz, qw });
};

// One shared office: players report their own movement, furniture is simulated by its owner.
export class OfficeRoom extends Room<{ state: OfficeState }> {
  maxClients = OFFICE_MAX_CLIENTS;
  state = new OfficeState();

  onCreate() {
    this.onMessage(OfficeMessage.MOVE, moveMessageSchema, (client, message) => {
      const player = this.state.players.get(client.sessionId);
      if (player) Object.assign(player, message);
    });

    this.onMessage(OfficeMessage.CLAIM_FURNITURE, furnitureUpdateSchema, (client, message) => {
      const key = String(message.id);
      const current = this.state.furniture.get(key);
      if (!canClaimFurniture(current, client.sessionId, message.isHeld)) return;

      const furniture = current ?? new OfficeFurniture();
      applyPose(furniture, message);
      furniture.ownerId = client.sessionId;
      furniture.isHeld = message.isHeld;
      if (!current) this.state.furniture.set(key, furniture);
    });

    this.onMessage(OfficeMessage.SYNC_FURNITURE, syncFurnitureMessageSchema, (client, { items }) => {
      for (const item of items) {
        const furniture = this.state.furniture.get(String(item.id));
        if (furniture?.ownerId !== client.sessionId) continue;
        applyPose(furniture, item);
        furniture.isHeld = item.isHeld;
      }
    });

    this.onMessage(OfficeMessage.RELEASE_FURNITURE, releaseFurnitureMessageSchema, (client, message) => {
      const furniture = this.state.furniture.get(String(message.id));
      if (furniture?.ownerId !== client.sessionId) return;
      applyPose(furniture, message);
      furniture.ownerId = '';
      furniture.isHeld = false;
    });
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
    this.state.players.set(client.sessionId, new OfficePlayer({ userId: auth.userId, name: auth.name }));
  }

  async onDrop(client: Client, code?: number) {
    if (code === OfficeCloseCode.REPLACED) return;
    await this.allowReconnection(client, RECONNECTION_SECONDS);
  }

  onLeave(client: Client) {
    this.removePlayer(client.sessionId);
  }

  // Furniture left by the player stays where it is, free for anyone.
  private removePlayer(sessionId: string) {
    this.state.players.delete(sessionId);
    this.state.furniture.forEach((furniture) => {
      if (furniture.ownerId !== sessionId) return;
      furniture.ownerId = '';
      furniture.isHeld = false;
    });
  }
}
