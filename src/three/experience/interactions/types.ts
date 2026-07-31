import type { Object3D } from "three";

export type InteractiveTargetDefinition = {
  id: string;
  label: string;
  object: Object3D;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  onClick?: () => void;
};
