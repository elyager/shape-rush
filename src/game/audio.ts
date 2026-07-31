import type { GameEvent } from "./GameController";

export type GameAudio = {
  play: (event: GameEvent) => void;
  destroy: () => void;
};

export function createGameAudio(): GameAudio {
  let context: AudioContext | null = null;

  const frequencies: Record<GameEvent, [number, number]> = {
    start: [440, 660],
    correct: [660, 990],
    wrong: [180, 120],
    countdown: [330, 330],
    gameOver: [300, 110],
  };

  return {
    play(event) {
      try {
        context ??= new AudioContext();
        void context.resume();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const [start, end] = frequencies[event];
        const currentTime = context.currentTime;
        oscillator.type = event === "wrong" ? "sawtooth" : "sine";
        oscillator.frequency.setValueAtTime(start, currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(
          end,
          currentTime + 0.12,
        );
        gain.gain.setValueAtTime(0.06, currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, currentTime + 0.16);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(currentTime);
        oscillator.stop(currentTime + 0.17);
      } catch {
        // Audio is optional and may be unavailable in restricted browsers.
      }
    },
    destroy() {
      if (context) void context.close();
      context = null;
    },
  };
}
