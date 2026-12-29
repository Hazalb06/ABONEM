type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

let sharedContext: AudioContext | null = null;

function moneyAudioContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (sharedContext && sharedContext.state !== "closed") {
    return sharedContext;
  }

  const AudioContextClass =
    window.AudioContext || (window as AudioWindow).webkitAudioContext;
  sharedContext = AudioContextClass ? new AudioContextClass() : null;
  return sharedContext;
}

/**
 * Tarayıcılar sese yalnızca dokunma anında izin verir. Kayıt sunucuda
 * sürerken bu izin geçebilir; bu yüzden düğmeye basılır basılmaz çağrılır.
 */
export function prepareMoneySound(): void {
  try {
    const context = moneyAudioContext();
    if (!context) {
      return;
    }
    void context.resume().catch(() => undefined);
    const silent = context.createBufferSource();
    silent.buffer = context.createBuffer(1, 1, context.sampleRate);
    silent.connect(context.destination);
    silent.start();
  } catch {
    // Ses açılamazsa abonelik kaydı etkilenmez.
  }
}

/** Telifsiz, kısa para sesi. Web Audio ile üretilir. */
export async function playGeneratedMoneySound(): Promise<void> {
  try {
    const context = moneyAudioContext();
    if (!context) {
      return;
    }
    if (context.state !== "running") {
      await context.resume();
    }

    const now = context.currentTime + 0.03;
    const tone = (
      frequency: number,
      start: number,
      duration: number,
      gain: number,
    ) => {
      const oscillator = context.createOscillator();
      const amp = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, start);
      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(amp);
      amp.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    };

    tone(988, now, 0.12, 0.35);
    tone(1319, now + 0.09, 0.45, 0.35);
    tone(2637, now + 0.09, 0.3, 0.12);
  } catch {
    // Ses çalınamazsa abonelik kaydı etkilenmez.
  }
}
