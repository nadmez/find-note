import { describe, expect, it } from 'vitest';
import { frequencyToNote, resolveDisplayedNote } from '../noteMapper.js';

describe('frequencyToNote', () => {
  it('maps Middle C (261.63 Hz) to octave-free letter C and solfege Do with MIDI 60', () => {
    expect(frequencyToNote(261.63)).toEqual({
      midi: 60,
      letter: 'C',
      solfege: 'Do',
      isSharp: false,
    });
  });

  it('maps C#4 / Db4 (277.18 Hz) strictly to sharp notation without octave digits', () => {
    expect(frequencyToNote(277.18)).toEqual({
      midi: 61,
      letter: 'C#',
      solfege: 'Do#',
      isSharp: true,
    });
  });

  it('maps A4 concert pitch (440 Hz) to A / La with MIDI 69', () => {
    expect(frequencyToNote(440)).toEqual({
      midi: 69,
      letter: 'A',
      solfege: 'La',
      isSharp: false,
    });
  });

  it('maps C5 (523.25 Hz) to the same octave-free text C / Do while preserving MIDI 72 for staff placement', () => {
    expect(frequencyToNote(523.25)).toEqual({
      midi: 72,
      letter: 'C',
      solfege: 'Do',
      isSharp: false,
    });
  });

  it('maps all five black keys in octave 4 to sharp-only letter and solfege names', () => {
    const blackKeys = [
      { hz: 277.18, letter: 'C#', solfege: 'Do#' },
      { hz: 311.13, letter: 'D#', solfege: 'Re#' },
      { hz: 369.99, letter: 'F#', solfege: 'Fa#' },
      { hz: 415.3, letter: 'G#', solfege: 'Sol#' },
      { hz: 466.16, letter: 'A#', solfege: 'La#' },
    ];

    for (const key of blackKeys) {
      const mapped = frequencyToNote(key.hz);
      expect(mapped.letter).toBe(key.letter);
      expect(mapped.solfege).toBe(key.solfege);
      expect(mapped.isSharp).toBe(true);
    }
  });

  it('returns null for non-positive, NaN, null, or out-of-MIDI-range frequencies', () => {
    expect(frequencyToNote(0)).toBeNull();
    expect(frequencyToNote(-50)).toBeNull();
    expect(frequencyToNote(Number.NaN)).toBeNull();
    expect(frequencyToNote(null)).toBeNull();
    expect(frequencyToNote(undefined)).toBeNull();
    expect(frequencyToNote(50000)).toBeNull();
  });
});

describe('resolveDisplayedNote', () => {
  it('returns null initially when silence arrives and no previous note exists', () => {
    expect(resolveDisplayedNote(null, null)).toBeNull();
    expect(resolveDisplayedNote(null, { hasPitch: false, frequency: 0 })).toBeNull();
  });

  it('updates to the detected note when a valid pitch event arrives', () => {
    const result = resolveDisplayedNote(null, {
      hasPitch: true,
      frequency: 369.99,
    });

    expect(result).toEqual({
      midi: 66,
      letter: 'F#',
      solfege: 'Fa#',
      isSharp: true,
    });
  });

  it('keeps the last detected note latched when key sound fades to silence', () => {
    const previous = {
      midi: 64,
      letter: 'E',
      solfege: 'Mi',
      isSharp: false,
    };

    expect(
      resolveDisplayedNote(previous, { hasPitch: false, frequency: 0 })
    ).toBe(previous);
    expect(resolveDisplayedNote(previous, null)).toBe(previous);
  });

  it('preserves object identity when consecutive frames detect the same MIDI key', () => {
    const previous = frequencyToNote(440);
    const sameNoteSlightlyOff = resolveDisplayedNote(previous, {
      hasPitch: true,
      frequency: 441.2,
    });

    expect(sameNoteSlightlyOff).toBe(previous);
  });

  it('replaces the previous note when a different piano key is played', () => {
    const previous = frequencyToNote(261.63);
    const next = resolveDisplayedNote(previous, {
      hasPitch: true,
      frequency: 392.0,
    });

    expect(next).toEqual({
      midi: 67,
      letter: 'G',
      solfege: 'Sol',
      isSharp: false,
    });
  });
});
