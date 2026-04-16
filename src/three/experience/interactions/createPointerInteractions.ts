import {
  Raycaster,
  Vector2,
  type Camera,
  type Object3D,
  type WebGLRenderer,
} from "three";

import type { InteractiveTargetDefinition } from "./types";

export type PointerInteractions = {
  destroy: () => void;
};

function toNormalizedDeviceCoordinates(
  event: PointerEvent,
  element: HTMLElement,
  pointer: Vector2,
): void {
  const rect = element.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  pointer.set(x * 2 - 1, -(y * 2 - 1));
}

function resolveInteractiveTarget(
  hitObject: Object3D,
  targets: InteractiveTargetDefinition[],
): InteractiveTargetDefinition | null {
  for (
    let current: Object3D | null = hitObject;
    current;
    current = current.parent
  ) {
    const target = targets.find(({ object }) => object === current);

    if (target) {
      return target;
    }
  }

  return null;
}

export function createPointerInteractions(
  renderer: WebGLRenderer,
  camera: Camera,
  getTargets: () => InteractiveTargetDefinition[],
): PointerInteractions {
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const element = renderer.domElement;
  let hoveredTarget: InteractiveTargetDefinition | null = null;

  const getTargetFromEvent = (
    event: PointerEvent,
  ): InteractiveTargetDefinition | null => {
    const targets = getTargets();

    if (targets.length === 0) {
      return null;
    }

    toNormalizedDeviceCoordinates(event, element, pointer);
    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObjects(
      targets.map(({ object }) => object),
      true,
    );

    return intersections[0]
      ? resolveInteractiveTarget(intersections[0].object, targets)
      : null;
  };

  const clearHoveredTarget = (): void => {
    hoveredTarget?.onPointerLeave?.();
    hoveredTarget = null;
    element.style.cursor = "default";
  };

  const updateHoveredTarget = (event: PointerEvent): void => {
    const nextTarget = getTargetFromEvent(event);

    if (nextTarget === hoveredTarget) {
      return;
    }

    hoveredTarget?.onPointerLeave?.();
    hoveredTarget = nextTarget;

    if (hoveredTarget) {
      hoveredTarget.onPointerEnter?.();
      element.style.cursor = "pointer";
      return;
    }

    element.style.cursor = "default";
  };

  const handlePointerMove = (event: PointerEvent): void => {
    updateHoveredTarget(event);
  };

  const handlePointerLeave = (): void => {
    clearHoveredTarget();
  };

  const handlePointerUp = (event: PointerEvent): void => {
    const target = getTargetFromEvent(event);
    target?.onClick?.();

    if (event.pointerType === "touch") {
      clearHoveredTarget();
    }
  };

  element.addEventListener("pointermove", handlePointerMove);
  element.addEventListener("pointerleave", handlePointerLeave);
  element.addEventListener("pointerup", handlePointerUp);

  return {
    destroy() {
      clearHoveredTarget();
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerleave", handlePointerLeave);
      element.removeEventListener("pointerup", handlePointerUp);
    },
  };
}
