import {
  DEMO_CHAPTERS,
  DEMO_SCENES,
  SUBTITLE_CUES,
  TOTAL_DURATION_SEC,
  type DemoChapter,
  type DemoScene,
  type SubtitleCue,
} from '../data/demoTimeline.ts';

export function clampTime(timeSec: number, maxSec: number = TOTAL_DURATION_SEC): number {
  if (!Number.isFinite(timeSec)) return 0;
  return Math.max(0, Math.min(maxSec, timeSec));
}

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatSrtTimestamp(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.round((clamped - Math.floor(clamped)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

export function getActiveScene(
  timeSec: number,
  scenes: DemoScene[] = DEMO_SCENES
): DemoScene {
  const t = clampTime(timeSec);
  const found = scenes.find((scene) => t >= scene.startSec && t < scene.endSec);
  return found ?? scenes[scenes.length - 1];
}

export function getActiveChapter(
  timeSec: number,
  chapters: DemoChapter[] = DEMO_CHAPTERS
): DemoChapter {
  const t = clampTime(timeSec);
  const found = chapters.find((ch) => t >= ch.startSec && t < ch.endSec);
  return found ?? chapters[chapters.length - 1];
}

export function getActiveSubtitle(
  timeSec: number,
  cues: SubtitleCue[] = SUBTITLE_CUES
): SubtitleCue | null {
  const t = clampTime(timeSec);
  return cues.find((cue) => t >= cue.startSec && t < cue.endSec) ?? null;
}

export function getSceneProgress(timeSec: number, scene: DemoScene): number {
  const span = scene.endSec - scene.startSec;
  if (span <= 0) return 0;
  return Math.max(0, Math.min(1, (timeSec - scene.startSec) / span));
}

export function computeCameraTransform(
  scene: DemoScene,
  progress: number
): { scale: number; originX: number; originY: number } {
  if (!scene.camera) {
    return { scale: 1, originX: 50, originY: 50 };
  }
  const eased = progress < 0.5
    ? 2 * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  const scale = scene.camera.startScale + (scene.camera.endScale - scene.camera.startScale) * eased;
  return {
    scale: Number(scale.toFixed(4)),
    originX: scene.camera.focusX,
    originY: scene.camera.focusY,
  };
}

export function generateSrtSubtitles(cues: SubtitleCue[] = SUBTITLE_CUES): string {
  return cues
    .map((cue, index) => {
      return `${index + 1}\n${formatSrtTimestamp(cue.startSec)} --> ${formatSrtTimestamp(cue.endSec)}\n${cue.text}\n`;
    })
    .join('\n');
}

export function validateTimelineContinuity(
  scenes: DemoScene[] = DEMO_SCENES,
  chapters: DemoChapter[] = DEMO_CHAPTERS,
  totalSec: number = TOTAL_DURATION_SEC
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (scenes.length === 0) errors.push('No scenes defined');
  if (chapters.length === 0) errors.push('No chapters defined');

  if (scenes[0]?.startSec !== 0) errors.push('First scene must start at 0s');
  if (scenes[scenes.length - 1]?.endSec !== totalSec) {
    errors.push(`Last scene must end at ${totalSec}s`);
  }

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (s.endSec <= s.startSec) errors.push(`Scene ${s.id} has non-positive duration`);
    if (i > 0 && s.startSec !== scenes[i - 1].endSec) {
      errors.push(`Gap or overlap between ${scenes[i - 1].id} and ${s.id}`);
    }
    if (!chapters.some((c) => c.id === s.chapterId)) {
      errors.push(`Scene ${s.id} references missing chapter ${s.chapterId}`);
    }
  }

  for (let i = 0; i < chapters.length; i++) {
    const c = chapters[i];
    if (c.endSec <= c.startSec) errors.push(`Chapter ${c.id} has non-positive duration`);
    if (i > 0 && c.startSec !== chapters[i - 1].endSec) {
      errors.push(`Gap or overlap between chapters ${chapters[i - 1].id} and ${c.id}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
