import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Line, Path } from 'react-native-svg';
import {
  DEFAULT_VIEWBOX_HEIGHT,
  DEFAULT_VIEWBOX_MIN_Y,
  STAFF_LINE_STEPS,
  STAFF_WIDTH,
  STEP_HEIGHT,
  midiToTreblePosition,
  stepToY,
} from '../utils/staffPosition.js';

const STAFF_LEFT_X = 24;
const STAFF_RIGHT_X = STAFF_WIDTH - 24;
const NOTE_X = 195;
const LEDGER_HALF_WIDTH = 22;
const SHARP_X = NOTE_X - 33;
const NOTE_RX = 11.5;
const NOTE_RY = STEP_HEIGHT * 0.88;

// Vector G-clef (Sol Anahtarı) path whose inner spiral centers on G4 (y = 122).
const TREBLE_CLEF_PATH = [
  'M 56 159',
  'C 53 159, 52 164, 56 166',
  'C 61 168, 66 164, 66 156',
  'L 69 48',
  'C 69 40, 78 42, 79 52',
  'C 80 65, 51 94, 51 121',
  'C 51 136, 63 141, 75 140',
  'C 86 139, 90 127, 86 116',
  'C 82 106, 67 105, 62 115',
  'C 58 123, 63 132, 71 130',
  'C 76 129, 78 123, 74 119',
].join(' ');

function renderSharpSymbol(centerX, centerY) {
  return (
    <G testID="note-sharp">
      <Line
        x1={centerX - 3.5}
        y1={centerY - 11}
        x2={centerX - 3.5}
        y2={centerY + 11}
        stroke="#0F172A"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Line
        x1={centerX + 3.5}
        y1={centerY - 12}
        x2={centerX + 3.5}
        y2={centerY + 10}
        stroke="#0F172A"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Line
        x1={centerX - 8}
        y1={centerY - 2.5}
        x2={centerX + 8}
        y2={centerY - 5.5}
        stroke="#0F172A"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <Line
        x1={centerX - 8}
        y1={centerY + 5.5}
        x2={centerX + 8}
        y2={centerY + 2.5}
        stroke="#0F172A"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
    </G>
  );
}

export default function TrebleStaff({ note }) {
  const position = note ? midiToTreblePosition(note.midi) : null;
  const viewBoxMinY = position ? position.viewBox.minY : DEFAULT_VIEWBOX_MIN_Y;
  const viewBoxHeight = position
    ? position.viewBox.height
    : DEFAULT_VIEWBOX_HEIGHT;

  return (
    <View style={styles.container}>
      <Svg
        width="100%"
        height={220}
        viewBox={`0 ${viewBoxMinY} ${STAFF_WIDTH} ${viewBoxHeight}`}
      >
        {STAFF_LINE_STEPS.map((step) => {
          const lineY = stepToY(step);
          return (
            <Line
              key={step}
              testID="staff-line"
              x1={STAFF_LEFT_X}
              y1={lineY}
              x2={STAFF_RIGHT_X}
              y2={lineY}
              stroke="#334155"
              strokeWidth={1.6}
            />
          );
        })}

        <Path
          testID="treble-clef"
          d={TREBLE_CLEF_PATH}
          fill="none"
          stroke="#0F172A"
          strokeWidth={3.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {position &&
          position.ledgerYs.map((ledgerY) => (
            <Line
              key={ledgerY}
              testID="ledger-line"
              x1={NOTE_X - LEDGER_HALF_WIDTH}
              y1={ledgerY}
              x2={NOTE_X + LEDGER_HALF_WIDTH}
              y2={ledgerY}
              stroke="#334155"
              strokeWidth={1.8}
            />
          ))}

        {position &&
          position.isSharp &&
          renderSharpSymbol(SHARP_X, position.noteY)}

        {position && (
          <Ellipse
            testID="note-head"
            cx={NOTE_X}
            cy={position.noteY}
            rx={NOTE_RX}
            ry={NOTE_RY}
            fill="#0F172A"
          />
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
