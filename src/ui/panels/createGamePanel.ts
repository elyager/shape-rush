import type { GameController } from "../../game/GameController";
import type { AppStore } from "../../state/store";
import type { GameMode } from "../../game/types";

export type GamePanel = { element: HTMLElement; destroy: () => void };

export function createGamePanel(
  store: AppStore,
  controller: GameController,
): GamePanel {
  const panel = document.createElement("section");
  panel.className = "game-ui";
  panel.setAttribute("aria-label", "Shape Rush game");
  panel.innerHTML = `
    <div class="game-menu" data-view="menu">
      <p class="game-menu__eyebrow">Three.js arcade challenge</p>
      <h1>Shape Rush</h1>
      <p>Find the named 3D figure, build combos, and protect your lives.</p>
      <div class="mode-picker" aria-label="Game mode">
        <button class="mode-card is-primary" data-start="classic" type="button"><strong>Classic</strong><span>60-second score rush</span></button>
        <button class="mode-card" data-start="survival" type="button"><strong>Survival</strong><span>Play until lives run out</span></button>
        <button class="mode-card" data-start="zen" type="button"><strong>Zen</strong><span>Untimed practice</span></button>
      </div>
      <p class="high-score">Best score <strong data-role="menu-high-score">0</strong></p>
      <small>Drag to orbit · Scroll or pinch to zoom · Arrow keys + Enter also work</small>
    </div>

    <div class="countdown" data-view="countdown" hidden aria-live="assertive"><span data-role="countdown">3</span></div>

    <div class="game-hud" data-view="hud" hidden>
      <div class="game-hud__stats">
        <span>Score <strong data-role="score">0</strong></span>
        <span>Combo <strong data-role="combo">×0</strong></span>
        <span aria-label="Lives" data-role="lives">♥♥♥</span>
        <span>Time <strong data-role="time">60</strong></span>
        <button class="icon-button" data-action="pause" type="button" aria-label="Pause game">Ⅱ</button>
        <button class="icon-button" data-action="sound" type="button" aria-label="Toggle sound">♪</button>
      </div>
      <div class="target-card">
        <span>Find</span><strong data-role="target"></strong>
        <div class="target-card__timer" aria-hidden="true"><i data-role="target-bar"></i></div>
        <small data-role="feedback" aria-live="polite"></small>
      </div>
    </div>

    <div class="game-over" data-view="paused" hidden>
      <p class="game-menu__eyebrow">Take a breath</p><h2>Paused</h2>
      <button class="game-button" data-action="resume" type="button">Resume</button>
    </div>

    <div class="game-over" data-view="game-over" hidden>
      <p class="game-menu__eyebrow">Run complete</p><h2>Nice rush!</h2>
      <p>You scored <strong data-role="final-score">0</strong> points.</p>
      <p class="high-score">Best <strong data-role="final-high-score">0</strong></p>
      <button class="game-button" data-action="restart" type="button">Play again</button>
      <button class="text-button" data-action="menu" type="button">Choose another mode</button>
    </div>
  `;

  const get = <T extends Element>(selector: string): T => {
    const element = panel.querySelector<T>(selector);
    if (!element) throw new Error(`Game panel is missing ${selector}`);
    return element;
  };
  const views = {
    menu: get<HTMLElement>('[data-view="menu"]'),
    countdown: get<HTMLElement>('[data-view="countdown"]'),
    hud: get<HTMLElement>('[data-view="hud"]'),
    paused: get<HTMLElement>('[data-view="paused"]'),
    gameOver: get<HTMLElement>('[data-view="game-over"]'),
  };
  const fields = {
    score: get<HTMLElement>('[data-role="score"]'),
    combo: get<HTMLElement>('[data-role="combo"]'),
    lives: get<HTMLElement>('[data-role="lives"]'),
    time: get<HTMLElement>('[data-role="time"]'),
    target: get<HTMLElement>('[data-role="target"]'),
    targetBar: get<HTMLElement>('[data-role="target-bar"]'),
    feedback: get<HTMLElement>('[data-role="feedback"]'),
    countdown: get<HTMLElement>('[data-role="countdown"]'),
    finalScore: get<HTMLElement>('[data-role="final-score"]'),
    menuHighScore: get<HTMLElement>('[data-role="menu-high-score"]'),
    finalHighScore: get<HTMLElement>('[data-role="final-high-score"]'),
    sound: get<HTMLButtonElement>('[data-action="sound"]'),
  };

  const cleanups: Array<() => void> = [];
  const listen = (
    element: Element,
    event: string,
    handler: (event: Event) => void,
  ): void => {
    element.addEventListener(event, handler);
    cleanups.push(() => element.removeEventListener(event, handler));
  };

  panel
    .querySelectorAll<HTMLButtonElement>("[data-start]")
    .forEach((button) => {
      listen(button, "click", () =>
        controller.start(button.dataset.start as GameMode),
      );
    });
  listen(get('[data-action="restart"]'), "click", () =>
    controller.start(store.getState().game.mode),
  );
  listen(get('[data-action="pause"]'), "click", () => controller.togglePause());
  listen(get('[data-action="resume"]'), "click", () =>
    controller.togglePause(),
  );
  listen(fields.sound, "click", () =>
    controller.setSoundEnabled(!store.getState().game.soundEnabled),
  );
  listen(get('[data-action="menu"]'), "click", () => {
    store.setState((state) => ({
      ...state,
      game: { ...state.game, phase: "menu" },
    }));
  });

  const unsubscribe = store.subscribe(({ game }) => {
    views.menu.hidden = game.phase !== "menu";
    views.countdown.hidden = game.phase !== "countdown";
    views.hud.hidden = game.phase !== "playing";
    views.paused.hidden = game.phase !== "paused";
    views.gameOver.hidden = game.phase !== "gameOver";
    fields.score.textContent = String(game.score);
    fields.combo.textContent = `×${game.combo}`;
    fields.lives.textContent =
      game.mode === "zen" ? "∞" : "♥".repeat(Math.max(0, game.lives));
    fields.time.textContent =
      game.mode === "classic" ? String(Math.ceil(game.timeRemaining)) : "∞";
    fields.target.textContent = game.targetLabel;
    fields.feedback.textContent = game.feedback;
    fields.countdown.textContent = String(game.countdown || "GO!");
    fields.finalScore.textContent = String(game.score);
    fields.menuHighScore.textContent = String(game.highScore);
    fields.finalHighScore.textContent = String(game.highScore);
    fields.sound.textContent = game.soundEnabled ? "♪" : "×";
    fields.sound.setAttribute("aria-pressed", String(game.soundEnabled));
    const progress = Math.max(
      0,
      Math.min(100, (game.targetTimeRemaining / game.targetTimeLimit) * 100),
    );
    fields.targetBar.style.width = `${progress}%`;
  });

  return {
    element: panel,
    destroy() {
      unsubscribe();
      cleanups.forEach((cleanup) => cleanup());
    },
  };
}
