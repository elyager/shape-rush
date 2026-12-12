import type { AppStore } from "../state/store";
import {
  createSeededRandom,
  pickWithoutImmediateRepeat,
  type RandomSource,
} from "./random";
import type { GameMode, RunRank } from "./types";

export type GameEvent =
  | "start"
  | "correct"
  | "wrong"
  | "countdown"
  | "gameOver"
  | "fever"
  | "bonus";

export type GameEventContext = {
  combo?: number;
  fever?: boolean;
};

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
  onEvent?: (event: GameEvent, context?: GameEventContext) => void;
};

export const GAME_DURATION_SECONDS = 60;
export const STARTING_LIVES = 3;
export const FEVER_COMBO_THRESHOLD = 5;
export const XP_PER_LEVEL = 500;
const HIGH_SCORE_KEY = "shape-rush-high-score";
const SOUND_KEY = "shape-rush-sound";
const XP_KEY = "shape-rush-xp";

export function targetDurationForRound(round: number): number {
  return Math.max(3, 8 - (round - 1) * 0.2);
}

export function levelFromXp(xp: number): number {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

export function rankForRun(
  score: number,
  bestCombo: number,
  hits: number,
  misses: number,
): RunRank {
  const accuracy = hits + misses > 0 ? hits / (hits + misses) : 0;
  if (score >= 4500 || (score >= 3000 && bestCombo >= 10 && accuracy >= 0.9)) {
    return "S+";
  }
  if (score >= 2500 || (bestCombo >= 8 && accuracy >= 0.85)) return "S";
  if (score >= 1500 || bestCombo >= 5) return "A";
  if (score >= 800 || hits >= 5) return "B";
  if (score >= 300 || hits >= 2) return "C";
  return "D";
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
  let targetShownAt = 0;
  let countdownRemaining = 3;
  let previousCountdown = 3;
  let feedbackNonce = 0;
  let toastNonce = 0;

  const initialXp = readNumber(storage, XP_KEY);
  store.setState((state) => ({
    ...state,
    game: {
      ...state.game,
      highScore: readNumber(storage, HIGH_SCORE_KEY),
      soundEnabled: readSoundPreference(storage),
      xp: initialXp,
      level: levelFromXp(initialXp),
    },
  }));

  const emit = (event: GameEvent, context?: GameEventContext): void => {
    if (store.getState().game.soundEnabled) {
      options.onEvent?.(event, context);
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

    const badges = [...game.badges];
    const totalAttempts = game.hits + game.misses;
    if (
      game.hits >= 5 &&
      totalAttempts > 0 &&
      game.hits / totalAttempts >= 0.9 &&
      !badges.includes("Sharpshooter")
    ) {
      badges.push("Sharpshooter");
    }

    const rank = rankForRun(game.score, game.bestCombo, game.hits, game.misses);
    const xpGain = Math.max(
      25,
      Math.round(game.score * 0.12) + game.hits * 15 + badges.length * 40,
    );
    const nextXp = game.xp + xpGain;
    const nextLevel = levelFromXp(nextXp);
    writePreference(storage, XP_KEY, String(nextXp));

    store.setState((state) => ({
      ...state,
      game: {
        ...state.game,
        phase: "gameOver",
        highScore,
        fever: false,
        badges,
        rank,
        xp: nextXp,
        level: nextLevel,
        lastXpGain: xpGain,
        targetId: null,
        targetLabel: "Run complete",
        feedback: `Final score: ${state.game.score}`,
      },
    }));
    emit("gameOver");
  };

  const advanceTarget = (feedback: string): void => {
    targetShownAt = now();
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
      feedbackNonce += 1;
      store.setState((state) => ({
        ...state,
        game: {
          ...state.game,
          combo: 0,
          fever: false,
          feverProgress: 0,
          misses: state.game.misses + 1,
          selectionFeedback: selectedId
            ? {
                id: selectedId,
                result: "wrong",
                nonce: feedbackNonce,
                points: 0,
                combo: 0,
                fever: false,
                callout: "Oops!",
                bonusText: "",
              }
            : state.game.selectionFeedback,
        },
      }));
      emit("wrong");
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
        fever: false,
        feverProgress: 0,
        misses: state.game.misses + 1,
        selectionFeedback: selectedId
          ? {
              id: selectedId,
              result: "wrong",
              nonce: feedbackNonce,
              points: 0,
              combo: 0,
              fever: false,
              callout: "MISS!",
              bonusText: "",
            }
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
    targetShownAt = now();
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
        feedback: "Find it fast to build Fever!",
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
      toastNonce = 0;
      store.setState((state) => ({
        ...state,
        game: {
          ...state.game,
          phase: "countdown",
          mode,
          score: 0,
          lives: STARTING_LIVES,
          combo: 0,
          bestCombo: 0,
          fever: false,
          feverProgress: 0,
          hits: 0,
          misses: 0,
          fastestHitMs: null,
          badges: [],
          latestToast: "",
          toastNonce: 0,
          rank: "C",
          lastXpGain: 0,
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
              : "Hit 5 in a row to ignite FEVER ×2!",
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
        loseLife("Wrong shape — combo broken!", shapeId);
        return;
      }

      const hitMs = Math.max(0, Math.round(now() - targetShownAt));
      const combo = game.combo + 1;
      const bestCombo = Math.max(game.bestCombo, combo);
      const feverJustActivated = !game.fever && combo >= FEVER_COMBO_THRESHOLD;
      const fever = combo >= FEVER_COMBO_THRESHOLD;
      const feverProgress = fever
        ? 1
        : Math.min(1, combo / FEVER_COMBO_THRESHOLD);
      const timeBonus =
        game.mode === "zen" ? 0 : Math.ceil(game.targetTimeRemaining * 10);
      const basePoints = 100 * combo + timeBonus;
      const points = fever ? basePoints * 2 : basePoints;
      const nextScore = game.score + points;

      const speedRatio =
        game.targetTimeLimit > 0
          ? game.targetTimeRemaining / game.targetTimeLimit
          : 0;
      let callout = "NICE!";
      if (feverJustActivated) callout = "FEVER ×2!";
      else if (game.mode !== "zen" && speedRatio >= 0.72) callout = "LIGHTNING!";
      else if (game.mode !== "zen" && speedRatio >= 0.45) callout = "SWIFT!";
      else if (fever) callout = "FEVER HIT!";

      const bonuses: string[] = [];
      let timeRemaining = game.timeRemaining;
      let lives = game.lives;
      let earnedBonus = false;

      if (game.mode === "classic" && combo % 5 === 0) {
        timeRemaining = Math.min(GAME_DURATION_SECONDS + 15, timeRemaining + 3);
        bonuses.push("+3s TIME");
        earnedBonus = true;
      }
      if (game.mode !== "zen" && combo % 8 === 0 && lives < STARTING_LIVES) {
        lives += 1;
        bonuses.push("+1 ♥ LIFE");
        earnedBonus = true;
      }

      const badges = [...game.badges];
      let latestToast = game.latestToast;
      let nextToastNonce = game.toastNonce;
      const unlockBadge = (badge: string, label: string): void => {
        if (!badges.includes(badge)) {
          badges.push(badge);
          toastNonce += 1;
          nextToastNonce = toastNonce;
          latestToast = `★ ${badge} — ${label}`;
        }
      };

      if (feverJustActivated) {
        unlockBadge("On Fire", "5× Fever Mode activated!");
      }
      if (combo >= 10) {
        unlockBadge("Unstoppable", "10× streak!");
      }
      if (hitMs > 0 && hitMs <= 1200) {
        unlockBadge("Lightning Reflex", "Hit under 1.2s!");
      }
      if (nextScore >= 2500) {
        unlockBadge("High Roller", "2,500+ points!");
      }

      const fastestHitMs =
        game.fastestHitMs === null
          ? hitMs
          : Math.min(game.fastestHitMs, hitMs);
      const bonusText = bonuses.join(" · ");

      feedbackNonce += 1;
      store.setState((state) => ({
        ...state,
        game: {
          ...state.game,
          score: nextScore,
          lives,
          timeRemaining,
          combo,
          bestCombo,
          fever,
          feverProgress,
          hits: state.game.hits + 1,
          fastestHitMs,
          badges,
          latestToast,
          toastNonce: nextToastNonce,
          selectionFeedback: {
            id: shapeId,
            result: "correct",
            nonce: feedbackNonce,
            points,
            combo,
            fever,
            callout,
            bonusText,
          },
        },
      }));

      emit("correct", { combo, fever });
      if (feverJustActivated) emit("fever", { combo, fever });
      else if (earnedBonus) emit("bonus", { combo, fever });

      const feedbackLine = bonusText
        ? `${callout} +${points} (${bonusText})`
        : `${callout} +${points}`;
      advanceTarget(feedbackLine);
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
