'use client';

import { useLocalStorage } from 'usehooks-ts';
import { createOfficeProfile, parseOfficeProfile } from '../lib/office-profile';
import { PROFILE_STORAGE_KEY } from '../office.constants';
import type { OfficeProfile } from '../office.types';

// The player's identity, kept in localStorage; renaming keeps the same user id.
export function useOfficeProfile() {
  const [profile, setProfile] = useLocalStorage<OfficeProfile | null>(PROFILE_STORAGE_KEY, null, {
    deserializer: parseOfficeProfile,
  });

  const saveName = (name: string) => setProfile(createOfficeProfile(name, profile?.userId));

  return { profile, saveName };
}
