import { Howl, Howler } from 'howler';
import { AMBIENCE, EFFECTS, render, type SoundDef } from './soundDesign';

/** A 16-bit mono WAV as a data URI: works offline and has nothing to download. */
function toWav(samples: Float32Array, rate: number): string {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const word = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  word(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  word(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  word(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true));
  const bytes = new Uint8Array(view.buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const load = (def: SoundDef, loop = false) =>
  new Howl({ src: [toWav(render(def, loop), def.rate)], format: ['wav'], volume: loop ? 0 : def.volume, loop });

const MUTE_KEY = 'tb_muted';
const FADE_MS = 3500;

type Effect = keyof typeof EFFECTS;
type Ambience = keyof typeof AMBIENCE;

// Sounds are made the first time they are needed, not while the page is loading
const effects: Partial<Record<Effect, Howl>> = {};
const beds: Partial<Record<Ambience, Howl>> = {};
let bed: Ambience | null = null;
let wanted: Ambience | null = null;
const holds = new Set<string>();

/** Bring the background sound in line with what is wanted, always by fading. */
function settleAmbience() {
  const next = holds.size || soundEngine.muted ? null : wanted;
  if (next === bed) return;
  const old = bed && beds[bed];
  bed = next;
  if (old) {
    old.fade(old.volume(), 0, FADE_MS / 2);
    old.once('fade', () => { if (old.volume() === 0) old.pause(); });
  }
  if (next) {
    const howl = (beds[next] ??= load(AMBIENCE[next], true));
    if (!howl.playing()) howl.play();
    howl.fade(howl.volume(), AMBIENCE[next].volume, FADE_MS);
  }
}

const readMuted = () => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
};

export const soundEngine = {
  /** The visitor's choice; kept between visits. */
  muted: readMuted(),

  setMute(isMuted: boolean) {
    this.muted = isMuted;
    Howler.mute(isMuted);
    try {
      localStorage.setItem(MUTE_KEY, isMuted ? '1' : '0');
    } catch {
      /* storage unavailable: the choice lasts for this visit */
    }
    settleAmbience();
  },

  play(effect: Effect) {
    if (!this.muted) (effects[effect] ??= load(EFFECTS[effect])).play();
  },

  playClick(isSpace = false) { this.play(isSpace ? 'clack' : 'click'); },
  playError() { this.play('error'); },
  playStreak() { this.play('streak'); },
  playVictory() { this.play('victory'); },
  playLessonComplete() { this.play('lessonComplete'); },
  playLevelUnlock() { this.play('levelUnlock'); },
  playStarEarn() { this.play('starEarn'); },
  playGameJump() { this.play('gameJump'); },
  playGameFall() { this.play('gameFall'); },
  playGameOver() { this.play('gameOver'); },
  playPop() { this.play('hoverPop'); },

  /** Calm background for the time of day; null fades it out. Asking for the same one again changes nothing. */
  setAmbience(kind: Ambience | null) {
    wanted = kind;
    settleAmbience();
  },

  /** Silence the background while something else needs quiet (a hidden tab, a game with its own music). */
  holdAmbience(reason: string, on: boolean) {
    if (on) holds.add(reason);
    else holds.delete(reason);
    settleAmbience();
  },
};

Howler.mute(soundEngine.muted);
