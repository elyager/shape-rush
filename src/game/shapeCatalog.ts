export type GeometrySpec =
  | { type: "box"; args: [number, number, number] }
  | { type: "sphere"; args: [number, number, number] }
  | { type: "cone"; args: [number, number, number] }
  | { type: "cylinder"; args: [number, number, number, number] }
  | { type: "torus"; args: [number, number, number, number] }
  | { type: "knot"; args: [number, number, number, number, number?, number?] }
  | { type: "tetra" | "octa" | "dodeca" | "icosa"; args: [number, number?] }
  | { type: "capsule"; args: [number, number, number, number] }
  | { type: "ring"; args: [number, number, number] }
  | { type: "circle"; args: [number, number] }
  | { type: "plane"; args: [number, number, number, number] };

export type ShapeDefinition = {
  id: string;
  label: string;
  geometry: GeometrySpec;
  color: number;
  rotation: { x: number; y: number };
  difficulty: 1 | 2 | 3;
};

const colors = [
  0x7c3aed, 0x06b6d4, 0xf97316, 0xeab308, 0xef4444, 0x14b8a6, 0x8b5cf6,
  0x3b82f6, 0xec4899, 0x84cc16,
];

const shape = (
  id: string,
  geometry: GeometrySpec,
  colorIndex: number,
  x: number,
  y: number,
  difficulty: 1 | 2 | 3,
): ShapeDefinition => ({
  id,
  label: id
    .split("-")
    .map((part, index) =>
      index === 0 ? `${part.charAt(0).toUpperCase()}${part.slice(1)}` : part,
    )
    .join(" "),
  geometry,
  color: colors[colorIndex],
  rotation: { x, y },
  difficulty,
});

export const SHAPE_CATALOG: ShapeDefinition[] = [
  shape("box-1", { type: "box", args: [0.9, 0.9, 0.9] }, 0, 0.7, 0.9, 1),
  shape("sphere-1", { type: "sphere", args: [0.55, 32, 16] }, 1, 0.5, 0.8, 1),
  shape("cone-1", { type: "cone", args: [0.55, 1.1, 24] }, 2, 0.6, 0.7, 1),
  shape(
    "cylinder-1",
    { type: "cylinder", args: [0.45, 0.45, 1.1, 24] },
    3,
    0.4,
    0.9,
    1,
  ),
  shape(
    "torus-1",
    { type: "torus", args: [0.45, 0.16, 16, 48] },
    4,
    0.9,
    0.6,
    1,
  ),
  shape("knot-1", { type: "knot", args: [0.33, 0.11, 96, 12] }, 5, 0.8, 0.9, 2),
  shape("tetra-1", { type: "tetra", args: [0.65] }, 6, 0.5, 1, 1),
  shape("octa-1", { type: "octa", args: [0.62] }, 7, 0.7, 0.8, 1),
  shape("dodeca-1", { type: "dodeca", args: [0.58] }, 8, 0.6, 0.65, 2),
  shape("icosa-1", { type: "icosa", args: [0.58] }, 9, 0.8, 0.75, 2),
  shape(
    "capsule-1",
    { type: "capsule", args: [0.32, 0.8, 6, 12] },
    0,
    0.45,
    0.7,
    1,
  ),
  shape("ring-1", { type: "ring", args: [0.22, 0.5, 32] }, 1, 1, 0.55, 1),
  shape("circle-1", { type: "circle", args: [0.5, 32] }, 2, 0.2, 0.9, 1),
  shape("plane-1", { type: "plane", args: [0.95, 0.95, 4, 4] }, 3, 0.3, 0.6, 1),
  shape("box-2", { type: "box", args: [1.1, 0.55, 0.55] }, 4, 0.9, 0.45, 2),
  shape("sphere-2", { type: "sphere", args: [0.48, 16, 12] }, 5, 0.55, 0.95, 2),
  shape("cone-2", { type: "cone", args: [0.45, 1.2, 5] }, 6, 0.75, 0.85, 2),
  shape(
    "cylinder-2",
    { type: "cylinder", args: [0.25, 0.55, 1.1, 6] },
    7,
    0.65,
    0.7,
    2,
  ),
  shape("torus-2", { type: "torus", args: [0.4, 0.08, 12, 24] }, 8, 1, 1, 2),
  shape(
    "knot-2",
    { type: "knot", args: [0.28, 0.09, 72, 10, 3, 5] },
    9,
    0.8,
    0.5,
    3,
  ),
  shape("tetra-2", { type: "tetra", args: [0.55, 1] }, 0, 0.6, 0.95, 2),
  shape("octa-2", { type: "octa", args: [0.52, 1] }, 1, 0.7, 0.6, 2),
  shape("dodeca-2", { type: "dodeca", args: [0.52, 1] }, 2, 0.65, 0.8, 3),
  shape("icosa-2", { type: "icosa", args: [0.52, 1] }, 3, 0.55, 0.9, 3),
  shape(
    "capsule-2",
    { type: "capsule", args: [0.24, 0.95, 4, 8] },
    4,
    0.45,
    0.85,
    2,
  ),
  shape("ring-2", { type: "ring", args: [0.18, 0.48, 6] }, 5, 0.95, 0.4, 2),
  shape("circle-2", { type: "circle", args: [0.46, 5] }, 6, 0.35, 0.75, 2),
  shape(
    "plane-2",
    { type: "plane", args: [0.8, 1.05, 1, 6] },
    7,
    0.25,
    0.65,
    2,
  ),
  shape("box-3", { type: "box", args: [0.55, 1.05, 0.55] }, 8, 0.85, 0.55, 3),
  shape("sphere-3", { type: "sphere", args: [0.5, 12, 8] }, 9, 0.5, 1, 3),
];
