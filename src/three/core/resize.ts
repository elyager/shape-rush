import type { PerspectiveCamera, WebGLRenderer } from "three";

import { updateCameraForViewport } from "./camera";
import { getPixelRatio } from "./renderer";

function updateViewport(
  container: HTMLElement,
  camera: PerspectiveCamera,
  renderer: WebGLRenderer,
): void {
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  updateCameraForViewport(camera, container);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(getPixelRatio());
  renderer.setSize(width, height, false);
}

export function attachResizeHandler(
  container: HTMLElement,
  camera: PerspectiveCamera,
  renderer: WebGLRenderer,
): () => void {
  updateViewport(container, camera, renderer);

  const resizeObserver = new ResizeObserver(() => {
    updateViewport(container, camera, renderer);
  });

  const handleWindowResize = (): void => {
    updateViewport(container, camera, renderer);
  };

  resizeObserver.observe(container);
  window.addEventListener("resize", handleWindowResize);

  return () => {
    resizeObserver.disconnect();
    window.removeEventListener("resize", handleWindowResize);
  };
}
