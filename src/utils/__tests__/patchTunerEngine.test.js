import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  applyTunerEnginePatch,
  patchTunerEngineKotlinSource,
} from '../../../scripts/patch-tuner-engine.js';

const UNPATCHED_SAMPLE = `package com.tunerengine

class TunerEngineModule(reactContext: ReactApplicationContext) :
  NativeTunerEngineSpec(reactContext) {

  override fun requestPermission(promise: Promise) {
    val activity = currentActivity
    if (activity == null) {
      promise.resolve(false)
      return
    }
  }
}
`;

describe('patchTunerEngineKotlinSource', () => {
  it('replaces deprecated property access currentActivity with reactApplicationContext.currentActivity', () => {
    const result = patchTunerEngineKotlinSource(UNPATCHED_SAMPLE);

    expect(result.changed).toBe(true);
    expect(result.content).toContain(
      'val activity = reactApplicationContext.currentActivity'
    );
    expect(result.content).not.toContain('val activity = currentActivity\n');
  });

  it('is idempotent when run again on already-patched Kotlin source', () => {
    const first = patchTunerEngineKotlinSource(UNPATCHED_SAMPLE);
    const second = patchTunerEngineKotlinSource(first.content);

    expect(second.changed).toBe(false);
    expect(second.content).toBe(first.content);
  });

  it('throws an explicit error if neither unpatched nor patched pattern is found', () => {
    expect(() =>
      patchTunerEngineKotlinSource('package com.tunerengine\nclass Other {}')
    ).toThrow(/TunerEngineModule\.kt/);
  });
});

describe('applyTunerEnginePatch', () => {
  it('patches a Kotlin file on disk once and remains idempotent on subsequent runs', () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tuner-patch-'));
    const targetFile = path.join(tempDir, 'TunerEngineModule.kt');
    fs.writeFileSync(targetFile, UNPATCHED_SAMPLE, 'utf8');

    try {
      const firstRun = applyTunerEnginePatch(targetFile);
      const updated = fs.readFileSync(targetFile, 'utf8');
      const secondRun = applyTunerEnginePatch(targetFile);

      expect(firstRun.changed).toBe(true);
      expect(updated).toContain(
        'val activity = reactApplicationContext.currentActivity'
      );
      expect(secondRun.changed).toBe(false);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
