import {
  ArrowHelper,
  GridHelper,
  Group,
  TOUCH,
  Vector3,
  type PerspectiveCamera,
  type Scene,
  type WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import type { AppStore } from "../../state/store";
import { createCamera } from "../core/camera";
import { createRenderLoop, type RenderLoop } from "../core/loop";
import { attachResizeHandler } from "../core/resize";
import { createRenderer } from "../core/renderer";
import { createScene } from "../core/scene";
import { createLights } from "./lights/createLights";
import { createPointerInteractions } from "./interactions/createPointerInteractions";
import type { InteractiveTargetDefinition } from "./interactions/types";
import { createExplosionSystem } from "./objects/createExplosionSystem";
import {
  createShapeGallery,
  type UpdatableObject,
} from "./objects/createShapeGallery";

export class Experience {
  private readonly container: HTMLElement;
  private readonly scene: Scene;
  private readonly camera: PerspectiveCamera;
  private readonly renderer: WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly loop: RenderLoop;
  private readonly disposeResizeHandler: () => void;
  private readonly disposePointerInteractions: () => void;
  private readonly unsubscribeFromStore: () => void;
  private readonly handleViewportChange: () => void;
  private readonly updatables: UpdatableObject[] = [];
  private readonly interactiveTargets: InteractiveTargetDefinition[] = [];
  private readonly grid: GridHelper;
  private readonly axes: Group;
  private readonly disposeLights: () => void;
  private readonly disposeShapeGallery: () => void;
  private readonly disposeExplosions: () => void;
  private shakeIntensity = 0;
  private readonly lastShakeOffset = new Vector3();

  constructor(
    container: HTMLElement,
    store: AppStore,
    onShapeSelected: (shapeId: string) => void,
  ) {
    this.container = container;
    this.scene = createScene();
    this.camera = createCamera(container);
    this.renderer = createRenderer(container);

    this.container.replaceChildren(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 0.5, 0);
    this.handleViewportChange = () => {
      const isSmallViewport = container.clientWidth <= 768;

      this.controls.enablePan = !isSmallViewport;
      this.controls.rotateSpeed = isSmallViewport ? 0.75 : 1;
      this.controls.zoomSpeed = isSmallViewport ? 0.9 : 1;
      this.controls.touches = {
        ONE: TOUCH.ROTATE,
        TWO: isSmallViewport ? TOUCH.DOLLY_ROTATE : TOUCH.DOLLY_PAN,
      };
    };
    this.handleViewportChange();
    window.addEventListener("resize", this.handleViewportChange);
    this.controls.update();

    this.grid = new GridHelper(10, 10, 0x38bdf8, 0x1e293b);
    this.grid.position.y = -0.75;

    this.axes = new Group();
    this.axes.name = "axes-arrows";
    this.axes.add(
      new ArrowHelper(
        new Vector3(1, 0, 0),
        new Vector3(0, 0, 0),
        1.5,
        0xff4d4f,
      ),
      new ArrowHelper(
        new Vector3(0, 1, 0),
        new Vector3(0, 0, 0),
        1.5,
        0x22c55e,
      ),
      new ArrowHelper(
        new Vector3(0, 0, 1),
        new Vector3(0, 0, 0),
        1.5,
        0x3b82f6,
      ),
    );

    const lights = createLights();
    this.disposeLights = lights.dispose;

    const shapeGallery = createShapeGallery(onShapeSelected);
    this.disposeShapeGallery = shapeGallery.dispose;
    this.updatables.push(shapeGallery.object);
    this.interactiveTargets.push(...shapeGallery.interactiveTargets);

    const explosions = createExplosionSystem();
    this.disposeExplosions = explosions.dispose;
    this.updatables.push(explosions.object);

    this.scene.add(
      this.grid,
      this.axes,
      lights.group,
      shapeGallery.object,
      explosions.object,
    );

    this.disposeResizeHandler = attachResizeHandler(
      container,
      this.camera,
      this.renderer,
    );

    const pointerInteractions = createPointerInteractions(
      this.renderer,
      this.camera,
      () => this.interactiveTargets,
    );
    this.disposePointerInteractions = pointerInteractions.destroy;

    let previousFeedbackNonce = 0;
    let previousSeed = 0;
    this.unsubscribeFromStore = store.subscribe((state) => {
      this.grid.visible = state.sceneSettings.showGrid;
      this.axes.visible = state.sceneSettings.showAxes;
      this.controls.autoRotate = state.sceneSettings.autoRotate;
      const shouldHint =
        state.game.phase === "playing" &&
        state.game.mode !== "zen" &&
        state.game.targetTimeRemaining <= 2;
      shapeGallery.setHintTarget(shouldHint ? state.game.targetId : null);

      if (state.game.seed !== previousSeed && state.game.seed !== 0) {
        shapeGallery.arrange(state.game.seed);
        previousSeed = state.game.seed;
      }

      const selection = state.game.selectionFeedback;
      if (selection && selection.nonce !== previousFeedbackNonce) {
        const origin = shapeGallery.showFeedback(selection.id, selection.result);
        if (origin) {
          explosions.spawn(origin.position, origin.color, {
            result: selection.result,
            combo: selection.combo,
            fever: selection.fever,
          });
        }
        this.shakeIntensity =
          selection.result === "wrong"
            ? 0.24
            : selection.fever
              ? 0.16
              : 0.08;
        previousFeedbackNonce = selection.nonce;
      }
    });

    store.setState((state) => ({
      ...state,
      isReady: true,
    }));

    this.loop = createRenderLoop((deltaSeconds, elapsedSeconds) => {
      this.update(deltaSeconds, elapsedSeconds);
      this.renderer.render(this.scene, this.camera);
    });
  }

  start(): void {
    this.loop.start();
  }

  destroy(): void {
    this.loop.stop();
    this.disposeResizeHandler();
    this.disposePointerInteractions();
    this.unsubscribeFromStore();
    window.removeEventListener("resize", this.handleViewportChange);
    this.controls.dispose();

    this.scene.remove(this.grid, this.axes);
    this.disposeLights();
    this.disposeShapeGallery();
    this.disposeExplosions();
    this.renderer.dispose();
    this.container.replaceChildren();
  }

  private update(deltaSeconds: number, elapsedSeconds: number): void {
    for (const updatable of this.updatables) {
      updatable.tick?.(deltaSeconds, elapsedSeconds);
    }

    // Remove previous frame's camera shake offset before OrbitControls updates
    this.camera.position.sub(this.lastShakeOffset);
    this.lastShakeOffset.set(0, 0, 0);

    this.controls.update();

    if (this.shakeIntensity > 0.002) {
      this.lastShakeOffset.set(
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity,
        (Math.random() - 0.5) * this.shakeIntensity,
      );
      this.camera.position.add(this.lastShakeOffset);
      this.shakeIntensity *= Math.pow(0.82, deltaSeconds * 60);
    } else {
      this.shakeIntensity = 0;
    }
  }
}
