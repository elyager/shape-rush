import {
  BoxGeometry,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  RingGeometry,
  SphereGeometry,
  TetrahedronGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  type BufferGeometry,
  type Object3D,
} from "three";

import { createSeededRandom } from "../../../game/random";
import { SHAPE_CATALOG, type GeometrySpec } from "../../../game/shapeCatalog";
import type { SelectionResult } from "../../../game/types";
import type { InteractiveTargetDefinition } from "../interactions/types";

export type UpdatableObject = Object3D & {
  tick?: (deltaSeconds: number, elapsedSeconds: number) => void;
};

export type ShapeGallery = {
  object: UpdatableObject;
  interactiveTargets: InteractiveTargetDefinition[];
  setHintTarget: (id: string | null) => void;
  showFeedback: (id: string, result: SelectionResult) => void;
  arrange: (seed: number) => void;
  dispose: () => void;
};

const HOVER_COLOR = new Color(0xa78bfa);
const CORRECT_COLOR = new Color(0x22c55e);
const WRONG_COLOR = new Color(0xfb7185);
const BLACK = new Color(0x000000);

function createGeometry(spec: GeometrySpec): BufferGeometry {
  switch (spec.type) {
    case "box":
      return new BoxGeometry(...spec.args);
    case "sphere":
      return new SphereGeometry(...spec.args);
    case "cone":
      return new ConeGeometry(...spec.args);
    case "cylinder":
      return new CylinderGeometry(...spec.args);
    case "torus":
      return new TorusGeometry(...spec.args);
    case "knot":
      return new TorusKnotGeometry(...spec.args);
    case "tetra":
      return new TetrahedronGeometry(...spec.args);
    case "octa":
      return new OctahedronGeometry(...spec.args);
    case "dodeca":
      return new DodecahedronGeometry(...spec.args);
    case "icosa":
      return new IcosahedronGeometry(...spec.args);
    case "capsule":
      return new CapsuleGeometry(...spec.args);
    case "ring":
      return new RingGeometry(...spec.args);
    case "circle":
      return new CircleGeometry(...spec.args);
    case "plane":
      return new PlaneGeometry(...spec.args);
  }
}

function createInteractiveShape(
  definition: (typeof SHAPE_CATALOG)[number],
  onSelect: (shapeId: string) => void,
) {
  const object = new Group() as UpdatableObject;
  object.name = definition.id;
  const geometry = createGeometry(definition.geometry);
  const baseColor = new Color(definition.color);
  const material = new MeshStandardMaterial({
    color: baseColor.clone(),
    emissive: 0x000000,
    metalness: 0.15,
    roughness: 0.3,
    side: 2,
  });
  const mesh = new Mesh(geometry, material);
  object.add(mesh);

  if (["ring", "circle", "plane"].includes(definition.geometry.type)) {
    mesh.rotation.x = -Math.PI * 0.35;
  }

  let isHovered = false;
  let isHinted = false;
  let feedback: SelectionResult | null = null;
  let feedbackRemaining = 0;

  const applyVisualState = (elapsedSeconds = 0): void => {
    if (feedback === "correct") material.color.copy(CORRECT_COLOR);
    else if (feedback === "wrong") material.color.copy(WRONG_COLOR);
    else if (isHovered) material.color.copy(HOVER_COLOR);
    else material.color.copy(baseColor);

    const pulse = isHinted ? 1 + Math.sin(elapsedSeconds * 8) * 0.06 : 1;
    const feedbackScale =
      feedback === "correct" ? 1.22 : feedback === "wrong" ? 0.92 : 1;
    object.scale.setScalar((isHovered ? 1.08 : 1) * pulse * feedbackScale);
    material.emissive.copy(isHinted ? baseColor : BLACK);
    material.emissiveIntensity = isHinted ? 0.45 : 0;
    object.rotation.z =
      feedback === "wrong" ? Math.sin(elapsedSeconds * 45) * 0.08 : 0;
  };

  object.tick = (deltaSeconds: number, elapsedSeconds: number): void => {
    mesh.rotation.x += deltaSeconds * definition.rotation.x;
    mesh.rotation.y = elapsedSeconds * definition.rotation.y;
    if (feedbackRemaining > 0) {
      feedbackRemaining -= deltaSeconds;
      if (feedbackRemaining <= 0) feedback = null;
    }
    applyVisualState(elapsedSeconds);
  };

  return {
    object,
    geometry,
    material,
    setHinted(value: boolean) {
      isHinted = value;
    },
    showFeedback(result: SelectionResult) {
      feedback = result;
      feedbackRemaining = 0.65;
    },
    interactiveTarget: {
      id: definition.id,
      label: definition.label,
      object,
      onPointerEnter: () => {
        isHovered = true;
      },
      onPointerLeave: () => {
        isHovered = false;
      },
      onClick: () => onSelect(definition.id),
    } satisfies InteractiveTargetDefinition,
  };
}

export function createShapeGallery(
  onSelect: (shapeId: string) => void = () => undefined,
): ShapeGallery {
  const gallery = new Group() as UpdatableObject;
  gallery.name = "shape-gallery";
  const shapes = SHAPE_CATALOG.map((definition) =>
    createInteractiveShape(definition, onSelect),
  );

  for (const shape of shapes) gallery.add(shape.object);

  const arrange = (seed: number): void => {
    const random = createSeededRandom(seed || 1);
    const slots = shapes.map((_, index) => index);
    for (let index = slots.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [slots[index], slots[swapIndex]] = [slots[swapIndex], slots[index]];
    }

    shapes.forEach((shape, shapeIndex) => {
      const slot = slots[shapeIndex];
      const row = Math.floor(slot / 6);
      const column = slot % 6;
      shape.object.position.set(
        (column - 2.5) * 2.25,
        0.2 + (slot % 3) * 0.08,
        (row - 2) * 2.1,
      );
    });
  };

  arrange(1);
  gallery.tick = (deltaSeconds, elapsedSeconds) => {
    for (const shape of shapes)
      shape.object.tick?.(deltaSeconds, elapsedSeconds);
  };

  return {
    object: gallery,
    interactiveTargets: shapes.map(
      ({ interactiveTarget }) => interactiveTarget,
    ),
    setHintTarget(id) {
      for (const shape of shapes) shape.setHinted(shape.object.name === id);
    },
    showFeedback(id, result) {
      shapes.find(({ object }) => object.name === id)?.showFeedback(result);
    },
    arrange,
    dispose() {
      for (const shape of shapes) {
        gallery.remove(shape.object);
        shape.geometry.dispose();
        shape.material.dispose();
      }
    },
  };
}
