import { settings } from "./store";

type Sound = "bonk" | "easy" | "hard" | "skip" | "end" | "win";

/** Each note slides from one pitch to another: [from Hz, to Hz, start s, length s]. */
const sounds: Record<Sound, [number, number, number, number][]> = {
  bonk: [[190, 55, 0, 0.22]],
  easy: [[520, 700, 0, 0.1]],
  hard: [
    [520, 620, 0, 0.09],
    [780, 980, 0.09, 0.13],
  ],
  skip: [[360, 300, 0, 0.08]],
  end: [
    [440, 430, 0, 0.16],
    [330, 320, 0.18, 0.3],
  ],
  win: [
    [523, 530, 0, 0.12],
    [659, 665, 0.12, 0.12],
    [784, 790, 0.24, 0.12],
    [1047, 1060, 0.36, 0.35],
  ],
};

let audio: AudioContext | undefined;

/** Browsers only allow sound after a tap, so call this from one before the first sound. */
export function wakeSound() {
  if (!settings.get().sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    audio = undefined;
  }
}

export function play(sound: Sound) {
  const { sound: soundOn, vibration } = settings.get();
  if (vibration && sound === "bonk") navigator.vibrate?.([60, 30, 90]);
  if (!soundOn) return;

  wakeSound();
  if (!audio) return;

  for (const [from, to, start, length] of sounds[sound]) {
    const at = audio.currentTime + start;
    const note = audio.createOscillator();
    const volume = audio.createGain();
    note.type = sound === "bonk" ? "sine" : "triangle";
    note.frequency.setValueAtTime(from, at);
    note.frequency.exponentialRampToValueAtTime(to, at + length);
    volume.gain.setValueAtTime(sound === "bonk" ? 0.5 : 0.18, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + length);
    note.connect(volume).connect(audio.destination);
    note.start(at);
    note.stop(at + length);
  }
}
