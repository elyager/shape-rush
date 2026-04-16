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
  type Material,
  type Object3D,
} from "three";

import type { InteractiveTargetDefinition } from "../interactions/types";

export type UpdatableObject = Object3D & {
  tick?: (deltaSeconds: number, elapsedSeconds: number) => void;
};

export type ShapeGallery = {
  object: UpdatableObject;
  interactiveTargets: InteractiveTargetDefinition[];
  dispose: () => void;
};

type ShapeDescriptor = {
  name: string;
  createGeometry: () => BufferGeometry;
  baseColor: Color;
  rotationRate: { x: number; y: number };
};

const HOVER_COLOR = new Color(0xa78bfa);
const ACTIVE_COLOR = new Color(0x22c55e);

const COLOR_PALETTE = [
  0x7c3aed, 0x06b6d4, 0xf97316, 0xeab308, 0xef4444, 0x14b8a6, 0x8b5cf6,
  0x3b82f6, 0xec4899, 0x84cc16,
].map((hex) => new Color(hex));

const SHAPE_DESCRIPTORS: ShapeDescriptor[] = [
  {
    name: "box-1",
    createGeometry: () => new BoxGeometry(0.9, 0.9, 0.9),
    baseColor: COLOR_PALETTE[0],
    rotationRate: { x: 0.7, y: 0.9 },
  },
  {
    name: "sphere-1",
    createGeometry: () => new SphereGeometry(0.55, 32, 16),
    baseColor: COLOR_PALETTE[1],
    rotationRate: { x: 0.5, y: 0.8 },
  },
  {
    name: "cone-1",
    createGeometry: () => new ConeGeometry(0.55, 1.1, 24),
    baseColor: COLOR_PALETTE[2],
    rotationRate: { x: 0.6, y: 0.7 },
  },
  {
    name: "cylinder-1",
    createGeometry: () => new CylinderGeometry(0.45, 0.45, 1.1, 24),
    baseColor: COLOR_PALETTE[3],
    rotationRate: { x: 0.4, y: 0.9 },
  },
  {
    name: "torus-1",
    createGeometry: () => new TorusGeometry(0.45, 0.16, 16, 48),
    baseColor: COLOR_PALETTE[4],
    rotationRate: { x: 0.9, y: 0.6 },
  },
  {
    name: "knot-1",
    createGeometry: () => new TorusKnotGeometry(0.33, 0.11, 96, 12),
    baseColor: COLOR_PALETTE[5],
    rotationRate: { x: 0.8, y: 0.9 },
  },
  {
    name: "tetra-1",
    createGeometry: () => new TetrahedronGeometry(0.65),
    baseColor: COLOR_PALETTE[6],
    rotationRate: { x: 0.5, y: 1 },
  },
  {
    name: "octa-1",
    createGeometry: () => new OctahedronGeometry(0.62),
    baseColor: COLOR_PALETTE[7],
    rotationRate: { x: 0.7, y: 0.8 },
  },
  {
    name: "dodeca-1",
    createGeometry: () => new DodecahedronGeometry(0.58),
    baseColor: COLOR_PALETTE[8],
    rotationRate: { x: 0.6, y: 0.65 },
  },
  {
    name: "icosa-1",
    createGeometry: () => new IcosahedronGeometry(0.58),
    baseColor: COLOR_PALETTE[9],
    rotationRate: { x: 0.8, y: 0.75 },
  },
  {
    name: "capsule-1",
    createGeometry: () => new CapsuleGeometry(0.32, 0.8, 6, 12),
    baseColor: COLOR_PALETTE[0],
    rotationRate: { x: 0.45, y: 0.7 },
  },
  {
    name: "ring-1",
    createGeometry: () => new RingGeometry(0.22, 0.5, 32),
    baseColor: COLOR_PALETTE[1],
    rotationRate: { x: 1, y: 0.55 },
  },
  {
    name: "circle-1",
    createGeometry: () => new CircleGeometry(0.5, 32),
    baseColor: COLOR_PALETTE[2],
    rotationRate: { x: 0.2, y: 0.9 },
  },
  {
    name: "plane-1",
    createGeometry: () => new PlaneGeometry(0.95, 0.95, 4, 4),
    baseColor: COLOR_PALETTE[3],
    rotationRate: { x: 0.3, y: 0.6 },
  },
  {
    name: "box-2",
    createGeometry: () => new BoxGeometry(1.1, 0.55, 0.55),
    baseColor: COLOR_PALETTE[4],
    rotationRate: { x: 0.9, y: 0.45 },
  },
  {
    name: "sphere-2",
    createGeometry: () => new SphereGeometry(0.48, 16, 12),
    baseColor: COLOR_PALETTE[5],
    rotationRate: { x: 0.55, y: 0.95 },
  },
  {
    name: "cone-2",
    createGeometry: () => new ConeGeometry(0.45, 1.2, 5),
    baseColor: COLOR_PALETTE[6],
    rotationRate: { x: 0.75, y: 0.85 },
  },
  {
    name: "cylinder-2",
    createGeometry: () => new CylinderGeometry(0.25, 0.55, 1.1, 6),
    baseColor: COLOR_PALETTE[7],
    rotationRate: { x: 0.65, y: 0.7 },
  },
  {
    name: "torus-2",
    createGeometry: () => new TorusGeometry(0.4, 0.08, 12, 24),
    baseColor: COLOR_PALETTE[8],
    rotationRate: { x: 1, y: 1 },
  },
  {
    name: "knot-2",
    createGeometry: () => new TorusKnotGeometry(0.28, 0.09, 72, 10, 3, 5),
    baseColor: COLOR_PALETTE[9],
    rotationRate: { x: 0.8, y: 0.5 },
  },
  {
    name: "tetra-2",
    createGeometry: () => new TetrahedronGeometry(0.55, 1),
    baseColor: COLOR_PALETTE[0],
    rotationRate: { x: 0.6, y: 0.95 },
  },
  {
    name: "octa-2",
    createGeometry: () => new OctahedronGeometry(0.52, 1),
    baseColor: COLOR_PALETTE[1],
    rotationRate: { x: 0.7, y: 0.6 },
  },
  {
    name: "dodeca-2",
    createGeometry: () => new DodecahedronGeometry(0.52, 1),
    baseColor: COLOR_PALETTE[2],
    rotationRate: { x: 0.65, y: 0.8 },
  },
  {
    name: "icosa-2",
    createGeometry: () => new IcosahedronGeometry(0.52, 1),
    baseColor: COLOR_PALETTE[3],
    rotationRate: { x: 0.55, y: 0.9 },
  },
  {
    name: "capsule-2",
    createGeometry: () => new CapsuleGeometry(0.24, 0.95, 4, 8),
    baseColor: COLOR_PALETTE[4],
    rotationRate: { x: 0.45, y: 0.85 },
  },
  {
    name: "ring-2",
    createGeometry: () => new RingGeometry(0.18, 0.48, 6),
    baseColor: COLOR_PALETTE[5],
    rotationRate: { x: 0.95, y: 0.4 },
  },
  {
    name: "circle-2",
    createGeometry: () => new CircleGeometry(0.46, 5),
    baseColor: COLOR_PALETTE[6],
    rotationRate: { x: 0.35, y: 0.75 },
  },
  {
    name: "plane-2",
    createGeometry: () => new PlaneGeometry(0.8, 1.05, 1, 6),
    baseColor: COLOR_PALETTE[7],
    rotationRate: { x: 0.25, y: 0.65 },
  },
  {
    name: "box-3",
    createGeometry: () => new BoxGeometry(0.55, 1.05, 0.55),
    baseColor: COLOR_PALETTE[8],
    rotationRate: { x: 0.85, y: 0.55 },
  },
  {
    name: "sphere-3",
    createGeometry: () => new SphereGeometry(0.5, 12, 8),
    baseColor: COLOR_PALETTE[9],
    rotationRate: { x: 0.5, y: 1 },
  },
];

