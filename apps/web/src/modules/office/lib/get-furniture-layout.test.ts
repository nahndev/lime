import { describe, expect, it } from 'vitest';
import { FurnitureModel, TABLE_CHAIR_DISTANCE } from '../office.constants';
import { getFurnitureLayout } from './get-furniture-layout';

describe('getFurnitureLayout', () => {
  const layout = getFurnitureLayout();
  const count = (model: FurnitureModel) => layout.filter((item) => item.model === model).length;

  it('places the furniture of the floor plan', () => {
    expect(count(FurnitureModel.TABLE)).toBe(4);
    expect(count(FurnitureModel.SMALL_TABLE)).toBe(1);
    expect(count(FurnitureModel.CAFE_COUNTER)).toBe(1);
    // 3 tables with 3 + 3 seats, `Bàn 1` with 4 + 4, the small table with 1.
    expect(count(FurnitureModel.CHAIR)).toBe(27);
  });

  it('turns row A chairs towards +Z and row B chairs towards -Z', () => {
    const [table, rowA, rowB] = layout;
    expect(rowA.position[2]).toBeCloseTo(table.position[2] - TABLE_CHAIR_DISTANCE);
    expect(rowA.yaw).toBe(0);
    expect(rowB.position[2]).toBeCloseTo(table.position[2] + TABLE_CHAIR_DISTANCE);
    expect(rowB.yaw).toBe(Math.PI);
  });

  it('puts everything on the floor', () => {
    expect(layout.every(({ position }) => position[1] === 0)).toBe(true);
  });
});
