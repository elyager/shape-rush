import { SRGBColorSpace, WebGLRenderer } from "three";

const MAX_PIXEL_RATIO = 2;
const MAX_MOBILE_PIXEL_RATIO = 1.5;

function isCoarsePointerDevice(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

export function getPixelRatio(
  devicePixelRatio = window.devicePixelRatio,
): number {
  const maxPixelRatio = isCoarsePointerDevice()
    ? MAX_MOBILE_PIXEL_RATIO
    : MAX_PIXEL_RATIO;

  return Math.min(devicePixelRatio, maxPixelRatio);
}

export function createRenderer(container: HTMLElement): WebGLRenderer {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(getPixelRatio());
  renderer.setSize(
    container.clientWidth || 1,
    container.clientHeight || 1,
    false,
  );
  renderer.domElement.className = "scene-root__canvas";
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute(
    "aria-label",
    "Interactive 3D shape arena. Use arrow keys to browse shapes and Enter to select.",
  );
  renderer.domElement.style.touchAction = "none";

  return renderer;
}
