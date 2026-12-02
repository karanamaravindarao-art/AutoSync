import { ArrowRight, CheckCircle2, ShieldAlert, Smartphone, Users } from 'lucide-react';
import type { DemoScene } from '../data/demoTimeline';

interface MotionDiagramProps {
  scene: DemoScene;
  sceneProgress: number;
}

const WORKFLOW_STEPS = [
  { num: '01', title: 'Arrive at Hub', detail: 'Konanakunte Cross Metro (3.6 km)' },
  { num: '02', title: 'Verify RVITM ID', detail: 'usn.rvitm@rvei.edu.in' },
  { num: '03', title: 'Post Shared Auto', detail: 'Max 3 seats · Leaflet route' },
  { num: '04', title: 'Match 3 Peers', detail: '10-minute live countdown' },
  { num: '05', title: 'Quick Gate Status', detail: 'Spotted an auto · At Gate 2' },
  { num: '06', title: 'Log Vehicle Plate', detail: 'KA 05 AB 1234 saved' },
  { num: '07', title: 'Compute ₹90 Split', detail: 'Equal ₹30.00 per student' },
  { num: '08', title: 'UPI QR Settled', detail: 'Marked Paid · ₹0 platform fee' },
];

export function MotionDiagram({ scene, sceneProgress }: MotionDiagramProps) {
  if (scene.mode === 'problem-split') {
    const showSolution = sceneProgress > 0.32;
    return (
      <div className="w-full h-full bg-[#060913] p-8 md:p-12 flex flex-col justify-center" data-testid="motion-diagram-problem">
        <div className="max-w-5xl mx-auto w-full">
          <p className="text-xs font-semibold text-cyan-400">{scene.kicker}</p>
          <h2 className="mt-1 text-2xl md:text-4xl font-bold text-white tracking-tight">
            {scene.calloutTitle}
          </h2>
          <p className="mt-2 text-sm md:text-base text-slate-300 max-w-3xl">
            {scene.calloutBody}
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Problem column */}
            <div className="rounded-2xl border border-red-500/35 bg-[#0F172A] p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Before AutoSync · Solo Commute Friction</span>
                </div>
                <div className="mt-3 text-3xl font-bold text-white font-mono-tabular">
                  ₹90+ per student
                </div>
                <ul className="mt-5 space-y-3 text-sm text-slate-300">
                  <li>Wait alone outside metro exits with no peer visibility</li>
                  <li>Commercial ride apps add surge pricing and commission</li>
                  <li>Unverified WhatsApp threads bury departure timings</li>
                  <li>Awkward cash change and uneven splits at campus gate</li>
                </ul>
              </div>
              <div className="mt-6 rounded-xl border border-red-500/25 bg-[#18131D] px-4 py-3 text-xs text-red-200 font-mono-tabular">
                3 separate autos = ₹270 spent · 0 safety logs
              </div>
            </div>

            {/* Solution column */}
            <div
              className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-500 ${
                showSolution
                  ? 'border-cyan-400/60 bg-[#0F172A] opacity-100 translate-y-0'
                  : 'border-slate-800 bg-[#0B1120] opacity-60 translate-y-2'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold">
                  <Users className="h-4 w-4" />
                  <span>With AutoSync · Verified RVITM Pools</span>
                </div>
                <div className="mt-3 text-3xl font-bold text-white font-mono-tabular">
                  ₹30 per rider · ₹0 fee
                </div>
                <ul className="mt-5 space-y-3 text-sm text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>300m pickup radius &amp; 10-minute live departure window</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Verified @rvei.edu.in campus-only student identity</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Women-only pool toggle, plate logging &amp; 1-Tap SOS</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Direct dynamic UPI QR for GPay, PhonePe, Paytm, BHIM</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6 rounded-xl border border-emerald-500/35 bg-[#091F1C] px-4 py-3 text-xs text-emerald-200 font-mono-tabular flex items-center justify-between">
                <span>1 shared auto = ₹90 total ÷ 3 riders</span>
                <span className="font-bold">67% Saved</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // workflow-flow (Section 5)
  const activeIndex = Math.min(
    WORKFLOW_STEPS.length - 1,
    Math.floor(sceneProgress * WORKFLOW_STEPS.length)
  );

  return (
    <div className="w-full h-full bg-[#060913] p-8 md:p-12 flex flex-col justify-center" data-testid="motion-diagram-workflow">
      <div className="max-w-5xl mx-auto w-full">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-cyan-400">{scene.kicker}</p>
            <h2 className="mt-1 text-2xl md:text-4xl font-bold text-white tracking-tight">
              {scene.calloutTitle}
            </h2>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 font-mono-tabular">
            <Smartphone className="h-4 w-4 text-cyan-400" />
            <span>Step {activeIndex + 1} of {WORKFLOW_STEPS.length}</span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {WORKFLOW_STEPS.map((step, idx) => {
            const reached = idx <= activeIndex;
            const current = idx === activeIndex;
            return (
              <div
                key={step.num}
                className={`relative rounded-xl border p-4 transition-all duration-300 ${
                  current
                    ? 'border-cyan-400 bg-[#111C33]'
                    : reached
                      ? 'border-blue-500/40 bg-[#0F172A]'
                      : 'border-slate-800 bg-[#0B1120] opacity-55'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tabular font-semibold text-cyan-400">
                    {step.num}
                  </span>
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  )}
                </div>
                <div className="mt-2 text-sm md:text-base font-bold text-white">
                  {step.title}
                </div>
                <div className="mt-1 text-xs text-slate-300">{step.detail}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
