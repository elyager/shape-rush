import type { Object3D } from "three";

export type InteractiveTargetDefinition = {
  object: Object3D;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onClick?: () => void;
};