function createInteractiveShape(
  descriptor: ShapeDescriptor,
  index: number,
): {
  object: UpdatableObject;
  interactiveTarget: InteractiveTargetDefinition;
  geometry: BufferGeometry;
  material: Material;
} {
  const object = new Group() as UpdatableObject;
  object.name = descriptor.name;

  const geometry = descriptor.createGeometry();
  const material = new MeshStandardMaterial({
    color: descriptor.baseColor.clone(),
    metalness: 0.15,
    roughness: 0.3,
    side: 2,
  });

  const mesh = new Mesh(geometry, material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  object.add(mesh);

  const columns = 6;
  const spacingX = 2.25;
  const spacingZ = 2.1;
  const row = Math.floor(index / columns);
  const column = index % columns;
  const x = (column - (columns - 1) / 2) * spacingX;
  const z =
    (row - (Math.ceil(SHAPE_DESCRIPTORS.length / columns) - 1) / 2) * spacingZ;

  object.position.set(x, 0.2 + (index % 3) * 0.08, z);

  if (
    geometry instanceof RingGeometry ||
    geometry instanceof CircleGeometry ||
    geometry instanceof PlaneGeometry
  ) {
    mesh.rotation.x = -Math.PI * 0.35;
  }

  let isHovered = false;
  let isActive = false;

  const applyVisualState = (): void => {
    if (isActive) {
      material.color.copy(ACTIVE_COLOR);
    } else if (isHovered) {
      material.color.copy(HOVER_COLOR);
    } else {
      material.color.copy(descriptor.baseColor);
    }

    object.scale.setScalar(isHovered ? 1.08 : 1);
  };

  applyVisualState();

  object.tick = (deltaSeconds: number, elapsedSeconds: number): void => {
    mesh.rotation.x += deltaSeconds * descriptor.rotationRate.x;
    mesh.rotation.y = elapsedSeconds * descriptor.rotationRate.y;
  };

  return {
    object,
    interactiveTarget: {
      object,
      onPointerEnter: () => {
        isHovered = true;
        applyVisualState();
      },
      onPointerLeave: () => {
        isHovered = false;
        applyVisualState();
      },
      onClick: () => {
        isActive = !isActive;
        applyVisualState();
      },
    },
    geometry,
    material,
  };
}

export function createShapeGallery(): ShapeGallery {
  const gallery = new Group() as UpdatableObject;
  gallery.name = "shape-gallery";

  const interactiveTargets: InteractiveTargetDefinition[] = [];
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const shapes = SHAPE_DESCRIPTORS.map((descriptor, index) =>
    createInteractiveShape(descriptor, index),
  );

  for (const shape of shapes) {
    gallery.add(shape.object);
    interactiveTargets.push(shape.interactiveTarget);
    geometries.push(shape.geometry);
    materials.push(shape.material);
  }

  gallery.tick = (deltaSeconds: number, elapsedSeconds: number): void => {
    for (const shape of shapes) {
      shape.object.tick?.(deltaSeconds, elapsedSeconds);
    }
  };

  return {
    object: gallery,
    interactiveTargets,
    dispose() {
      for (const shape of shapes) {
        gallery.remove(shape.object);
      }

      for (const geometry of geometries) {
        geometry.dispose();
      }

      for (const material of materials) {
        material.dispose();
      }
    },
  };
}
