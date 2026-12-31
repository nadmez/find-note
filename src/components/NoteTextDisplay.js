import { StyleSheet, Text, View } from 'react-native';

const EMPTY_LABEL = '—';

export default function NoteTextDisplay({ note }) {
  const letterText = note ? note.letter : EMPTY_LABEL;
  const solfegeText = note ? note.solfege : EMPTY_LABEL;

  return (
    <View style={styles.card}>
      <Text testID="note-letter" style={styles.letterText}>
        {letterText}
      </Text>
      <View style={styles.divider} />
      <Text testID="note-solfege" style={styles.solfegeText}>
        {solfegeText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  letterText: {
    fontSize: 72,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 1,
    lineHeight: 82,
  },
  divider: {
    width: 64,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginVertical: 10,
    borderRadius: 1,
  },
  solfegeText: {
    fontSize: 40,
    fontWeight: '600',
    color: '#334155',
    lineHeight: 48,
  },
});
