import { AmbientLight, DirectionalLight, Group } from "three";

export type ExperienceLights = {
  group: Group;
  dispose: () => void;
};

export function createLights(): ExperienceLights {
  const group = new Group();
  group.name = "experience-lights";

  const ambientLight = new AmbientLight(0xffffff, 1.4);
  ambientLight.name = "ambient-light";

  const keyLight = new DirectionalLight(0xffffff, 2.2);
  keyLight.name = "key-light";
  keyLight.position.set(4, 5, 3);

  const rimLight = new DirectionalLight(0x38bdf8, 1.2);
  rimLight.name = "rim-light";
  rimLight.position.set(-3, 2, -4);

  group.add(ambientLight, keyLight, rimLight);

  return {
    group,
    dispose() {
      group.remove(ambientLight, keyLight, rimLight);
    },
  };
}
