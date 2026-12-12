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
  Vector3,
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

export type ShapeExplosionOrigin = {
  position: Vector3;
  color: Color;
};

export type ShapeGallery = {
  object: UpdatableObject;
  interactiveTargets: InteractiveTargetDefinition[];
  setHintTarget: (id: string | null) => void;
  showFeedback: (
    id: string,
    result: SelectionResult,
  ) => ShapeExplosionOrigin | null;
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
  let shatterRemaining = 0;
  let respawnProgress = 1;
  let baseY = 0.2;
  const bobPhase = (definition.id.charCodeAt(0) * 1.37 + definition.color) % 6.28;

  const applyVisualState = (elapsedSeconds = 0): void => {
    if (shatterRemaining > 0) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    if (feedback === "correct") material.color.copy(CORRECT_COLOR);
    else if (feedback === "wrong") material.color.copy(WRONG_COLOR);
    else if (isHovered) material.color.copy(HOVER_COLOR);
    else material.color.copy(baseColor);

    const pulse = isHinted ? 1 + Math.sin(elapsedSeconds * 10) * 0.1 : 1;
    const feedbackScale =
      feedback === "correct" ? 1.22 : feedback === "wrong" ? 0.86 : 1;

    // Snappy elastic pop-in after exploding
    let respawnScale = 1;
    if (respawnProgress < 1) {
      const t = respawnProgress;
      const overshoot = 1.70158;
      const u = t - 1;
      respawnScale = Math.max(
        0.01,
        1 + (overshoot + 1) * u * u * u + overshoot * u * u,
      );
    }

    object.scale.setScalar(
      (isHovered ? 1.12 : 1) * pulse * feedbackScale * respawnScale,
    );
    material.emissive.copy(
      isHinted ? baseColor : isHovered ? baseColor : BLACK,
    );
    material.emissiveIntensity = isHinted ? 0.65 : isHovered ? 0.22 : 0;
    object.rotation.z =
      feedback === "wrong" ? Math.sin(elapsedSeconds * 55) * 0.14 : 0;
    object.position.y = baseY + Math.sin(elapsedSeconds * 2.1 + bobPhase) * 0.09;
  };

  object.tick = (deltaSeconds: number, elapsedSeconds: number): void => {
    mesh.rotation.x += deltaSeconds * definition.rotation.x;
    mesh.rotation.y = elapsedSeconds * definition.rotation.y;
    if (shatterRemaining > 0) {
      shatterRemaining -= deltaSeconds;
      if (shatterRemaining <= 0) {
        shatterRemaining = 0;
        respawnProgress = 0;
      }
    } else if (respawnProgress < 1) {
      respawnProgress = Math.min(1, respawnProgress + deltaSeconds * 3.2);
    }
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
    baseColor,
    setBaseY(y: number) {
      baseY = y;
    },
    setHinted(value: boolean) {
      isHinted = value;
    },
    showFeedback(result: SelectionResult): ShapeExplosionOrigin {
      feedback = result;
      feedbackRemaining = 0.65;
      if (result === "correct") {
        shatterRemaining = 0.45;
        respawnProgress = 0;
      }
      const position = new Vector3();
      object.getWorldPosition(position);
      return { position, color: baseColor.clone() };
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
      const y = 0.2 + (slot % 3) * 0.08;
      shape.setBaseY(y);
      shape.object.position.set(
        (column - 2.5) * 2.25,
        y,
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
      return (
        shapes.find(({ object }) => object.name === id)?.showFeedback(result) ??
        null
      );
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
