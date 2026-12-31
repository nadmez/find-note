const fs = require('node:fs');
const path = require('node:path');

const LEGACY_ACTIVITY_LINE = 'val activity = currentActivity';
const PATCHED_ACTIVITY_LINE =
  'val activity = reactApplicationContext.currentActivity';

const DEFAULT_TARGET_PATH = path.resolve(
  __dirname,
  '..',
  'node_modules',
  'react-native-tuner-engine',
  'android',
  'src',
  'main',
  'java',
  'com',
  'tunerengine',
  'TunerEngineModule.kt'
);

// React Native 0.86+ converted ReactContextBaseJavaModule from Java to Kotlin,
// turning getCurrentActivity() into a Kotlin method instead of a synthetic property.
function patchTunerEngineKotlinSource(source) {
  if (typeof source !== 'string') {
    throw new TypeError('Expected Kotlin source string for TunerEngineModule.kt');
  }

  if (source.includes(PATCHED_ACTIVITY_LINE)) {
    return { changed: false, content: source };
  }

  if (!source.includes(LEGACY_ACTIVITY_LINE)) {
    throw new Error(
      'Unexpected TunerEngineModule.kt contents: could not locate currentActivity line to patch.'
    );
  }

  return {
    changed: true,
    content: source.replace(LEGACY_ACTIVITY_LINE, PATCHED_ACTIVITY_LINE),
  };
}

function applyTunerEnginePatch(targetPath = DEFAULT_TARGET_PATH) {
  const original = fs.readFileSync(targetPath, 'utf8');
  const result = patchTunerEngineKotlinSource(original);

  if (result.changed) {
    fs.writeFileSync(targetPath, result.content, 'utf8');
  }

  return result;
}

if (require.main === module) {
  const result = applyTunerEnginePatch();
  const status = result.changed ? 'Applied' : 'Already applied';
  console.log(
    `[patch-tuner-engine] ${status} React Native 0.88+ Kotlin fix to TunerEngineModule.kt`
  );
}

module.exports = {
  DEFAULT_TARGET_PATH,
  applyTunerEnginePatch,
  patchTunerEngineKotlinSource,
};
