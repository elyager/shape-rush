import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PointLight,
  RingGeometry,
  SphereGeometry,
  TetrahedronGeometry,
  Vector3,
  type BufferGeometry,
} from "three";

import type { SelectionResult } from "../../../game/types";
import type { UpdatableObject } from "./createShapeGallery";

export type ExplosionOptions = {
  result: SelectionResult;
  combo?: number;
  fever?: boolean;
};

export type ExplosionSystem = {
  object: UpdatableObject;
  spawn: (origin: Vector3, color: Color, options: ExplosionOptions) => void;
  dispose: () => void;
};

type Shard = {
  mesh: Mesh;
  material: MeshStandardMaterial;
  velocity: Vector3;
  spin: Vector3;
  age: number;
  life: number;
  initialScale: number;
};

type Shockwave = {
  mesh: Mesh;
  material: MeshBasicMaterial;
  age: number;
  life: number;
  maxScale: number;
};

type Flash = {
  mesh: Mesh;
  material: MeshBasicMaterial;
  light: PointLight;
  age: number;
  life: number;
  peakIntensity: number;
};

const GOLD_COLOR = new Color(0xfacc15);
const CYAN_COLOR = new Color(0x67e8f9);
const WRONG_COLOR = new Color(0xfb7185);
const WRONG_EMBER = new Color(0xf97316);
const WHITE_COLOR = new Color(0xffffff);

