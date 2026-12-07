import { OfficeFurnitureModel } from '@lime/constants';
import { describe, expect, it } from 'vitest';
import { getFurnitureLayout } from './get-furniture-layout.js';
import { TABLE_CHAIR_DISTANCE } from './office.constants.js';

describe('getFurnitureLayout', () => {
  const layout = getFurnitureLayout();
  const count = (model: OfficeFurnitureModel) => layout.filter((item) => item.model === model).length;

  it('places the furniture of the floor plan', () => {
    expect(count(OfficeFurnitureModel.TABLE)).toBe(4);
    expect(count(OfficeFurnitureModel.SMALL_TABLE)).toBe(1);
    expect(count(OfficeFurnitureModel.CAFE_COUNTER)).toBe(1);
    // 3 tables with 3 + 3 seats, `Bàn 1` with 4 + 4, the small table with 1.
    expect(count(OfficeFurnitureModel.CHAIR)).toBe(27);
  });

  it('turns row A chairs towards +Z and row B chairs towards -Z', () => {
    const [table, rowA, rowB] = layout;
    expect(rowA.z).toBeCloseTo(table.z - TABLE_CHAIR_DISTANCE);
    expect(rowA.yaw).toBe(0);
    expect(rowB.z).toBeCloseTo(table.z + TABLE_CHAIR_DISTANCE);
    expect(rowB.yaw).toBe(Math.PI);
  });
});
