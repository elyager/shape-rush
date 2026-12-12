export type GamePhase =
  | "menu"
  | "countdown"
  | "playing"
  | "paused"
  | "gameOver";

export type GameMode = "classic" | "survival" | "zen";
export type SelectionResult = "correct" | "wrong";
export type RunRank = "S+" | "S" | "A" | "B" | "C" | "D";

export type SelectionFeedback = {
  id: string;
  result: SelectionResult;
  nonce: number;
  points: number;
  combo: number;
  fever: boolean;
  callout: string;
  bonusText: string;
} | null;

export type GameState = {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  highScore: number;
  lives: number;
  combo: number;
  bestCombo: number;
  fever: boolean;
  feverProgress: number;
  hits: number;
  misses: number;
  fastestHitMs: number | null;
  badges: string[];
  latestToast: string;
  toastNonce: number;
  rank: RunRank;
  xp: number;
  level: number;
  lastXpGain: number;
  round: number;
  countdown: number;
  timeRemaining: number;
  targetTimeRemaining: number;
  targetTimeLimit: number;
  targetId: string | null;
  targetLabel: string;
  feedback: string;
  selectionFeedback: SelectionFeedback;
  soundEnabled: boolean;
  seed: number;
};
