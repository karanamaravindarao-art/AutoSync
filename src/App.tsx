/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Film, Play } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CinemaAudioEngine } from './audio/cinemaAudio';
import { CinemaDock } from './components/CinemaDock';
import { MotionDiagram } from './components/MotionDiagram';
import { ScreenSpotlight } from './components/ScreenSpotlight';
import { ScriptDrawer } from './components/ScriptDrawer';
import { ThreeStage } from './components/ThreeStage';
import { DEMO_CHAPTERS, TOTAL_DURATION_SEC } from './data/demoTimeline';
import {
  formatTimecode,
  getActiveChapter,
  getActiveScene,
  getActiveSubtitle,
  getSceneProgress,
} from './utils/timelineEngine';

type StageViewMode = 'cinema' | 'mp4';

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [viewMode, setViewMode] = useState<StageViewMode>('cinema');
  const [isPlaying, setIsPlaying] = useState<boolean>(autostart);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [scriptOpen, setScriptOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<CinemaAudioEngine | null>(null);
  const lastSceneIdRef = useRef<string>('');
  const lastTickRef = useRef<number>(performance.now());

  if (!audioRef.current && typeof window !== 'undefined') {
    audioRef.current = new CinemaAudioEngine();
  }

  const activeScene = useMemo(() => getActiveScene(currentTime), [currentTime]);
  const activeChapter = useMemo(() => getActiveChapter(currentTime), [currentTime]);
  const activeSubtitle = useMemo(() => getActiveSubtitle(currentTime), [currentTime]);
  const sceneProgress = useMemo(
    () => getSceneProgress(currentTime, activeScene),
    [currentTime, activeScene]
  );

  // Sync audio playback with timeline
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.setMusicEnabled(musicEnabled);
    audio.setVoiceEnabled(voiceEnabled);
  }, [musicEnabled, voiceEnabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (viewMode === 'cinema' && isPlaying) {
      audio.startMusic();
    } else {
      audio.stopMusic();
    }
  }, [isPlaying, viewMode]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  // Playback timer loop
  useEffect(() => {
    if (viewMode !== 'cinema' || !isPlaying) return;
    lastTickRef.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setIsPlaying(false);
          return TOTAL_DURATION_SEC;
        }
        return next;
      });
    }, 50);
    return () => window.clearInterval(id);
  }, [isPlaying, viewMode]);

  // Trigger scene SFX and synchronized narration cue
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || viewMode !== 'cinema' || !isPlaying) return;

    if (lastSceneIdRef.current !== activeScene.id) {
      lastSceneIdRef.current = activeScene.id;
      audio.playSfx(activeScene.sfx);
    }

    if (activeSubtitle) {
      audio.speakCue(activeSubtitle.id, activeSubtitle.text);
    }
  }, [activeScene, activeSubtitle, isPlaying, viewMode]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next && currentTime >= TOTAL_DURATION_SEC) {
        setCurrentTime(0);
        audioRef.current?.resetSpeechTrack();
      }
      return next;
    });
  }, [currentTime]);

  const handleSeek = useCallback((sec: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC, sec));
    setCurrentTime(clamped);
    lastSceneIdRef.current = '';
    audioRef.current?.resetSpeechTrack();
  }, []);

  const handleRestart = useCallback(() => {
    handleSeek(0);
    setIsPlaying(true);
  }, [handleSeek]);

  const handleToggleFullscreen = useCallback(() => {
    const el = stageWrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' && viewMode === 'cinema') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'ArrowRight' && viewMode === 'cinema') {
        handleSeek(currentTime + 10);
      } else if (e.code === 'ArrowLeft' && viewMode === 'cinema') {
        handleSeek(currentTime - 10);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentTime, handleSeek, handleTogglePlay, viewMode]);

  const renderCinemaStage = () => {
    if (
      activeScene.mode === 'three-intro' ||
      activeScene.mode === 'three-arch' ||
      activeScene.mode === 'three-outro'
    ) {
      return (
        <ThreeStage
          mode={activeScene.mode}
          sceneProgress={sceneProgress}
          isPlaying={isPlaying}
          calloutTitle={activeScene.calloutTitle}
          calloutBody={activeScene.calloutBody}
          showHud={isPlaying || currentTime > 0}
        />
      );
    }

    if (activeScene.mode === 'problem-split' || activeScene.mode === 'workflow-flow') {
      return <MotionDiagram scene={activeScene} sceneProgress={sceneProgress} />;
    }

    return (
      <ScreenSpotlight
        scene={activeScene}
        sceneProgress={sceneProgress}
        isPlaying={isPlaying}
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-slate-800/90 bg-[#060913]">
        <div className="max-w-[1440px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="/"
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            AutoSync Showcase
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            <button
              type="button"
              onClick={() => setViewMode('cinema')}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-white ${
                viewMode === 'cinema' ? 'text-white underline underline-offset-8 decoration-blue-500' : ''
              }`}
            >
              Cinema Stage
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setViewMode('mp4');
              }}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-white ${
                viewMode === 'mp4' ? 'text-white underline underline-offset-8 decoration-blue-500' : ''
              }`}
            >
              Master MP4
            </button>
            <button
              type="button"
              onClick={() => setScriptOpen(true)}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Shot Script
            </button>
            <a
              href="https://autosync-two.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Live Site
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/api/download-demo"
              className="rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              Download 1080p MP4
            </a>
          </div>
        </div>
      </header>

      {/* Main Cinema Stage */}
      <main className="flex-1 flex flex-col justify-center py-4 md:py-6 px-4 md:px-6">
        <div
          ref={stageWrapRef}
          className="w-full max-w-[1280px] mx-auto flex flex-col gap-3"
        >
          {/* Compact scene metadata bar above stage */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-semibold text-white">
                {viewMode === 'mp4'
                  ? 'Compiled Master Film · 1920×1080 H.264 MP4'
                  : `${activeChapter.number}. ${activeChapter.title}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {viewMode === 'mp4'
                  ? '07:30 Stereo AAC + Burned Subtitles'
                  : activeScene.title}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-tabular text-slate-400">
              <span>1920×1080 · 16:9</span>
              <span aria-hidden="true">·</span>
              <span>
                {viewMode === 'mp4'
                  ? '07:30'
                  : `${formatTimecode(currentTime)} / ${formatTimecode(TOTAL_DURATION_SEC)}`}
              </span>
            </div>
          </div>

          {/* 16:9 Viewport */}
          <div className="relative w-full aspect-video rounded-2xl border border-slate-800 bg-[#0B1120] overflow-hidden">
            {viewMode === 'mp4' ? (
              <video
                data-testid="master-mp4-video"
                src="/media/autosync-product-demo.mp4"
                poster="/media/shots/01-landing-hero.png"
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <>
                {renderCinemaStage()}

                {/* Subtitles Overlay (hidden on initial paused start card to keep viewport clean) */}
                {showSubtitles && activeSubtitle && (isPlaying || currentTime > 0) && (
                  <div className="pointer-events-none absolute inset-x-3 sm:inset-x-4 bottom-2 sm:bottom-4 z-30 flex justify-center">
                    <p
                      data-testid="cinema-subtitle"
                      className="max-w-2xl rounded-lg bg-[#060913]/92 border border-slate-700/70 px-3 py-1.5 sm:px-4 sm:py-2 text-center text-[11px] sm:text-sm md:text-base font-medium text-slate-50 leading-snug"
                    >
                      {activeSubtitle.text}
                    </p>
                  </div>
                )}

                {/* Initial Start Overlay when paused at 0s */}
                {!isPlaying && currentTime === 0 && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#060913]/75">
                    <div className="max-w-lg text-center px-6">
                      <p className="text-xs font-semibold text-cyan-400">
                        Product Demonstration Film · 07:30
                      </p>
                      <h1 className="mt-2 text-2xl md:text-4xl font-extrabold text-white tracking-tight text-balance">
                        AutoSync: Share the auto. Split the fare.
                      </h1>
                      <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                        Interactive 3D transit showcase, live screen captures of all six platform modules, end-to-end ride workflow, and full-stack architecture.
                      </p>
                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={handleTogglePlay}
                          className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          <Play className="h-4 w-4" />
                          <span>Play Demo Film (07:30)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('mp4')}
                          className="flex items-center gap-2 rounded-xl border border-slate-600 hover:border-slate-400 bg-[#0F172A] px-5 py-3 text-sm font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Film className="h-4 w-4" />
                          <span>Open Master MP4</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile mode switcher */}
          <div className="flex md:hidden items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('cinema')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                viewMode === 'cinema' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'
              }`}
            >
              Cinema Stage
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setViewMode('mp4');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                viewMode === 'mp4' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'
              }`}
            >
              Master MP4
            </button>
            <button
              type="button"
              onClick={() => setScriptOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-slate-300"
            >
              Shot Script
            </button>
          </div>

          {/* Bottom Cinema Controls Dock */}
          {viewMode === 'cinema' && (
            <CinemaDock
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              onRestart={handleRestart}
              currentTime={currentTime}
              duration={TOTAL_DURATION_SEC}
              onSeek={handleSeek}
              chapters={DEMO_CHAPTERS}
              activeChapterId={activeChapter.id}
              showSubtitles={showSubtitles}
              onToggleSubtitles={() => setShowSubtitles((v) => !v)}
              voiceEnabled={voiceEnabled}
              onToggleVoice={() => setVoiceEnabled((v) => !v)}
              musicEnabled={musicEnabled}
              onToggleMusic={() => setMusicEnabled((v) => !v)}
              isFullscreen={isFullscreen}
              onToggleFullscreen={handleToggleFullscreen}
              collapsed={dockCollapsed}
              onToggleCollapse={() => setDockCollapsed((v) => !v)}
            />
          )}
        </div>
      </main>

      <ScriptDrawer
        open={scriptOpen}
        onClose={() => setScriptOpen(false)}
        onJumpTo={(sec) => {
          setViewMode('cinema');
          handleSeek(sec);
          setIsPlaying(true);
        }}
        currentTime={currentTime}
      />
    </div>
  );
}
