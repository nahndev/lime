import { describe, expect, it } from 'vitest';
import { createOfficeProfile, parseOfficeProfile } from './office-profile';

const USER_ID = '7f0c2a51-5d4e-4f1a-9a33-2b8f6c1d0e94';

describe('parseOfficeProfile', () => {
  it('reads a stored profile', () => {
    expect(parseOfficeProfile(JSON.stringify({ userId: USER_ID, name: 'Lime' }))).toEqual({
      userId: USER_ID,
      name: 'Lime',
    });
  });

  it('returns null for invalid JSON or shape', () => {
    expect(parseOfficeProfile('{')).toBeNull();
    expect(parseOfficeProfile(JSON.stringify({ userId: 'x', name: 'Lime' }))).toBeNull();
    expect(parseOfficeProfile(JSON.stringify({ userId: USER_ID, name: '  ' }))).toBeNull();
  });
});

describe('createOfficeProfile', () => {
  it('trims the name and keeps the given id', () => {
    expect(createOfficeProfile('  Lime ', USER_ID)).toEqual({ userId: USER_ID, name: 'Lime' });
  });

  it('generates a uuid', () => {
    expect(createOfficeProfile('Lime').userId).toMatch(/^[0-9a-f-]{36}$/);
  });
});
