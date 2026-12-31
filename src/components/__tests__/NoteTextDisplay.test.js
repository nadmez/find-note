import React from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  StyleSheet: { create: (styles) => styles },
}));

import NoteTextDisplay from '../NoteTextDisplay.js';

function findByTestId(node, targetId) {
  if (!node || typeof node !== 'object') return null;
  if (node.props?.testID === targetId) return node;
  const children = React.Children.toArray(node.props?.children);
  for (const child of children) {
    const found = findByTestId(child, targetId);
    if (found) return found;
  }
  return null;
}

describe('NoteTextDisplay', () => {
  it('renders em-dash placeholders on both rows before any piano key is played', () => {
    const tree = NoteTextDisplay({ note: null });

    expect(findByTestId(tree, 'note-letter')?.props.children).toBe('—');
    expect(findByTestId(tree, 'note-solfege')?.props.children).toBe('—');
  });

  it('renders letter name on top and solfege name below without octave digits', () => {
    const tree = NoteTextDisplay({
      note: { midi: 66, letter: 'F#', solfege: 'Fa#', isSharp: true },
    });

    expect(findByTestId(tree, 'note-letter')?.props.children).toBe('F#');
    expect(findByTestId(tree, 'note-solfege')?.props.children).toBe('Fa#');
  });
});
