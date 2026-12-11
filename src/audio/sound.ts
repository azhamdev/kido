let audioContext: AudioContext | null = null;

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  if (audioContext !== null) {
    return audioContext;
  }

  const AudioContextConstructor =
    window.AudioContext ?? (window as AudioWindow).webkitAudioContext;

  if (AudioContextConstructor === undefined) {
    return null;
  }

  audioContext = new AudioContextConstructor();
  return audioContext;
}

interface ToneOptions {
  readonly frequency: number;
  readonly endFrequency?: number;
  readonly duration: number;
  readonly type: OscillatorType;
  readonly volume: number;
  readonly delay?: number;
}

function playTone(context: AudioContext, options: ToneOptions): void {
  const startAt = context.currentTime + (options.delay ?? 0);
  const endAt = startAt + options.duration;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = options.type;
  oscillator.frequency.setValueAtTime(options.frequency, startAt);
  if (options.endFrequency !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(options.endFrequency, endAt);
  }

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(options.volume, startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(startAt);
  oscillator.stop(endAt + 0.02);
}

function withContext(play: (context: AudioContext) => void): void {
  const context = getContext();
  if (context === null) {
    return;
  }
  if (context.state === 'suspended') {
    void context.resume();
  }
  play(context);
}

export function playBlockClick(): void {
  withContext((context) => {
    playTone(context, {
      frequency: 640,
      endFrequency: 780,
      duration: 0.07,
      type: 'triangle',
      volume: 0.06,
    });
  });
}

export function playStep(): void {
  withContext((context) => {
    playTone(context, {
      frequency: 320,
      endFrequency: 440,
      duration: 0.12,
      type: 'sine',
      volume: 0.07,
    });
  });
}

export function playBump(): void {
  withContext((context) => {
    playTone(context, {
      frequency: 170,
      endFrequency: 80,
      duration: 0.2,
      type: 'sawtooth',
      volume: 0.09,
    });
  });
}

export function playCollect(): void {
  withContext((context) => {
    playTone(context, {
      frequency: 880,
      duration: 0.1,
      type: 'sine',
      volume: 0.06,
    });
    playTone(context, {
      frequency: 1175,
      duration: 0.12,
      type: 'sine',
      volume: 0.05,
      delay: 0.07,
    });
  });
}

export function playWin(): void {
  withContext((context) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((frequency, index) => {
      playTone(context, {
        frequency,
        duration: 0.18,
        type: 'triangle',
        volume: 0.08,
        delay: index * 0.12,
      });
    });
  });
}
