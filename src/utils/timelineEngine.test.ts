import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_CHAPTERS,
  DEMO_SCENES,
  SUBTITLE_CUES,
  TOTAL_DURATION_SEC,
} from '../data/demoTimeline';
import {
  computeCameraTransform,
  formatSrtTimestamp,
  formatTimecode,
  generateSrtSubtitles,
  getActiveChapter,
  getActiveScene,
  getActiveSubtitle,
  getSceneProgress,
  validateTimelineContinuity,
} from './timelineEngine';

test('timeline continuity spans 0 to 450s with zero gaps or overlaps', () => {
  const report = validateTimelineContinuity(DEMO_SCENES, DEMO_CHAPTERS, TOTAL_DURATION_SEC);
  assert.equal(report.valid, true, `Expected valid timeline, got: ${report.errors.join('; ')}`);
});

test('formatTimecode formats mm:ss accurately', () => {
  assert.equal(formatTimecode(0), '00:00');
  assert.equal(formatTimecode(65), '01:05');
  assert.equal(formatTimecode(450), '07:30');
});

test('getActiveScene and getActiveChapter resolve exact timestamps', () => {
  assert.equal(getActiveScene(0).id, 's1-network');
  assert.equal(getActiveScene(165).id, 's4-post-ride-map');
  assert.equal(getActiveScene(450).id, 's7-outro');

  assert.equal(getActiveChapter(42).id, 'ch-2');
  assert.equal(getActiveChapter(390).id, 'ch-6');
});

test('getActiveSubtitle resolves synced cues and generateSrtSubtitles produces valid SRT blocks', () => {
  const cue = getActiveSubtitle(245);
  assert.ok(cue !== null);
  assert.match(cue.text, /UPI/);

  const srt = generateSrtSubtitles(SUBTITLE_CUES);
  assert.match(srt, /^1\n00:00:00,000 --> 00:00:09,000/);
  assert.equal(formatSrtTimestamp(65.5), '00:01:05,500');
});

test('computeCameraTransform eases scale smoothly across scene progress', () => {
  const scene = getActiveScene(245);
  const p0 = getSceneProgress(242, scene);
  const pMid = getSceneProgress(260, scene);
  const pEnd = getSceneProgress(278, scene);
  assert.equal(p0, 0);
  assert.equal(pEnd, 1);

  const t0 = computeCameraTransform(scene, p0);
  const tMid = computeCameraTransform(scene, pMid);
  const tEnd = computeCameraTransform(scene, pEnd);
  assert.ok(tMid.scale > t0.scale && tMid.scale < tEnd.scale);
});
