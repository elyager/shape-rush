import {
  XP_PER_LEVEL,
  type GameController,
} from "../../game/GameController";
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
    <div class="screen-flash" data-role="screen-flash" aria-hidden="true"></div>
    <div class="floating-popups" data-role="popups" aria-hidden="true"></div>
    <div class="achievement-toast" data-role="toast" aria-live="polite"></div>

    <div class="game-menu" data-view="menu">
      <div class="player-pill">
        <span>LVL <strong data-role="menu-level">1</strong></span>
        <span class="player-pill__sep">·</span>
        <span>Best <strong data-role="menu-high-score">0</strong></span>
      </div>
      <p class="game-menu__eyebrow">Three.js arcade challenge</p>
      <h1>Shape Rush</h1>
      <p>Shatter the named 3D figure, chain 5× combos to ignite <strong>FEVER ×2</strong>, and climb ranks.</p>
      <div class="mode-picker" aria-label="Game mode">
        <button class="mode-card is-primary" data-start="classic" type="button"><strong>Classic</strong><span>60s rush · +3s every 5×</span></button>
        <button class="mode-card" data-start="survival" type="button"><strong>Survival</strong><span>3 lives · +1♥ every 8×</span></button>
        <button class="mode-card" data-start="zen" type="button"><strong>Zen</strong><span>Untimed chill practice</span></button>
      </div>
      <small>Drag to orbit · Scroll or pinch to zoom · Arrow keys + Enter also work</small>
    </div>

    <div class="countdown" data-view="countdown" hidden aria-live="assertive"><span data-role="countdown">3</span></div>

    <div class="game-hud" data-view="hud" hidden>
      <div class="game-hud__top">
        <div class="game-hud__stats" data-role="stats-bar">
          <span>Score <strong data-role="score">0</strong></span>
          <span>Combo <strong data-role="combo">×0</strong></span>
          <span aria-label="Lives" data-role="lives">♥♥♥</span>
          <span>Time <strong data-role="time">60</strong></span>
          <button class="icon-button" data-action="pause" type="button" aria-label="Pause game">Ⅱ</button>
          <button class="icon-button" data-action="sound" type="button" aria-label="Toggle sound">♪</button>
        </div>
        <div class="fever-meter" data-role="fever-meter">
          <span class="fever-meter__label" data-role="fever-label">FEVER 0/5</span>
          <div class="fever-meter__track" aria-hidden="true"><i data-role="fever-bar"></i></div>
        </div>
      </div>
      <div class="target-card" data-role="target-card">
        <span>Find &amp; Shatter</span><strong data-role="target"></strong>
        <div class="target-card__timer" aria-hidden="true"><i data-role="target-bar"></i></div>
        <small data-role="feedback" aria-live="polite"></small>
      </div>
    </div>

    <div class="game-over" data-view="paused" hidden>
      <p class="game-menu__eyebrow">Take a breath</p><h2>Paused</h2>
      <button class="game-button" data-action="resume" type="button">Resume</button>
    </div>

    <div class="game-over" data-view="game-over" hidden>
      <div class="rank-badge" data-role="rank">A</div>
      <p class="game-menu__eyebrow">Run complete</p><h2>Nice rush!</h2>
      <p>You scored <strong data-role="final-score">0</strong> points.</p>
      <div class="run-stats">
        <div><span>Best Combo</span><strong data-role="stat-combo">×0</strong></div>
        <div><span>Accuracy</span><strong data-role="stat-accuracy">0%</strong></div>
        <div><span>Fastest Hit</span><strong data-role="stat-fastest">—</strong></div>
      </div>
      <div class="badge-list" data-role="badges"></div>
      <div class="xp-panel">
        <div class="xp-panel__row">
          <span>Level <strong data-role="final-level">1</strong></span>
          <span class="xp-panel__gain" data-role="xp-gain">+0 XP</span>
        </div>
        <div class="xp-panel__track"><i data-role="xp-bar"></i></div>
      </div>
      <p class="high-score">All-time best <strong data-role="final-high-score">0</strong></p>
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
    targetCard: get<HTMLElement>('[data-role="target-card"]'),
    feedback: get<HTMLElement>('[data-role="feedback"]'),
    countdown: get<HTMLElement>('[data-role="countdown"]'),
    finalScore: get<HTMLElement>('[data-role="final-score"]'),
    menuHighScore: get<HTMLElement>('[data-role="menu-high-score"]'),
    menuLevel: get<HTMLElement>('[data-role="menu-level"]'),
    finalHighScore: get<HTMLElement>('[data-role="final-high-score"]'),
    sound: get<HTMLButtonElement>('[data-action="sound"]'),
    statsBar: get<HTMLElement>('[data-role="stats-bar"]'),
    feverMeter: get<HTMLElement>('[data-role="fever-meter"]'),
    feverLabel: get<HTMLElement>('[data-role="fever-label"]'),
    feverBar: get<HTMLElement>('[data-role="fever-bar"]'),
    screenFlash: get<HTMLElement>('[data-role="screen-flash"]'),
    popups: get<HTMLElement>('[data-role="popups"]'),
    toast: get<HTMLElement>('[data-role="toast"]'),
    rank: get<HTMLElement>('[data-role="rank"]'),
    statCombo: get<HTMLElement>('[data-role="stat-combo"]'),
    statAccuracy: get<HTMLElement>('[data-role="stat-accuracy"]'),
    statFastest: get<HTMLElement>('[data-role="stat-fastest"]'),
    badges: get<HTMLElement>('[data-role="badges"]'),
    finalLevel: get<HTMLElement>('[data-role="final-level"]'),
    xpGain: get<HTMLElement>('[data-role="xp-gain"]'),
    xpBar: get<HTMLElement>('[data-role="xp-bar"]'),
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

  let lastFeedbackNonce = 0;
  let lastToastNonce = 0;
  let toastTimeout: number | null = null;
  let flashTimeout: number | null = null;

  const triggerFlash = (kind: "correct" | "fever" | "wrong"): void => {
    fields.screenFlash.className = `screen-flash is-${kind}`;
    if (flashTimeout !== null) window.clearTimeout(flashTimeout);
    flashTimeout = window.setTimeout(() => {
      fields.screenFlash.className = "screen-flash";
    }, 260);
  };

  const spawnPopup = (
    mainText: string,
    subText: string,
    kind: "correct" | "fever" | "wrong",
  ): void => {
    const popup = document.createElement("div");
    popup.className = `score-popup is-${kind}`;
    const offsetX = (Math.random() - 0.5) * 90;
    popup.style.setProperty("--offset-x", `${offsetX}px`);

    const main = document.createElement("strong");
    main.textContent = mainText;
    popup.appendChild(main);

    if (subText) {
      const sub = document.createElement("span");
      sub.textContent = subText;
      popup.appendChild(sub);
    }

    fields.popups.appendChild(popup);
    window.setTimeout(() => popup.remove(), 950);
  };

  const showToast = (message: string): void => {
    fields.toast.textContent = message;
    fields.toast.classList.add("is-visible");
    if (toastTimeout !== null) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      fields.toast.classList.remove("is-visible");
    }, 2400);
  };

  const unsubscribe = store.subscribe(({ game }) => {
    views.menu.hidden = game.phase !== "menu";
    views.countdown.hidden = game.phase !== "countdown";
    views.hud.hidden = game.phase !== "playing";
    views.paused.hidden = game.phase !== "paused";
    views.gameOver.hidden = game.phase !== "gameOver";

    fields.score.textContent = String(game.score);
    fields.combo.textContent = game.fever
      ? `×${game.combo} 🔥`
      : `×${game.combo}`;
    fields.lives.textContent =
      game.mode === "zen" ? "∞" : "♥".repeat(Math.max(0, game.lives));
    fields.time.textContent =
      game.mode === "classic" ? String(Math.ceil(game.timeRemaining)) : "∞";
    fields.target.textContent = game.targetLabel;
    fields.feedback.textContent = game.feedback;
    fields.countdown.textContent = String(game.countdown || "GO!");
    fields.finalScore.textContent = String(game.score);
    fields.menuHighScore.textContent = String(game.highScore);
    fields.menuLevel.textContent = String(game.level);
    fields.finalHighScore.textContent = String(game.highScore);
    fields.sound.textContent = game.soundEnabled ? "♪" : "×";
    fields.sound.setAttribute("aria-pressed", String(game.soundEnabled));

    const progress = Math.max(
      0,
      Math.min(100, (game.targetTimeRemaining / game.targetTimeLimit) * 100),
    );
    fields.targetBar.style.width = `${progress}%`;

    // Fever meter & active glow
    const feverPct = Math.round(game.feverProgress * 100);
    fields.feverBar.style.width = `${feverPct}%`;
    fields.feverMeter.classList.toggle("is-fever", game.fever);
    fields.statsBar.classList.toggle("is-fever", game.fever);
    fields.targetCard.classList.toggle("is-fever", game.fever);
    fields.feverLabel.textContent = game.fever
      ? "🔥 FEVER ×2 ACTIVE"
      : `FEVER ${Math.min(5, game.combo)}/5`;

    // Selection popups + edge flash
    const sel = game.selectionFeedback;
    if (sel && sel.nonce !== lastFeedbackNonce) {
      lastFeedbackNonce = sel.nonce;
      if (sel.result === "correct") {
        const kind = sel.fever ? "fever" : "correct";
        const sub = [sel.callout, sel.bonusText].filter(Boolean).join(" · ");
        spawnPopup(`+${sel.points}`, sub, kind);
        triggerFlash(kind);
      } else {
        spawnPopup(sel.callout || "MISS!", "Combo reset", "wrong");
        triggerFlash("wrong");
      }
    }

    // Live achievement toast
    if (game.toastNonce !== lastToastNonce && game.latestToast) {
      lastToastNonce = game.toastNonce;
      showToast(game.latestToast);
    }

    // Game Over summary
    if (game.phase === "gameOver") {
      fields.rank.textContent = game.rank;
      fields.rank.dataset.rank = game.rank;
      fields.statCombo.textContent = `×${game.bestCombo}`;
      const attempts = game.hits + game.misses;
      const accuracy =
        attempts > 0 ? Math.round((game.hits / attempts) * 100) : 0;
      fields.statAccuracy.textContent = `${accuracy}%`;
      fields.statFastest.textContent =
        game.fastestHitMs !== null
          ? `${(game.fastestHitMs / 1000).toFixed(2)}s`
          : "—";
      fields.finalLevel.textContent = String(game.level);
      fields.xpGain.textContent = `+${game.lastXpGain} XP`;
      const xpWithinLevel = game.xp % XP_PER_LEVEL;
      fields.xpBar.style.width = `${Math.round((xpWithinLevel / XP_PER_LEVEL) * 100)}%`;

      fields.badges.replaceChildren();
      for (const badge of game.badges) {
        const pill = document.createElement("span");
        pill.className = "badge-pill";
        pill.textContent = `★ ${badge}`;
        fields.badges.appendChild(pill);
      }
    }
  });

  return {
    element: panel,
    destroy() {
      unsubscribe();
      cleanups.forEach((cleanup) => cleanup());
      if (toastTimeout !== null) window.clearTimeout(toastTimeout);
      if (flashTimeout !== null) window.clearTimeout(flashTimeout);
    },
  };
}
