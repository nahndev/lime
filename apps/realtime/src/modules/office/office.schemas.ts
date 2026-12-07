import { OFFICE_PLAYER_NAME_MAX_LENGTH } from '@lime/constants';
import { z } from 'zod';
import { OFFICE_MAX_FURNITURE_ID } from './office.constants.js';

export const officeJoinOptionsSchema = z.object({
  userId: z.uuid(),
  name: z.string().trim().min(1).max(OFFICE_PLAYER_NAME_MAX_LENGTH),
});

export type OfficeJoinOptions = z.infer<typeof officeJoinOptionsSchema>;

export const moveMessageSchema = z.object({
  x: z.number(),
  y: z.number(),
  z: z.number(),
  yaw: z.number(),
  isMoving: z.boolean(),
  isJumping: z.boolean(),
});

const furniturePoseSchema = z.object({
  id: z.int().min(0).max(OFFICE_MAX_FURNITURE_ID),
  x: z.number(),
  y: z.number(),
  z: z.number(),
  qx: z.number(),
  qy: z.number(),
  qz: z.number(),
  qw: z.number(),
});

export type FurniturePose = z.infer<typeof furniturePoseSchema>;

export const furnitureUpdateSchema = furniturePoseSchema.extend({ isHeld: z.boolean() });

export type FurnitureUpdate = z.infer<typeof furnitureUpdateSchema>;

export const syncFurnitureMessageSchema = z.object({
  items: z.array(furnitureUpdateSchema).max(OFFICE_MAX_FURNITURE_ID + 1),
});

export const releaseFurnitureMessageSchema = furniturePoseSchema;
