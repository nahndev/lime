import {
  CAFE_COUNTER_POSITION,
  FurnitureModel,
  SMALL_TABLE_CHAIR_DISTANCE,
  SMALL_TABLE_POSITION,
  TABLE_CHAIR_DISTANCE,
  TABLE_LAYOUT,
} from '../office.constants';

export type FurniturePlacement = {
  model: FurnitureModel;
  position: [number, number, number];
  yaw: number;
};

const place = (model: FurnitureModel, x: number, z: number, yaw = 0): FurniturePlacement => ({
  model,
  position: [x, 0, z],
  yaw,
});

// Every piece of furniture of the floor plan; chairs face their table.
export function getFurnitureLayout(): FurniturePlacement[] {
  const tables = TABLE_LAYOUT.flatMap(({ position: [x, z], chairOffsets }) => [
    place(FurnitureModel.TABLE, x, z),
    ...chairOffsets.flatMap((offset) => [
      place(FurnitureModel.CHAIR, x + offset, z - TABLE_CHAIR_DISTANCE),
      place(FurnitureModel.CHAIR, x + offset, z + TABLE_CHAIR_DISTANCE, Math.PI),
    ]),
  ]);
  const [smallTableX, smallTableZ] = SMALL_TABLE_POSITION;

  return [
    ...tables,
    place(FurnitureModel.SMALL_TABLE, smallTableX, smallTableZ),
    place(
      FurnitureModel.CHAIR,
      smallTableX - SMALL_TABLE_CHAIR_DISTANCE,
      smallTableZ,
      Math.PI / 2,
    ),
    place(FurnitureModel.CAFE_COUNTER, ...CAFE_COUNTER_POSITION),
  ];
}
