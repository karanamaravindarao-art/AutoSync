import { useEffect, useRef, useState } from 'react';
import type { DemoScene } from '../data/demoTimeline';
import { computeCameraTransform } from '../utils/timelineEngine';

interface ScreenSpotlightProps {
  scene: DemoScene;
  sceneProgress: number;
  isPlaying: boolean;
}

export function ScreenSpotlight({ scene, sceneProgress, isPlaying }: ScreenSpotlightProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [scene.id, scene.mediaSrc]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || scene.mode !== 'video-clip') return;
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, scene.mode, scene.id]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || scene.mode !== 'video-clip' || !Number.isFinite(vid.duration) || vid.duration <= 0) {
      return;
    }
    const target = Math.min(vid.duration - 0.1, sceneProgress * vid.duration);
    if (Math.abs(vid.currentTime - target) > 1.2) {
      vid.currentTime = target;
    }
  }, [sceneProgress, scene.mode]);

  const cam = computeCameraTransform(scene, sceneProgress);
  const cursor = scene.cursor;
  const cursorX = cursor
    ? cursor.fromX + (cursor.toX - cursor.fromX) * Math.min(1, sceneProgress * 1.4)
    : null;
  const cursorY = cursor
    ? cursor.fromY + (cursor.toY - cursor.fromY) * Math.min(1, sceneProgress * 1.4)
    : null;
  const isClicking =
    cursor?.clickAt !== undefined &&
    Math.abs(sceneProgress - cursor.clickAt) < 0.08;

  const toneBorder =
    scene.highlight?.tone === 'red'
      ? 'border-red-500 bg-red-500/10 text-red-200'
      : scene.highlight?.tone === 'emerald'
        ? 'border-emerald-400 bg-emerald-500/10 text-emerald-100'
        : scene.highlight?.tone === 'cyan'
          ? 'border-cyan-400 bg-cyan-500/10 text-cyan-100'
          : 'border-blue-400 bg-blue-500/10 text-blue-100';

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060913]" data-testid="screen-spotlight">
      {/* Camera transform layer */}
      <div
        className="w-full h-full transition-transform duration-300 ease-out"
        style={{
          transform: `scale(${cam.scale})`,
          transformOrigin: `${cam.originX}% ${cam.originY}%`,
        }}
      >
        {scene.mode === 'video-clip' && scene.mediaSrc && !videoFailed ? (
          <video
            ref={videoRef}
            key={scene.mediaSrc}
            src={scene.mediaSrc}
            muted
            loop
            playsInline
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-contain bg-[#0B1120]"
          />
        ) : (
          <img
            src={videoFailed ? scene.fallbackShot : scene.mediaSrc}
            alt={scene.title}
            className="w-full h-full object-contain bg-[#0B1120]"
          />
        )}

        {/* Spotlight Highlight Box */}
        {scene.highlight && (
          <div
            className={`pointer-events-none absolute rounded-xl border-2 transition-opacity duration-300 ${toneBorder}`}
            style={{
              left: `${scene.highlight.x}%`,
              top: `${scene.highlight.y}%`,
              width: `${scene.highlight.w}%`,
              height: `${scene.highlight.h}%`,
              boxShadow: '0 0 0 9999px rgba(6, 9, 19, 0.34)',
            }}
          >
            <div className="inline-block -translate-y-8 rounded-md bg-[#0B1120] border border-slate-700 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap">
              {scene.highlight.label}
            </div>
          </div>
        )}

        {/* Animated Cursor */}
        {cursorX !== null && cursorY !== null && (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1 -translate-y-1 transition-all duration-150"
            style={{ left: `${cursorX}%`, top: `${cursorY}%` }}
          >
            {isClicking && (
              <span className="absolute -left-3 -top-3 h-8 w-8 rounded-full border-2 border-cyan-400 opacity-80" />
            )}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 3L19 11L12 13L9 20L4 3Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Lower-third callout card */}
      <div className="pointer-events-none absolute left-4 top-4 z-20 max-w-sm rounded-xl border border-slate-700/80 bg-[#0B1120]/92 px-3.5 py-2.5">
        <div className="text-[11px] font-semibold text-cyan-400">{scene.kicker}</div>
        <div className="mt-0.5 text-sm md:text-base font-bold text-white">{scene.title}</div>
        {scene.calloutBody && (
          <p className="mt-1 text-xs text-slate-300 leading-snug">{scene.calloutBody}</p>
        )}
      </div>
    </div>
  );
}
