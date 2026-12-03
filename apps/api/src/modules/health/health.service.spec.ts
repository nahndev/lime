import { describe, expect, it } from 'vitest';
import { HealthService } from './health.service';

describe('HealthService', () => {
  it('reports ok', () => {
    expect(new HealthService().check()).toEqual({ status: 'ok' });
  });
});
