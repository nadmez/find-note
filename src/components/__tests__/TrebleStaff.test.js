import React from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  View: 'View',
  StyleSheet: { create: (styles) => styles },
}));

vi.mock('react-native-svg', () => ({
  default: 'Svg',
  Svg: 'Svg',
  G: 'G',
  Line: 'Line',
  Ellipse: 'Ellipse',
  Path: 'Path',
}));

import { BASE_E4_Y, STEP_HEIGHT } from '../../utils/staffPosition.js';
import TrebleStaff from '../TrebleStaff.js';

function findAllByTestId(node, targetId, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  if (node.props?.testID === targetId) acc.push(node);
  const children = React.Children.toArray(node.props?.children);
  for (const child of children) {
    findAllByTestId(child, targetId, acc);
  }
  return acc;
}

describe('TrebleStaff', () => {
  it('renders 5 staff lines and treble clef with no notehead when note is null', () => {
    const tree = TrebleStaff({ note: null });

    expect(findAllByTestId(tree, 'staff-line')).toHaveLength(5);
    expect(findAllByTestId(tree, 'treble-clef')).toHaveLength(1);
    expect(findAllByTestId(tree, 'note-head')).toHaveLength(0);
    expect(findAllByTestId(tree, 'ledger-line')).toHaveLength(0);
    expect(findAllByTestId(tree, 'note-sharp')).toHaveLength(0);
  });

  it('renders a stemless filled black ellipse on Middle C with 1 ledger line and no sharp', () => {
    const tree = TrebleStaff({
      note: { midi: 60, letter: 'C', solfege: 'Do', isSharp: false },
    });

    const heads = findAllByTestId(tree, 'note-head');
    const ledgers = findAllByTestId(tree, 'ledger-line');

    expect(heads).toHaveLength(1);
    expect(heads[0].type).toBe('Ellipse');
    expect(heads[0].props.cy).toBe(BASE_E4_Y + 2 * STEP_HEIGHT);
    expect(ledgers).toHaveLength(1);
    expect(ledgers[0].props.y1).toBe(BASE_E4_Y + 2 * STEP_HEIGHT);
    expect(findAllByTestId(tree, 'note-sharp')).toHaveLength(0);
  });

  it('renders a sharp symbol next to the black ellipse when a black key (F#4) is played', () => {
    const tree = TrebleStaff({
      note: { midi: 66, letter: 'F#', solfege: 'Fa#', isSharp: true },
    });

    const heads = findAllByTestId(tree, 'note-head');
    const sharps = findAllByTestId(tree, 'note-sharp');

    expect(heads).toHaveLength(1);
    expect(heads[0].props.cy).toBe(BASE_E4_Y - STEP_HEIGHT);
    expect(sharps).toHaveLength(1);
    expect(findAllByTestId(tree, 'ledger-line')).toHaveLength(0);
  });
});
