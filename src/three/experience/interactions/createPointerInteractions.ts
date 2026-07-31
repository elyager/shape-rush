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
  let pointerDownPosition: { x: number; y: number } | null = null;
  let focusedIndex = -1;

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

  const focusTarget = (index: number): void => {
    const targets = getTargets();
    if (targets.length === 0) return;
    hoveredTarget?.onPointerLeave?.();
    focusedIndex = (index + targets.length) % targets.length;
    hoveredTarget = targets[focusedIndex];
    hoveredTarget.onPointerEnter?.();
    element.setAttribute(
      "aria-label",
      `3D arena. Focused shape: ${hoveredTarget.label}. Use arrow keys to browse and Enter to select.`,
    );
  };

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusTarget(focusedIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusTarget(focusedIndex - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (focusedIndex < 0) focusTarget(0);
      else getTargets()[focusedIndex]?.onClick?.();
    }
  };

  const handlePointerLeave = (): void => {
    clearHoveredTarget();
    pointerDownPosition = null;
  };

  const handlePointerDown = (event: PointerEvent): void => {
    pointerDownPosition = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent): void => {
    if (!pointerDownPosition) {
      return;
    }

    const movement = Math.hypot(
      event.clientX - pointerDownPosition.x,
      event.clientY - pointerDownPosition.y,
    );
    pointerDownPosition = null;

    if (movement <= 8) {
      const target = getTargetFromEvent(event);
      target?.onClick?.();
    }

    if (event.pointerType === "touch") {
      clearHoveredTarget();
    }
  };

  element.addEventListener("pointermove", handlePointerMove);
  element.addEventListener("pointerleave", handlePointerLeave);
  element.addEventListener("pointerdown", handlePointerDown);
  element.addEventListener("pointerup", handlePointerUp);
  element.addEventListener("keydown", handleKeyDown);

  return {
    destroy() {
      clearHoveredTarget();
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerleave", handlePointerLeave);
      element.removeEventListener("pointerdown", handlePointerDown);
      element.removeEventListener("pointerup", handlePointerUp);
      element.removeEventListener("keydown", handleKeyDown);
    },
  };
}
