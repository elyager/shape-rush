import type { AppStore } from "../state/store";

import { Experience } from "./experience/Experience";

export type MountedExperience = {
  destroy: () => void;
};

export function mountExperience(
  container: HTMLElement,
  store: AppStore,
): MountedExperience {
  const experience = new Experience(container, store);
  experience.start();

  return {
    destroy() {
      experience.destroy();
    },
  };
}
