import type { AppStore } from "../state/store";

import { Experience } from "./experience/Experience";

export type MountedExperience = {
  destroy: () => void;
};

export function mountExperience(
  container: HTMLElement,
  store: AppStore,
  onShapeSelected: (shapeId: string) => void,
): MountedExperience {
  const experience = new Experience(container, store, onShapeSelected);
  experience.start();

  return {
    destroy() {
      experience.destroy();
    },
  };
}
