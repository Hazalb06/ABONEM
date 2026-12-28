/** Telifsiz, kısa para sesi. Web Audio ile üretilir. */
export function playGeneratedMoneySound(): void {
  if (typeof window === "undefined") {
    return;
  }

  const AudioContextClass =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  const context = new AudioContextClass();
  const now = context.currentTime;

  function tone(frequency: number, start: number, duration: number, gain: number) {
    const oscillator = context.createOscillator();
    const amp = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(frequency, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(amp);
    amp.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  tone(880, now, 0.09, 0.08);
  tone(1174, now + 0.08, 0.12, 0.07);
  tone(1568, now + 0.16, 0.16, 0.05);

  window.setTimeout(() => {
    void context.close();
  }, 500);
}
