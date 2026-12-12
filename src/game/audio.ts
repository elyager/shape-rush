import type { GameEvent, GameEventContext } from "./GameController";

export type GameAudio = {
  play: (event: GameEvent, context?: GameEventContext) => void;
  destroy: () => void;
};

// Bright pentatonic scale (C5 -> C7) for pitch-escalating combo chimes
const COMBO_SCALE = [
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98,
  1760.0, 2093.0,
];

export function createGameAudio(): GameAudio {
  let context: AudioContext | null = null;
  let noiseBuffer: AudioBuffer | null = null;

  const ensureContext = (): AudioContext => {
    context ??= new AudioContext();
    void context.resume();
    return context;
  };

  const getNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
    if (noiseBuffer) return noiseBuffer;
    const sampleCount = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.35));
    }
    noiseBuffer = buffer;
    return buffer;
  };

  const playTone = (
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    type: "sine" | "triangle" | "sawtooth" | "square" = "sine",
    delay = 0,
  ): void => {
    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      startTime + duration,
    );
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration + 0.02);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  };

  const playExplosionPop = (ctx: AudioContext, strong: boolean): void => {
    const now = ctx.currentTime;
    // Crisp filtered noise burst
    const source = ctx.createBufferSource();
    source.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(strong ? 1400 : 850, now);
    filter.Q.setValueAtTime(1.1, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(strong ? 0.14 : 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (strong ? 0.22 : 0.14));
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(now);

    // Punchy sub-bass thump
    playTone(ctx, strong ? 170 : 120, 42, strong ? 0.18 : 0.11, strong ? 0.12 : 0.07, "triangle");
  };

  return {
    play(event, eventContext) {
      try {
        const ctx = ensureContext();
        switch (event) {
          case "start":
            playTone(ctx, 440, 660, 0.12, 0.06, "triangle");
            playTone(ctx, 660, 880, 0.14, 0.06, "triangle", 0.08);
            break;
          case "countdown":
            playTone(ctx, 360, 340, 0.1, 0.055, "sine");
            break;
          case "correct": {
            const combo = Math.max(1, eventContext?.combo ?? 1);
            const note =
              COMBO_SCALE[Math.min(combo - 1, COMBO_SCALE.length - 1)];
            const fever = Boolean(eventContext?.fever);
            playExplosionPop(ctx, fever || combo >= 3);
            playTone(ctx, note, note * 1.25, 0.14, 0.07, "triangle");
            if (fever) {
              playTone(ctx, note * 1.5, note * 2, 0.16, 0.05, "sine", 0.05);
            }
            break;
          }
          case "fever":
            playTone(ctx, 523.25, 659.25, 0.11, 0.07, "triangle", 0);
            playTone(ctx, 659.25, 783.99, 0.11, 0.07, "triangle", 0.07);
            playTone(ctx, 783.99, 1046.5, 0.18, 0.08, "triangle", 0.14);
            playTone(ctx, 1046.5, 1318.5, 0.24, 0.07, "sine", 0.22);
            break;
          case "bonus":
            playTone(ctx, 880, 1174.66, 0.1, 0.06, "sine", 0.04);
            playTone(ctx, 1174.66, 1567.98, 0.14, 0.06, "sine", 0.12);
            break;
          case "wrong":
            playExplosionPop(ctx, false);
            playTone(ctx, 195, 110, 0.18, 0.07, "sawtooth");
            break;
          case "gameOver":
            playTone(ctx, 392, 330, 0.15, 0.06, "triangle", 0);
            playTone(ctx, 330, 262, 0.18, 0.06, "triangle", 0.12);
            playTone(ctx, 262, 165, 0.28, 0.065, "sawtooth", 0.26);
            break;
        }
      } catch {
        // Audio is optional and may be unavailable in restricted browsers.
      }
    },
    destroy() {
      if (context) void context.close();
      context = null;
      noiseBuffer = null;
    },
  };
}
