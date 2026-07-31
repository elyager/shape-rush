export type GamePhase =
  | "menu"
  | "countdown"
  | "playing"
  | "paused"
  | "gameOver";

export type GameMode = "classic" | "survival" | "zen";
export type SelectionResult = "correct" | "wrong";

export type SelectionFeedback = {
  id: string;
  result: SelectionResult;
  nonce: number;
} | null;

export type GameState = {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  highScore: number;
  lives: number;
  combo: number;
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
