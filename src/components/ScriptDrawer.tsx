import { Download, Play, X } from 'lucide-react';
import { DEMO_CHAPTERS, DEMO_SCENES, SUBTITLE_CUES } from '../data/demoTimeline';
import { formatTimecode } from '../utils/timelineEngine';

interface ScriptDrawerProps {
  open: boolean;
  onClose: () => void;
  onJumpTo: (sec: number) => void;
  currentTime: number;
}

export function ScriptDrawer({ open, onClose, onJumpTo, currentTime }: ScriptDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="Director Shot List and Narration Script"
    >
      <div className="h-full w-full max-w-2xl bg-[#0B1120] border-l border-slate-800 flex flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-white">Director Shot List &amp; Narration Script</h2>
            <p className="text-xs text-slate-400">
              7 sections · 15 scenes · Verified exclusively against https://autosync-two.vercel.app
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/api/subtitles.srt"
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 hover:border-slate-500 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export SRT</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shot script"
              className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {DEMO_CHAPTERS.map((ch) => {
            const scenes = DEMO_SCENES.filter((s) => s.chapterId === ch.id);
            return (
              <section key={ch.id} className="border-b border-slate-800/80 pb-5 last:border-b-0">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-base font-bold text-white">
                    {ch.number}. {ch.title}
                  </h3>
                  <span className="text-xs font-mono-tabular text-cyan-400">
                    {formatTimecode(ch.startSec)} – {formatTimecode(ch.endSec)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{ch.summary}</p>

                <div className="mt-3 space-y-3">
                  {scenes.map((sc) => {
                    const cues = SUBTITLE_CUES.filter(
                      (c) => c.startSec >= sc.startSec && c.startSec < sc.endSec
                    );
                    const isActive = currentTime >= sc.startSec && currentTime < sc.endSec;
                    return (
                      <div
                        key={sc.id}
                        className={`rounded-xl border p-3.5 ${
                          isActive
                            ? 'border-blue-500 bg-blue-950/30'
                            : 'border-slate-800 bg-[#0F172A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-white">{sc.title}</span>
                          <button
                            type="button"
                            onClick={() => {
                              onJumpTo(sc.startSec);
                              onClose();
                            }}
                            className="flex items-center gap-1 rounded-md bg-slate-800 hover:bg-blue-600 px-2 py-1 text-xs font-mono-tabular text-slate-200 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Play className="h-3 w-3" />
                            <span>{formatTimecode(sc.startSec)}</span>
                          </button>
                        </div>
                        <div className="mt-2 space-y-1.5">
                          {cues.map((cue) => (
                            <p key={cue.id} className="text-xs text-slate-300 leading-relaxed">
                              <span className="font-mono-tabular text-slate-500 mr-2">
                                [{formatTimecode(cue.startSec)}]
                              </span>
                              {cue.text}
                            </p>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
