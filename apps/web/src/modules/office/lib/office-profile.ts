import { OFFICE_PLAYER_NAME_MAX_LENGTH } from '@lime/constants';
import { z } from 'zod';
import type { OfficeProfile } from '../office.types';

export const officeNameSchema = z.string().trim().min(1).max(OFFICE_PLAYER_NAME_MAX_LENGTH);

const officeProfileSchema = z.object({ userId: z.uuid(), name: officeNameSchema });

// The stored profile, or null when missing or invalid.
export function parseOfficeProfile(value: string): OfficeProfile | null {
  try {
    const result = officeProfileSchema.safeParse(JSON.parse(value));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function createOfficeProfile(name: string, userId = crypto.randomUUID()): OfficeProfile {
  return { userId, name: officeNameSchema.parse(name) };
}
