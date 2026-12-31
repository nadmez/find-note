import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTuner } from 'react-native-tuner-engine';
import NoteTextDisplay from './src/components/NoteTextDisplay.js';
import TrebleStaff from './src/components/TrebleStaff.js';
import { resolveDisplayedNote } from './src/utils/noteMapper.js';

// Omit `instrument` intentionally: in react-native-tuner-engine, setInstrument()
// resets minFrequency/maxFrequency to 60–1200 Hz, clipping high and low piano keys.
export const PIANO_TUNER_OPTIONS = {
  sampleRate: 48000,
  frameSize: 4096,
  overlapRatio: 0.5,
  minFrequency: 27.5,
  maxFrequency: 4200,
  hpfCutoffHz: 25,
  a4: 440,
  tuning: '',
  onsetDetection: true,
};

export function getListenButtonLabel(isRunning) {
  return isRunning ? 'Dinlemeyi Durdur' : 'Dinlemeyi Başlat';
}

export function getListeningStatusLabel(isRunning) {
  return isRunning ? 'Mikrofon dinleniyor...' : 'Dinleme kapalı';
}

export function formatTunerError(error) {
  if (!error) {
    return null;
  }
  const message = error.message || String(error);
  if (/permission/i.test(message)) {
    return 'Mikrofon izni verilmedi. Lütfen uygulama ayarlarından mikrofon iznini açın.';
  }
  return `Ses motoru hatası: ${message}`;
}

export default function App() {
  const { start, stop, latest, isRunning, error } = useTuner(PIANO_TUNER_OPTIONS);
  const [displayedNote, setDisplayedNote] = useState(null);

  useEffect(() => {
    setDisplayedNote((prev) => resolveDisplayedNote(prev, latest));
  }, [latest]);

  const handleToggleListening = () => {
    if (isRunning) {
      stop();
    } else {
      start();
    }
  };

  const errorMessage = formatTunerError(error);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.statusBadge}>
        <View
          style={[
            styles.statusDot,
            isRunning ? styles.statusDotActive : styles.statusDotIdle,
          ]}
        />
        <Text testID="listening-status" style={styles.statusText}>
          {getListeningStatusLabel(isRunning)}
        </Text>
      </View>

      <View style={styles.content}>
        <NoteTextDisplay note={displayedNote} />
        <TrebleStaff note={displayedNote} />
      </View>

      <View style={styles.footer}>
        {errorMessage && (
          <Text testID="error-message" style={styles.errorText}>
            {errorMessage}
          </Text>
        )}

        <Pressable
          testID="toggle-listen-button"
          onPress={handleToggleListening}
          style={({ pressed }) => [
            styles.button,
            isRunning ? styles.buttonStop : styles.buttonStart,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text testID="toggle-listen-label" style={styles.buttonText}>
            {getListenButtonLabel(isRunning)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? 48 : 60,
    paddingBottom: 32,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  statusBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusDotActive: {
    backgroundColor: '#16A34A',
  },
  statusDotIdle: {
    backgroundColor: '#94A3B8',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  content: {
    width: '100%',
    gap: 20,
  },
  footer: {
    width: '100%',
    gap: 12,
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
    fontWeight: '500',
  },
  button: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonStart: {
    backgroundColor: '#0F172A',
  },
  buttonStop: {
    backgroundColor: '#DC2626',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
