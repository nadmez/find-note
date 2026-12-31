const SEMITONES_PER_OCTAVE = 12;
const DIATONIC_STEPS_PER_OCTAVE = 7;

// Natural diatonic step index within an octave (C=0, D=1, E=2, F=3, G=4, A=5, B=6)
const DIATONIC_STEPS_BY_PITCH_CLASS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const SHARP_BY_PITCH_CLASS = [
  false,
  true,
  false,
  true,
  false,
  false,
  true,
  false,
  true,
  false,
  true,
  false,
];

// E4 (octave 4, diatonic step 2) sits on the bottom line of the treble staff.
const TREBLE_E4_ABSOLUTE_STEP = 4 * DIATONIC_STEPS_PER_OCTAVE + 2;

export const STAFF_LINE_STEPS = [0, 2, 4, 6, 8];
export const STAFF_WIDTH = 340;
export const STEP_HEIGHT = 9;
export const BASE_E4_Y = 140;
export const DEFAULT_VIEWBOX_MIN_Y = 10;
export const DEFAULT_VIEWBOX_HEIGHT = 200;
const VIEWBOX_PADDING_Y = 28;

export function stepToY(staffStep) {
  return BASE_E4_Y - staffStep * STEP_HEIGHT;
}

function computeLedgerSteps(staffStep) {
  const steps = [];
  if (staffStep <= -2) {
    for (let s = -2; s >= staffStep; s -= 2) {
      steps.push(s);
    }
  } else if (staffStep >= 10) {
    for (let s = 10; s <= staffStep; s += 2) {
      steps.push(s);
    }
  }
  return steps;
}

function computeViewBox(noteY) {
  const defaultMaxY = DEFAULT_VIEWBOX_MIN_Y + DEFAULT_VIEWBOX_HEIGHT;
  const minY = Math.min(DEFAULT_VIEWBOX_MIN_Y, noteY - VIEWBOX_PADDING_Y);
  const maxY = Math.max(defaultMaxY, noteY + VIEWBOX_PADDING_Y);

  return {
    minY,
    width: STAFF_WIDTH,
    height: maxY - minY,
  };
}

export function midiToTreblePosition(midi) {
  if (typeof midi !== 'number' || !Number.isInteger(midi)) {
    return null;
  }

  const pitchClass =
    ((midi % SEMITONES_PER_OCTAVE) + SEMITONES_PER_OCTAVE) %
    SEMITONES_PER_OCTAVE;
  const octave = Math.floor(midi / SEMITONES_PER_OCTAVE) - 1;
  const diatonicStep = DIATONIC_STEPS_BY_PITCH_CLASS[pitchClass];
  const absoluteStep = octave * DIATONIC_STEPS_PER_OCTAVE + diatonicStep;
  const staffStep = absoluteStep - TREBLE_E4_ABSOLUTE_STEP;
  const ledgerSteps = computeLedgerSteps(staffStep);
  const noteY = stepToY(staffStep);

  return {
    staffStep,
    isSharp: SHARP_BY_PITCH_CLASS[pitchClass],
    noteY,
    ledgerSteps,
    ledgerYs: ledgerSteps.map(stepToY),
    viewBox: computeViewBox(noteY),
  };
}
