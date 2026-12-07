import { Client } from '@colyseus/sdk';
import { OFFICE_ROOM_NAME } from '@lime/constants';
import type { OfficeProfile, OfficeRoom, OfficeRoomState } from '../office.types';

const DEFAULT_REALTIME_URL = 'http://localhost:2567';

const client = new Client(process.env.NEXT_PUBLIC_REALTIME_URL ?? DEFAULT_REALTIME_URL);

// Resolves once the first state is received, so `room.state` is complete.
export async function joinOfficeRoom(profile: OfficeProfile): Promise<OfficeRoom> {
  const room = await client.joinOrCreate<OfficeRoomState>(OFFICE_ROOM_NAME, profile);
  await new Promise<void>((resolve) => room.onStateChange.once(() => resolve()));
  return room;
}
