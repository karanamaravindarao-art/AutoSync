import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DemoChapter } from '../data/demoTimeline';
import { formatTimecode } from '../utils/timelineEngine';

interface CinemaDockProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  currentTime: number;
  duration: number;
  onSeek: (sec: number) => void;
  chapters: DemoChapter[];
  activeChapterId: string;
  showSubtitles: boolean;
  onToggleSubtitles: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const SHORT_CHAPTER_TITLES: Record<string, string> = {
  '01': 'Intro',
  '02': 'Problem & Solution',
  '03': 'Overview',
  '04': 'Features',
  '05': 'Workflow',
  '06': 'Architecture',
  '07': 'Impact & Value',
};

export function CinemaDock({
  isPlaying,
  onTogglePlay,
  onRestart,
  currentTime,
  duration,
  onSeek,
  chapters,
  activeChapterId,
  showSubtitles,
  onToggleSubtitles,
  voiceEnabled,
  onToggleVoice,
  musicEnabled,
  onToggleMusic,
  isFullscreen,
  onToggleFullscreen,
  collapsed,
  onToggleCollapse,
}: CinemaDockProps) {
  const pct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div className="w-full max-w-[1280px] mx-auto">
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700/80 bg-[#0B1120] px-3 py-1 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{collapsed ? 'Show Controls' : 'Hide Controls'}</span>
        </button>
      </div>

      {!collapsed && (
        <div className="rounded-xl border border-slate-700/80 bg-[#0B1120] px-4 py-3">
          {/* Chapter quick-jump row — all 7 sections fit cleanly without horizontal clipping */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 pb-2.5 border-b border-slate-800/80">
            {chapters.map((ch) => {
              const active = ch.id === activeChapterId;
              const shortTitle = SHORT_CHAPTER_TITLES[ch.number] ?? ch.title;
              return (
                <button
                  key={ch.id}
                  type="button"
                  title={`${ch.number}. ${ch.title}`}
                  onClick={() => onSeek(ch.startSec)}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium whitespace-nowrap truncate transition-colors text-center ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {ch.number}. {shortTitle}
                </button>
              );
            })}
          </div>

          {/* Timeline scrubber */}
          <div className="mt-2.5 flex items-center gap-3">
            <span className="text-xs font-mono-tabular text-slate-300 w-11">
              {formatTimecode(currentTime)}
            </span>
            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                aria-label="Seek video timeline"
                min={0}
                max={duration}
                step={0.5}
                value={currentTime}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              {/* Chapter tick marks */}
              <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-2">
                {chapters.slice(1).map((ch) => (
                  <span
                    key={ch.id}
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-500/70"
                    style={{ left: `${(ch.startSec / duration) * 100}%` }}
                  />
                ))}
              </div>
            </div>
            <span className="text-xs font-mono-tabular text-slate-400 w-11 text-right">
              {formatTimecode(duration)}
            </span>
          </div>

          {/* Transport & audio controls */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onTogglePlay}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={onRestart}
                aria-label="Restart demonstration"
                className="flex items-center gap-1 rounded-lg border border-slate-700 hover:border-slate-500 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart</span>
              </button>
              <span className="ml-2 text-xs text-slate-400 font-mono-tabular hidden sm:inline">
                {Math.round(pct)}% complete
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleSubtitles}
                aria-pressed={showSubtitles}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showSubtitles
                    ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Subtitles className="h-3.5 w-3.5" />
                <span>Subtitles</span>
              </button>
              <button
                type="button"
                onClick={onToggleVoice}
                aria-pressed={voiceEnabled}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  voiceEnabled
                    ? 'border-blue-500/60 bg-blue-500/15 text-blue-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>Voiceover</span>
              </button>
              <button
                type="button"
                onClick={onToggleMusic}
                aria-pressed={musicEnabled}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  musicEnabled
                    ? 'border-blue-500/60 bg-blue-500/15 text-blue-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <span>Score &amp; SFX</span>
              </button>
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="flex items-center gap-1 rounded-lg border border-slate-700 hover:border-slate-500 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
