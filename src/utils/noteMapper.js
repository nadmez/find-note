const A4_FREQUENCY = 440;
const A4_MIDI = 69;
const SEMITONES_PER_OCTAVE = 12;
const MIN_MIDI = 0;
const MAX_MIDI = 127;

const LETTER_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

const SOLFEGE_NAMES = [
  'Do',
  'Do#',
  'Re',
  'Re#',
  'Mi',
  'Fa',
  'Fa#',
  'Sol',
  'Sol#',
  'La',
  'La#',
  'Si',
];

export function frequencyToNote(frequency) {
  if (
    typeof frequency !== 'number' ||
    !Number.isFinite(frequency) ||
    frequency <= 0
  ) {
    return null;
  }

  const midi = Math.round(
    A4_MIDI + SEMITONES_PER_OCTAVE * Math.log2(frequency / A4_FREQUENCY)
  );

  if (midi < MIN_MIDI || midi > MAX_MIDI) {
    return null;
  }

  const pitchClass =
    ((midi % SEMITONES_PER_OCTAVE) + SEMITONES_PER_OCTAVE) %
    SEMITONES_PER_OCTAVE;
  const letter = LETTER_NAMES[pitchClass];

  return {
    midi,
    letter,
    solfege: SOLFEGE_NAMES[pitchClass],
    isSharp: letter.endsWith('#'),
  };
}

export function resolveDisplayedNote(previousNote, pitchEvent) {
  if (!pitchEvent || !pitchEvent.hasPitch) {
    return previousNote;
  }

  const nextNote = frequencyToNote(pitchEvent.frequency);
  if (!nextNote) {
    return previousNote;
  }

  if (previousNote && previousNote.midi === nextNote.midi) {
    return previousNote;
  }

  return nextNote;
}
