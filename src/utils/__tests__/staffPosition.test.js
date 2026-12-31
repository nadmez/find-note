import { describe, expect, it } from 'vitest';
import {
  BASE_E4_Y,
  DEFAULT_VIEWBOX_HEIGHT,
  DEFAULT_VIEWBOX_MIN_Y,
  STAFF_LINE_STEPS,
  STEP_HEIGHT,
  midiToTreblePosition,
  stepToY,
} from '../staffPosition.js';

describe('midiToTreblePosition', () => {
  it('places E4 (MIDI 64) on the bottom line of the treble staff with no ledger lines', () => {
    const pos = midiToTreblePosition(64);
    expect(pos.staffStep).toBe(0);
    expect(pos.isSharp).toBe(false);
    expect(pos.ledgerSteps).toEqual([]);
    expect(pos.noteY).toBe(BASE_E4_Y);
  });

  it('places F#4 (MIDI 66) in the first space (step 1) with sharp flag and no ledger lines', () => {
    const pos = midiToTreblePosition(66);
    expect(pos.staffStep).toBe(1);
    expect(pos.isSharp).toBe(true);
    expect(pos.ledgerSteps).toEqual([]);
    expect(pos.noteY).toBe(BASE_E4_Y - STEP_HEIGHT);
  });

  it('places C5 (MIDI 72) in the third space (step 5) distinct from Middle C (MIDI 60)', () => {
    const c4 = midiToTreblePosition(60);
    const c5 = midiToTreblePosition(72);

    expect(c4.staffStep).toBe(-2);
    expect(c5.staffStep).toBe(5);
    expect(c5.noteY).toBeLessThan(c4.noteY);
  });

  it('generates one lower ledger line at step -2 for both Middle C (C4) and B3', () => {
    const c4 = midiToTreblePosition(60);
    const b3 = midiToTreblePosition(59);

    expect(c4.ledgerSteps).toEqual([-2]);
    expect(b3.staffStep).toBe(-3);
    expect(b3.ledgerSteps).toEqual([-2]);
  });

  it('generates two lower ledger lines [-2, -4] for A3 (MIDI 57) and none for D4 (MIDI 62)', () => {
    const d4 = midiToTreblePosition(62);
    const a3 = midiToTreblePosition(57);

    expect(d4.staffStep).toBe(-1);
    expect(d4.ledgerSteps).toEqual([]);
    expect(a3.staffStep).toBe(-4);
    expect(a3.ledgerSteps).toEqual([-2, -4]);
  });

  it('generates upper ledger lines starting at A5 (MIDI 81, step 10) while G5 (MIDI 79, step 9) has none', () => {
    const g5 = midiToTreblePosition(79);
    const a5 = midiToTreblePosition(81);
    const c6 = midiToTreblePosition(84);

    expect(g5.staffStep).toBe(9);
    expect(g5.ledgerSteps).toEqual([]);
    expect(a5.staffStep).toBe(10);
    expect(a5.ledgerSteps).toEqual([10]);
    expect(c6.staffStep).toBe(12);
    expect(c6.ledgerSteps).toEqual([10, 12]);
  });

  it('keeps standard viewBox bounds for mid-range notes and expands smoothly for extreme piano keys', () => {
    const mid = midiToTreblePosition(67);
    expect(mid.viewBox.minY).toBe(DEFAULT_VIEWBOX_MIN_Y);
    expect(mid.viewBox.height).toBe(DEFAULT_VIEWBOX_HEIGHT);

    const lowA0 = midiToTreblePosition(21);
    const lowBottom = lowA0.viewBox.minY + lowA0.viewBox.height;
    expect(lowBottom).toBeGreaterThan(lowA0.noteY);

    const highC8 = midiToTreblePosition(108);
    expect(highC8.viewBox.minY).toBeLessThan(highC8.noteY);
  });

  it('exposes the 5 treble staff lines at even steps 0, 2, 4, 6, 8 and returns null for invalid input', () => {
    expect(STAFF_LINE_STEPS).toEqual([0, 2, 4, 6, 8]);
    expect(stepToY(8)).toBe(BASE_E4_Y - 8 * STEP_HEIGHT);
    expect(midiToTreblePosition(null)).toBeNull();
    expect(midiToTreblePosition(undefined)).toBeNull();
  });
});
