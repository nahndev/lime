import { OfficeFurnitureModel } from '@lime/constants';
import {
  CAFE_COUNTER_POSITION,
  SMALL_TABLE_CHAIR_DISTANCE,
  SMALL_TABLE_POSITION,
  TABLE_CHAIR_DISTANCE,
  TABLE_LAYOUT,
} from './office.constants.js';

export type FurniturePlacement = {
  model: OfficeFurnitureModel;
  x: number;
  z: number;
  yaw: number;
};

const place = (model: OfficeFurnitureModel, x: number, z: number, yaw = 0): FurniturePlacement => ({
  model,
  x,
  z,
  yaw,
});

// Every piece of furniture of the floor plan, on the floor; chairs face their table.
export function getFurnitureLayout(): FurniturePlacement[] {
  const tables = TABLE_LAYOUT.flatMap(({ position: [x, z], chairOffsets }) => [
    place(OfficeFurnitureModel.TABLE, x, z),
    ...chairOffsets.flatMap((offset) => [
      place(OfficeFurnitureModel.CHAIR, x + offset, z - TABLE_CHAIR_DISTANCE),
      place(OfficeFurnitureModel.CHAIR, x + offset, z + TABLE_CHAIR_DISTANCE, Math.PI),
    ]),
  ]);
  const [smallTableX, smallTableZ] = SMALL_TABLE_POSITION;

  return [
    ...tables,
    place(OfficeFurnitureModel.SMALL_TABLE, smallTableX, smallTableZ),
    place(OfficeFurnitureModel.CHAIR, smallTableX - SMALL_TABLE_CHAIR_DISTANCE, smallTableZ, Math.PI / 2),
    place(OfficeFurnitureModel.CAFE_COUNTER, ...CAFE_COUNTER_POSITION),
  ];
}
