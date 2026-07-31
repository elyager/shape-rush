export type FrameHandler = (
  deltaSeconds: number,
  elapsedSeconds: number,
) => void;

export type RenderLoop = {
  start: () => void;
  stop: () => void;
};

export function createRenderLoop(onFrame: FrameHandler): RenderLoop {
  let frameId: number | null = null;
  let startTime = 0;
  let previousTime = 0;

  const tick = (time: number): void => {
    if (startTime === 0) {
      startTime = time;
      previousTime = time;
    }

    // Clamp after suspended/background tabs so animations never jump wildly.
    const deltaSeconds = Math.min((time - previousTime) / 1000, 0.1);
    const elapsedSeconds = (time - startTime) / 1000;

    previousTime = time;
    onFrame(deltaSeconds, elapsedSeconds);

    frameId = window.requestAnimationFrame(tick);
  };

  return {
    start() {
      if (frameId !== null) {
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    },
    stop() {
      if (frameId === null) {
        return;
      }

      window.cancelAnimationFrame(frameId);
      frameId = null;
      startTime = 0;
      previousTime = 0;
    },
  };
}
