import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  Pressable: 'Pressable',
  Platform: { OS: 'android' },
  StyleSheet: { create: (styles) => styles },
}));

vi.mock('expo-status-bar', () => ({
  StatusBar: 'StatusBar',
}));

vi.mock('react-native-svg', () => ({
  default: 'Svg',
  Svg: 'Svg',
  G: 'G',
  Line: 'Line',
  Ellipse: 'Ellipse',
  Path: 'Path',
}));

vi.mock('react-native-tuner-engine', () => ({
  useTuner: vi.fn(() => ({
    start: vi.fn(),
    stop: vi.fn(),
    latest: null,
    isRunning: false,
    error: null,
  })),
}));

import {
  PIANO_TUNER_OPTIONS,
  formatTunerError,
  getListenButtonLabel,
  getListeningStatusLabel,
} from '../../App.js';

describe('App piano tuner configuration and UI state helpers', () => {
  it('configures full 88-key piano frequency bounds without setting instrument preset that overrides min/max Hz', () => {
    expect(PIANO_TUNER_OPTIONS.a4).toBe(440);
    expect(PIANO_TUNER_OPTIONS.frameSize).toBe(4096);
    expect(PIANO_TUNER_OPTIONS.minFrequency).toBeLessThanOrEqual(27.5);
    expect(PIANO_TUNER_OPTIONS.maxFrequency).toBeGreaterThanOrEqual(4186);
    expect(PIANO_TUNER_OPTIONS.hpfCutoffHz).toBeLessThanOrEqual(27);
    expect(PIANO_TUNER_OPTIONS.tuning).toBe('');
    expect(PIANO_TUNER_OPTIONS.instrument).toBeUndefined();
  });

  it('returns Turkish button and status labels for stopped and running states', () => {
    expect(getListenButtonLabel(false)).toBe('Dinlemeyi Başlat');
    expect(getListenButtonLabel(true)).toBe('Dinlemeyi Durdur');
    expect(getListeningStatusLabel(false)).toBe('Dinleme kapalı');
    expect(getListeningStatusLabel(true)).toBe('Mikrofon dinleniyor...');
  });

  it('formats microphone permission rejection and generic errors into Turkish messages', () => {
    expect(formatTunerError(null)).toBeNull();
    expect(formatTunerError(new Error('Microphone permission denied'))).toContain(
      'Mikrofon izni verilmedi'
    );
    expect(formatTunerError(new Error('Audio stream failed'))).toBe(
      'Ses motoru hatası: Audio stream failed'
    );
  });
});
