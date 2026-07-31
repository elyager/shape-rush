import type { AppStore } from "../state/store";
import {
  createSeededRandom,
  pickWithoutImmediateRepeat,
  type RandomSource,
} from "./random";
import type { GameMode } from "./types";

export type GameEvent =
  | "start"
  | "correct"
  | "wrong"
  | "countdown"
  | "gameOver";

export type ShapeTarget = { id: string; label: string; difficulty?: 1 | 2 | 3 };

export type GameController = {
  start: (mode?: GameMode) => void;
  selectShape: (shapeId: string) => void;
  togglePause: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  destroy: () => void;
};

type StorageLike = Pick<Storage, "getItem" | "setItem">;

type GameControllerOptions = {
  random?: RandomSource;
  now?: () => number;
  tickIntervalMs?: number;
  seed?: () => number;
  storage?: StorageLike | null;
  onEvent?: (event: GameEvent) => void;
};

export const GAME_DURATION_SECONDS = 60;
export const STARTING_LIVES = 3;
const HIGH_SCORE_KEY = "shape-rush-high-score";
const SOUND_KEY = "shape-rush-sound";

export function targetDurationForRound(round: number): number {
  return Math.max(3, 8 - (round - 1) * 0.2);
}

function readNumber(storage: StorageLike | null, key: string): number {
  try {
    return Number(storage?.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function readSoundPreference(storage: StorageLike | null): boolean {
  try {
    return storage?.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

function writePreference(
  storage: StorageLike | null,
  key: string,
  value: string,
): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Storage can be blocked in private contexts; gameplay should still continue.
  }
}

export function createGameController(
  store: AppStore,
  targets: ShapeTarget[],
  options: GameControllerOptions = {},
): GameController {
  if (targets.length < 2) {
    throw new Error("Shape Rush requires at least two targets.");
  }

  const now = options.now ?? performance.now.bind(performance);
  const tickIntervalMs = options.tickIntervalMs ?? 100;
  const storage =
    options.storage === undefined ? globalThis.localStorage : options.storage;
  const createSeed = options.seed ?? (() => Date.now() >>> 0);
  let random = options.random ?? createSeededRandom(createSeed());
  let timerId: number | null = null;
  let previousTime = 0;
  let countdownRemaining = 3;
  let previousCountdown = 3;
  let feedbackNonce = 0;

  store.setState((state) => ({
    ...state,
    game: {
      ...state.game,
      highScore: readNumber(storage, HIGH_SCORE_KEY),
      soundEnabled: readSoundPreference(storage),
    },
  }));

  const emit = (event: GameEvent): void => {
    if (store.getState().game.soundEnabled) {
      options.onEvent?.(event);
    }
  };

  const stopTimer = (): void => {
    if (timerId !== null) {
      globalThis.clearInterval(timerId);
      timerId = null;
    }
  };

  const availableTargets = (round: number): ShapeTarget[] => {
    const maxDifficulty = round <= 4 ? 1 : round <= 10 ? 2 : 3;
    return targets.filter(({ difficulty = 1 }) => difficulty <= maxDifficulty);
  };

  const chooseTarget = (
    previousId: string | null,
    round: number,
  ): ShapeTarget =>
    pickWithoutImmediateRepeat(availableTargets(round), previousId, random);

  const finishGame = (): void => {
    stopTimer();
    const game = store.getState().game;
    const highScore = Math.max(game.highScore, game.score);
    writePreference(storage, HIGH_SCORE_KEY, String(highScore));
    store.setState((state) => ({
      ...state,
      game: {
        ...state.game,
        phase: "gameOver",
        highScore,
        targetId: null,
        targetLabel: "Run complete",
        feedback: `Final score: ${state.game.score}`,
      },
    }));
    emit("gameOver");
  };

  const advanceTarget = (feedback: string): void => {
    store.setState((state) => {
      const round = state.game.round + 1;
      const target = chooseTarget(state.game.targetId, round);
      const targetTimeLimit =
        state.game.mode === "zen" ? 999 : targetDurationForRound(round);

      return {
        ...state,
        game: {
          ...state.game,
          round,
          targetId: target.id,
          targetLabel: target.label,
          targetTimeRemaining: targetTimeLimit,
          targetTimeLimit,
          feedback,
        },
      };
    });
  };

  const loseLife = (feedback: string, selectedId?: string): void => {
    const game = store.getState().game;
    if (game.mode === "zen") {
      advanceTarget(feedback);
      return;
    }

    const lives = game.lives - 1;
    feedbackNonce += 1;
    store.setState((state) => ({
      ...state,
      game: {
        ...state.game,
        lives,
        combo: 0,
        selectionFeedback: selectedId
          ? { id: selectedId, result: "wrong", nonce: feedbackNonce }
          : state.game.selectionFeedback,
      },
    }));
    emit("wrong");

    if (lives <= 0) {
      finishGame();
    } else {
      advanceTarget(feedback);
    }
  };

  const beginPlaying = (): void => {
    const target = chooseTarget(null, 1);
    store.setState((state) => ({
      ...state,
      game: {
        ...state.game,
        phase: "playing",
        round: 1,
        targetId: target.id,
        targetLabel: target.label,
        targetTimeRemaining: 8,
        targetTimeLimit: 8,
        feedback: "Find it before the target timer expires!",
      },
    }));
    emit("start");
  };

  const tick = (): void => {
    const currentTime = now();
    const deltaSeconds = Math.min(
      Math.max((currentTime - previousTime) / 1000, 0),
      0.25,
    );
    previousTime = currentTime;
    const game = store.getState().game;

    if (game.phase === "countdown") {
      countdownRemaining = Math.max(0, countdownRemaining - deltaSeconds);
      const countdown = Math.max(0, Math.ceil(countdownRemaining));
      if (countdown !== previousCountdown && countdown > 0) {
        emit("countdown");
      }
      previousCountdown = countdown;
      store.setState((state) => ({
        ...state,
        game: { ...state.game, countdown },
      }));
      if (countdownRemaining <= 0) beginPlaying();
      return;
    }

    if (game.phase !== "playing") return;

    const hasGlobalTimer = game.mode === "classic";
    const hasTargetTimer = game.mode !== "zen";
    const timeRemaining = hasGlobalTimer
      ? Math.max(0, game.timeRemaining - deltaSeconds)
      : game.timeRemaining;
    const targetTimeRemaining = hasTargetTimer
      ? Math.max(0, game.targetTimeRemaining - deltaSeconds)
      : game.targetTimeRemaining;

    store.setState((state) => ({
      ...state,
      game: { ...state.game, timeRemaining, targetTimeRemaining },
    }));

    if (hasGlobalTimer && timeRemaining <= 0) finishGame();
    else if (hasTargetTimer && targetTimeRemaining <= 0) {
      loseLife("Too slow — new target!");
    }
  };

  return {
    start(mode = "classic") {
      stopTimer();
      const seed = createSeed();
      if (!options.random) random = createSeededRandom(seed);
      countdownRemaining = 3;
      previousCountdown = 3;
      feedbackNonce = 0;
      store.setState((state) => ({
        ...state,
        game: {
          ...state.game,
          phase: "countdown",
          mode,
          score: 0,
          lives: STARTING_LIVES,
          combo: 0,
          round: 0,
          countdown: 3,
          timeRemaining: GAME_DURATION_SECONDS,
          targetTimeRemaining: 8,
          targetTimeLimit: 8,
          targetId: null,
          targetLabel: "Get ready",
          feedback:
            mode === "zen"
              ? "Untimed practice mode"
              : "Three lives. Find every target.",
          selectionFeedback: null,
          seed,
        },
      }));
      previousTime = now();
      timerId = globalThis.setInterval(tick, tickIntervalMs);
      emit("countdown");
    },
    selectShape(shapeId) {
      const game = store.getState().game;
      if (game.phase !== "playing") return;

      if (shapeId !== game.targetId) {
        loseLife("Wrong shape — try the next one!", shapeId);
        return;
      }

      const combo = game.combo + 1;
      const timeBonus =
        game.mode === "zen" ? 0 : Math.ceil(game.targetTimeRemaining * 10);
      const points = 100 * combo + timeBonus;
      feedbackNonce += 1;
      store.setState((state) => ({
        ...state,
        game: {
          ...state.game,
          score: state.game.score + points,
          combo,
          selectionFeedback: {
            id: shapeId,
            result: "correct",
            nonce: feedbackNonce,
          },
        },
      }));
      emit("correct");
      advanceTarget(`Correct! +${points}`);
    },
    togglePause() {
      const phase = store.getState().game.phase;
      if (phase !== "playing" && phase !== "paused") return;
      store.setState((state) => ({
        ...state,
        game: {
          ...state.game,
          phase: phase === "playing" ? "paused" : "playing",
          feedback: phase === "playing" ? "Game paused" : "Back in the rush!",
        },
      }));
      previousTime = now();
    },
    setSoundEnabled(enabled) {
      writePreference(storage, SOUND_KEY, enabled ? "on" : "off");
      store.setState((state) => ({
        ...state,
        game: { ...state.game, soundEnabled: enabled },
      }));
    },
    destroy() {
      stopTimer();
    },
  };
}
