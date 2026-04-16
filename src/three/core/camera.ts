import { PerspectiveCamera } from "three";

function isSmallViewport(container: HTMLElement): boolean {
  return container.clientWidth <= 768;
}

export function updateCameraForViewport(
  camera: PerspectiveCamera,
  container: HTMLElement,
): void {
  if (isSmallViewport(container)) {
    camera.fov = 62;
    camera.position.set(0, 6.5, 11.5);
  } else {
    camera.fov = 50;
    camera.position.set(2.5, 1.5, 3.5);
  }

  camera.lookAt(0, 0.5, 0);
}

export function createCamera(container: HTMLElement): PerspectiveCamera {
  const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
  const camera = new PerspectiveCamera(50, aspect, 0.1, 100);

  updateCameraForViewport(camera, container);

  return camera;
}