export function createExplosionSystem(): ExplosionSystem {
  const root = new Group() as UpdatableObject;
  root.name = "explosion-system";

  const shardGeometries: BufferGeometry[] = [
    new TetrahedronGeometry(0.16, 0),
    new OctahedronGeometry(0.14, 0),
    new BoxGeometry(0.16, 0.16, 0.16),
  ];
  const ringGeometry = new RingGeometry(0.32, 0.46, 32);
  const flashGeometry = new SphereGeometry(0.38, 14, 14);

  const shards: Shard[] = [];
  const shockwaves: Shockwave[] = [];
  const flashes: Flash[] = [];

  const spawnShockwave = (
    origin: Vector3,
    color: Color,
    maxScale: number,
    tiltX: number,
    tiltZ: number,
  ): void => {
    const material = new MeshBasicMaterial({
      color: color.clone(),
      transparent: true,
      opacity: 0.9,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new Mesh(ringGeometry, material);
    mesh.position.copy(origin);
    mesh.rotation.set(tiltX, 0, tiltZ);
    mesh.scale.setScalar(0.35);
    root.add(mesh);
    shockwaves.push({ mesh, material, age: 0, life: 0.48, maxScale });
  };

  const spawn = (
    origin: Vector3,
    baseColor: Color,
    { result, combo = 1, fever = false }: ExplosionOptions,
  ): void => {
    const isCorrect = result === "correct";
    const intensity = isCorrect
      ? Math.min(1.6, 1 + (combo - 1) * 0.08 + (fever ? 0.35 : 0))
      : 0.75;
    const shardCount = isCorrect
      ? fever
        ? 38
        : Math.min(32, 22 + combo * 2)
      : 14;

    // 1. 3D geometric shards bursting outward
    for (let i = 0; i < shardCount; i += 1) {
      const geometry = shardGeometries[i % shardGeometries.length];
      let shardColor = baseColor;
      if (!isCorrect) {
        shardColor = i % 3 === 0 ? WRONG_EMBER : WRONG_COLOR;
      } else if (fever && i % 3 === 0) {
        shardColor = GOLD_COLOR;
      } else if (i % 5 === 0) {
        shardColor = WHITE_COLOR;
      } else if (i % 4 === 0) {
        shardColor = CYAN_COLOR;
      }

      const material = new MeshStandardMaterial({
        color: shardColor.clone(),
        emissive: shardColor.clone(),
        emissiveIntensity: isCorrect ? (fever ? 0.95 : 0.65) : 0.45,
        metalness: 0.2,
        roughness: 0.25,
        transparent: true,
        opacity: 1,
      });

      const mesh = new Mesh(geometry, material);
      mesh.position.copy(origin);
      mesh.position.x += (Math.random() - 0.5) * 0.28;
      mesh.position.y += (Math.random() - 0.5) * 0.28;
      mesh.position.z += (Math.random() - 0.5) * 0.28;
      mesh.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      );

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = (2.8 + Math.random() * 4.4) * intensity;
      const velocity = new Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed * 0.85 + 1.8 * intensity,
        Math.sin(phi) * Math.sin(theta) * speed,
      );

      const spin = new Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
      );

      const initialScale = (0.65 + Math.random() * 0.9) * (fever ? 1.15 : 1);
      mesh.scale.setScalar(initialScale);
      root.add(mesh);

      shards.push({
        mesh,
        material,
        velocity,
        spin,
        age: 0,
        life: 0.55 + Math.random() * 0.42,
        initialScale,
      });
    }

    // 2. Shockwave ring(s)
    const ringColor = isCorrect ? (fever ? GOLD_COLOR : baseColor) : WRONG_COLOR;
    spawnShockwave(
      origin,
      ringColor,
      isCorrect ? 3.2 * intensity : 2.1,
      -Math.PI / 2,
      0,
    );
    if (isCorrect && (fever || combo >= 3)) {
      spawnShockwave(
        origin,
        fever ? CYAN_COLOR : WHITE_COLOR,
        2.7 * intensity,
        Math.PI * 0.22,
        Math.PI * 0.18,
      );
    }

    // 3. Core flash sphere + brief point light
    const flashColor = isCorrect
      ? fever
        ? GOLD_COLOR
        : WHITE_COLOR
      : WRONG_COLOR;
    const flashMaterial = new MeshBasicMaterial({
      color: flashColor.clone(),
      transparent: true,
      opacity: 0.92,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const flashMesh = new Mesh(flashGeometry, flashMaterial);
    flashMesh.position.copy(origin);
    root.add(flashMesh);

    const light = new PointLight(
      isCorrect ? (fever ? 0xfacc15 : baseColor.getHex()) : 0xfb7185,
      isCorrect ? 6 * intensity : 3.5,
      7,
      2,
    );
    light.position.copy(origin);
    root.add(light);

    flashes.push({
      mesh: flashMesh,
      material: flashMaterial,
      light,
      age: 0,
      life: 0.24,
      peakIntensity: light.intensity,
    });
  };

  root.tick = (deltaSeconds: number): void => {
    const dt = Math.min(deltaSeconds, 0.05);

    for (let i = shards.length - 1; i >= 0; i -= 1) {
      const shard = shards[i];
      shard.age += dt;
      const t = shard.age / shard.life;
      if (t >= 1) {
        root.remove(shard.mesh);
        shard.material.dispose();
        shards.splice(i, 1);
        continue;
      }

      shard.velocity.y -= 9.5 * dt;
      shard.velocity.multiplyScalar(Math.pow(0.92, dt * 60));
      shard.mesh.position.addScaledVector(shard.velocity, dt);
      shard.mesh.rotation.x += shard.spin.x * dt;
      shard.mesh.rotation.y += shard.spin.y * dt;
      shard.mesh.rotation.z += shard.spin.z * dt;

      const easeOut = 1 - t * t;
      shard.mesh.scale.setScalar(Math.max(0.001, shard.initialScale * easeOut));
      shard.material.opacity = Math.max(0, 1 - t * 1.05);
    }

    for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
      const wave = shockwaves[i];
      wave.age += dt;
      const t = wave.age / wave.life;
      if (t >= 1) {
        root.remove(wave.mesh);
        wave.material.dispose();
        shockwaves.splice(i, 1);
        continue;
      }
      const eased = 1 - Math.pow(1 - t, 3);
      wave.mesh.scale.setScalar(0.35 + (wave.maxScale - 0.35) * eased);
      wave.material.opacity = Math.max(0, 0.9 * (1 - t));
    }

    for (let i = flashes.length - 1; i >= 0; i -= 1) {
      const flash = flashes[i];
      flash.age += dt;
      const t = flash.age / flash.life;
      if (t >= 1) {
        root.remove(flash.mesh, flash.light);
        flash.material.dispose();
        flashes.splice(i, 1);
        continue;
      }
      const eased = 1 - t;
      flash.mesh.scale.setScalar(1 + t * 2.4);
      flash.material.opacity = 0.92 * eased * eased;
      flash.light.intensity = flash.peakIntensity * eased * eased;
    }
  };

  return {
    object: root,
    spawn,
    dispose() {
      for (const shard of shards) {
        root.remove(shard.mesh);
        shard.material.dispose();
      }
      shards.length = 0;

      for (const wave of shockwaves) {
        root.remove(wave.mesh);
        wave.material.dispose();
      }
      shockwaves.length = 0;

      for (const flash of flashes) {
        root.remove(flash.mesh, flash.light);
        flash.material.dispose();
      }
      flashes.length = 0;

      for (const geo of shardGeometries) geo.dispose();
      ringGeometry.dispose();
      flashGeometry.dispose();
    },
  };
}
