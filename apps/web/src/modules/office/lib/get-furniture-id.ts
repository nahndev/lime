import type { RapierRigidBody } from '@react-three/rapier';
import type { FurnitureUserData } from '../office.types';

// Network id of a furniture body; undefined for any other body.
export const getFurnitureId = (body: RapierRigidBody) =>
  (body.userData as Partial<FurnitureUserData> | undefined)?.id;
