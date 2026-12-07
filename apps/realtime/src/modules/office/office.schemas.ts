import { OFFICE_PLAYER_NAME_MAX_LENGTH } from '@lime/constants';
import { z } from 'zod';
import { OFFICE_MAX_FURNITURE_ID } from './office.constants.js';

export const officeJoinOptionsSchema = z.object({
  userId: z.uuid(),
  name: z.string().trim().min(1).max(OFFICE_PLAYER_NAME_MAX_LENGTH),
});

export type OfficeJoinOptions = z.infer<typeof officeJoinOptionsSchema>;

// Move direction (normalized by the server) and aim yaw.
export const inputMessageSchema = z.object({
  x: z.number().min(-1).max(1),
  z: z.number().min(-1).max(1),
  yaw: z.number(),
});

// Clicked furniture, if any.
export const interactMessageSchema = z.object({
  id: z.int().min(0).max(OFFICE_MAX_FURNITURE_ID).optional(),
});
