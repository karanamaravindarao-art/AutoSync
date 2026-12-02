import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEMO_CHAPTERS,
  DEMO_SCENES,
  SUBTITLE_CUES,
  TOTAL_DURATION_SEC,
  type DemoScene,
} from '../src/data/demoTimeline';

const ROOT = process.cwd();
const WORK_DIR = path.join(ROOT, '.playwright-cli', 'mp4-build');
const SEG_DIR = path.join(WORK_DIR, 'segments');
const PLATE_DIR = path.join(WORK_DIR, 'plates');
const VO_DIR = path.join(WORK_DIR, 'vo');
const OUTPUT_PUBLIC = path.join(ROOT, 'public', 'media', 'autosync-product-demo.mp4');
const OUTPUT_ARTIFACT_DIR = path.join(ROOT, '.aistudio', 'artifacts');
const OUTPUT_ARTIFACT = path.join(OUTPUT_ARTIFACT_DIR, 'autosync-product-demo.mp4');

fs.mkdirSync(SEG_DIR, { recursive: true });
fs.mkdirSync(PLATE_DIR, { recursive: true });
fs.mkdirSync(VO_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUTPUT_PUBLIC), { recursive: true });
fs.mkdirSync(OUTPUT_ARTIFACT_DIR, { recursive: true });

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildOverlaySvg(scene: DemoScene): string {
  const chapter = DEMO_CHAPTERS.find((c) => c.id === scene.chapterId);
  const badge = `${chapter ? chapter.number : '01'}  ·  ${scene.kicker}`;
  const title = scene.title;
  const sub = scene.calloutTitle ?? '';

  let highlightMarkup = '';
  if (scene.highlight) {
    const x = (scene.highlight.x / 100) * 1920;
    const y = (scene.highlight.y / 100) * 1080;
    const w = (scene.highlight.w / 100) * 1920;
    const h = (scene.highlight.h / 100) * 1080;
    const stroke =
      scene.highlight.tone === 'red'
        ? '#EF4444'
        : scene.highlight.tone === 'emerald'
          ? '#10B981'
          : scene.highlight.tone === 'cyan'
            ? '#06B6D4'
            : '#3B82F6';
    highlightMarkup = `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${stroke}" fill-opacity="0.06" stroke="${stroke}" stroke-width="4" />
      <rect x="${x}" y="${Math.max(24, y - 42)}" width="${Math.min(540, Math.max(240, scene.highlight.label.length * 13 + 36))}" height="34" rx="8" fill="#0B1120" fill-opacity="0.92" stroke="${stroke}" stroke-width="1.5" />
      <text x="${x + 16}" y="${Math.max(24, y - 42) + 23}" fill="#F8FAFC" font-size="18" font-weight="600" font-family="DejaVu Sans, sans-serif">${escXml(scene.highlight.label)}</text>
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  ${highlightMarkup}
  <defs>
    <linearGradient id="ltGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#060913" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="#0F172A" stop-opacity="0.72"/>
    </linearGradient>
  </defs>
  <rect x="64" y="52" width="760" height="114" rx="16" fill="url(#ltGrad)" stroke="#334155" stroke-opacity="0.7" stroke-width="1.5"/>
  <text x="92" y="88" fill="#38BDF8" font-size="18" font-weight="700" font-family="DejaVu Sans, sans-serif">${escXml(badge)}</text>
  <text x="92" y="124" fill="#F8FAFC" font-size="28" font-weight="700" font-family="DejaVu Sans, sans-serif">${escXml(title)}</text>
  <text x="92" y="150" fill="#94A3B8" font-size="17" font-family="DejaVu Sans, sans-serif">${escXml(sub)}</text>
</svg>`;
}

function buildPlateSvg(scene: DemoScene): string {
  if (scene.id === 's1-network') {
    const hubs = [
      { x: 420, y: 290, name: 'Konanakunte Cross Metro', meta: 'Green Line · 3.6 km' },
      { x: 1480, y: 270, name: 'JP Nagar 6th Phase', meta: 'Ring Road · Puttenahalli' },
      { x: 350, y: 650, name: 'Yelchenahalli Metro', meta: 'Kanakapura Corridor' },
      { x: 1560, y: 610, name: 'Gottigere Hub', meta: 'Bannerghatta Road' },
      { x: 560, y: 850, name: 'Anjanapura 80ft Rd', meta: 'South Junction' },
      { x: 1370, y: 840, name: 'Bannerghatta Circle', meta: 'Campus Approach' },
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <radialGradient id="bgGlow" cx="50%" cy="50%" r="60%">
      <stop offset="0%" stop-color="#172554" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#060913" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#bgGlow)"/>
  ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 120}" y1="0" x2="${i * 120}" y2="1080" stroke="#1E293B" stroke-width="1" stroke-opacity="0.4"/>`).join('')}
  ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 120}" x2="1920" y2="${i * 120}" stroke="#1E293B" stroke-width="1" stroke-opacity="0.4"/>`).join('')}
  ${hubs.map((h) => `<line x1="${h.x}" y1="${h.y}" x2="960" y2="540" stroke="#38BDF8" stroke-width="3" stroke-dasharray="10 8" stroke-opacity="0.65"/>`).join('')}
  ${hubs.map((h) => `
    <circle cx="${h.x}" cy="${h.y}" r="24" fill="#0F172A" stroke="#38BDF8" stroke-width="3"/>
    <circle cx="${h.x}" cy="${h.y}" r="8" fill="#38BDF8"/>
    <rect x="${h.x - 135}" y="${h.y + 34}" width="270" height="58" rx="10" fill="#0B1120" fill-opacity="0.92" stroke="#1E3A8A" stroke-width="1.5"/>
    <text x="${h.x}" y="${h.y + 59}" text-anchor="middle" fill="#F8FAFC" font-size="18" font-weight="700" font-family="DejaVu Sans, sans-serif">${escXml(h.name)}</text>
    <text x="${h.x}" y="${h.y + 81}" text-anchor="middle" fill="#94A3B8" font-size="14" font-family="DejaVu Sans, sans-serif">${escXml(h.meta)}</text>
  `).join('')}
  <circle cx="960" cy="540" r="98" fill="#1E1B4B" fill-opacity="0.8" stroke="#6366F1" stroke-width="4"/>
  <circle cx="960" cy="540" r="64" fill="#4F46E5"/>
  <text x="960" y="534" text-anchor="middle" fill="#FFFFFF" font-size="26" font-weight="800" font-family="DejaVu Sans, sans-serif">RVITM</text>
  <text x="960" y="562" text-anchor="middle" fill="#C7D2FE" font-size="15" font-weight="600" font-family="DejaVu Sans, sans-serif">CAMPUS GATE</text>
  <text x="960" y="110" text-anchor="middle" fill="#38BDF8" font-size="20" font-weight="700" font-family="DejaVu Sans, sans-serif">01 · BENGALURU TRANSIT NETWORK TO RVITM</text>
  <text x="960" y="160" text-anchor="middle" fill="#F8FAFC" font-size="48" font-weight="800" font-family="DejaVu Sans, sans-serif">Six Transit Hubs. One Shared Campus Commute.</text>
</svg>`;
  }

  if (scene.id === 's2-problem') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#060913"/>
  <text x="960" y="108" text-anchor="middle" fill="#38BDF8" font-size="20" font-weight="700" font-family="DejaVu Sans, sans-serif">02 · THE PROBLEM &amp; THE AUTOSYNC SOLUTION</text>
  <text x="960" y="162" text-anchor="middle" fill="#F8FAFC" font-size="46" font-weight="800" font-family="DejaVu Sans, sans-serif">Why Daily Campus Commutes Needed Coordination</text>

  <rect x="140" y="235" width="760" height="690" rx="24" fill="#0F172A" stroke="#EF4444" stroke-opacity="0.45" stroke-width="2"/>
  <text x="200" y="305" fill="#F87171" font-size="22" font-weight="700" font-family="DejaVu Sans, sans-serif">BEFORE AUTOSYNC · SOLO COMMUTE FRICTION</text>
  <text x="200" y="360" fill="#F8FAFC" font-size="36" font-weight="800" font-family="DejaVu Sans, sans-serif">₹90+ Solo Auto Fare</text>
  <text x="200" y="425" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• Students wait separately outside metro gates</text>
  <text x="200" y="485" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• Commercial apps add surge &amp; platform fees</text>
  <text x="200" y="545" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• No college-email identity verification</text>
  <text x="200" y="605" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• Awkward cash splitting at campus arrival</text>
  <rect x="200" y="690" width="640" height="170" rx="16" fill="#1E1B24" stroke="#EF4444" stroke-opacity="0.35"/>
  <text x="240" y="752" fill="#FCA5A5" font-size="24" font-weight="700" font-family="DejaVu Sans, sans-serif">3 Separate Autos = ₹270 Total Spent</text>
  <text x="240" y="805" fill="#94A3B8" font-size="20" font-family="DejaVu Sans, sans-serif">Zero seat sharing · Zero plate logging · Zero SOS</text>

  <rect x="1020" y="235" width="760" height="690" rx="24" fill="#0F172A" stroke="#06B6D4" stroke-opacity="0.55" stroke-width="2"/>
  <text x="1080" y="305" fill="#38BDF8" font-size="22" font-weight="700" font-family="DejaVu Sans, sans-serif">WITH AUTOSYNC · VERIFIED PEER POOLING</text>
  <text x="1080" y="360" fill="#F8FAFC" font-size="36" font-weight="800" font-family="DejaVu Sans, sans-serif">₹30 Per Rider · ₹0 Fees</text>
  <text x="1080" y="425" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• 300m pickup radius &amp; 10-min departure window</text>
  <text x="1080" y="485" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• Verified @rvei.edu.in RVITM student community</text>
  <text x="1080" y="545" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• Women-only pools, plate log &amp; 1-Tap SOS</text>
  <text x="1080" y="605" fill="#CBD5E1" font-size="24" font-family="DejaVu Sans, sans-serif">• Instant dynamic UPI QR (GPay / PhonePe / Paytm)</text>
  <rect x="1080" y="690" width="640" height="170" rx="16" fill="#0B1F2E" stroke="#10B981" stroke-opacity="0.45"/>
  <text x="1120" y="752" fill="#6EE7B7" font-size="24" font-weight="700" font-family="DejaVu Sans, sans-serif">1 Shared Auto = ₹30 Each (67% Saved)</text>
  <text x="1120" y="805" fill="#94A3B8" font-size="20" font-family="DejaVu Sans, sans-serif">Direct peer-to-peer UPI settlement · 0% commission</text>
</svg>`;
  }

  if (scene.id === 's5-workflow-diagram') {
    const steps = [
      { n: '01', title: 'Arrive at Hub', sub: 'Konanakunte Metro' },
      { n: '02', title: 'Verify RVITM ID', sub: 'usn.rvitm@rvei.edu.in' },
      { n: '03', title: 'Post Shared Auto', sub: '3.6 km · ~7 min route' },
      { n: '04', title: 'Match 3 Peers', sub: '10-min live timer' },
      { n: '05', title: 'Live Gate Status', sub: 'Spotted an auto' },
      { n: '06', title: 'Log Plate & Safety', sub: 'KA 05 AB 1234' },
      { n: '07', title: 'Calculate ₹90 Split', sub: 'Equal ₹30.00 shares' },
      { n: '08', title: 'UPI QR Settled', sub: 'Marked Paid · ₹0 Fee' },
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#060913"/>
  <text x="960" y="110" text-anchor="middle" fill="#38BDF8" font-size="20" font-weight="700" font-family="DejaVu Sans, sans-serif">05 · COMPLETE END-TO-END WORKFLOW</text>
  <text x="960" y="164" text-anchor="middle" fill="#F8FAFC" font-size="46" font-weight="800" font-family="DejaVu Sans, sans-serif">From Konanakunte Metro Arrival to ₹30 UPI Settlement</text>
  ${steps.map((st, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = 140 + col * 425;
    const y = 270 + row * 320;
    const arrow = col < 3
      ? `<line x1="${x + 360}" y1="${y + 115}" x2="${x + 425}" y2="${y + 115}" stroke="#38BDF8" stroke-width="3"/>`
      : '';
    return `
      ${arrow}
      <rect x="${x}" y="${y}" width="360" height="230" rx="20" fill="#0F172A" stroke="#3B82F6" stroke-opacity="0.45" stroke-width="2"/>
      <text x="${x + 32}" y="${y + 52}" fill="#38BDF8" font-size="22" font-weight="800" font-family="DejaVu Sans, sans-serif">STEP ${st.n}</text>
      <text x="${x + 32}" y="${y + 115}" fill="#F8FAFC" font-size="28" font-weight="700" font-family="DejaVu Sans, sans-serif">${escXml(st.title)}</text>
      <text x="${x + 32}" y="${y + 162}" fill="#94A3B8" font-size="21" font-family="DejaVu Sans, sans-serif">${escXml(st.sub)}</text>
    `;
  }).join('')}
  <path d="M 1600 500 L 1600 545 L 320 545 L 320 590" fill="none" stroke="#38BDF8" stroke-width="3" stroke-dasharray="8 6"/>
</svg>`;
  }

  if (scene.id === 's6-architecture') {
    const layers = [
      { x: 110, title: 'Frontend UI', items: ['Next.js App Router', 'React + TypeScript', 'Tailwind CSS + Lucide'] },
      { x: 470, title: 'API Layer', items: ['Next.js API Routes', '/api/pools/*', 'OTP Auth & Session'] },
      { x: 830, title: 'Data & State', items: ['Prisma ORM', 'CUID Pool Records', 'Live Sync Polling'] },
      { x: 1190, title: 'Geospatial Maps', items: ['Leaflet Maps', 'OpenStreetMap Tiles', '6 Fixed Hub Routes'] },
      { x: 1550, title: 'UPI & Hosting', items: ['Dynamic UPI URIs', 'QR Code Generator', 'Vercel Edge Network'] },
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="#060913"/>
  <text x="960" y="110" text-anchor="middle" fill="#38BDF8" font-size="20" font-weight="700" font-family="DejaVu Sans, sans-serif">06 · VERIFIED TECHNOLOGY &amp; ARCHITECTURE</text>
  <text x="960" y="164" text-anchor="middle" fill="#F8FAFC" font-size="46" font-weight="800" font-family="DejaVu Sans, sans-serif">Full-Stack Architecture Powering AutoSync</text>
  ${layers.map((layer, idx) => `
    ${idx < layers.length - 1 ? `<line x1="${layer.x + 290}" y1="530" x2="${layer.x + 360}" y2="530" stroke="#06B6D4" stroke-width="4"/>` : ''}
    <rect x="${layer.x}" y="290" width="290" height="480" rx="22" fill="#0F172A" stroke="#3B82F6" stroke-opacity="0.5" stroke-width="2"/>
    <rect x="${layer.x}" y="290" width="290" height="72" rx="22" fill="#1E3A8A" fill-opacity="0.55"/>
    <text x="${layer.x + 145}" y="336" text-anchor="middle" fill="#F8FAFC" font-size="24" font-weight="800" font-family="DejaVu Sans, sans-serif">${escXml(layer.title)}</text>
    ${layer.items.map((it, j) => `
      <rect x="${layer.x + 24}" y="${400 + j * 110}" width="242" height="78" rx="12" fill="#0B1120" stroke="#334155"/>
      <text x="${layer.x + 145}" y="${447 + j * 110}" text-anchor="middle" fill="#CBD5E1" font-size="20" font-weight="600" font-family="DejaVu Sans, sans-serif">${escXml(it)}</text>
    `).join('')}
  `).join('')}
  <text x="960" y="885" text-anchor="middle" fill="#94A3B8" font-size="24" font-family="DejaVu Sans, sans-serif">Frontend  →  Backend APIs  →  Relational Pool State  →  Interactive Maps  →  UPI Settlement</text>
</svg>`;
  }

  // s7-outro
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <radialGradient id="outroGlow" cx="50%" cy="48%" r="55%">
      <stop offset="0%" stop-color="#312E81" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#060913" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#outroGlow)"/>
  <text x="960" y="250" text-anchor="middle" fill="#38BDF8" font-size="22" font-weight="700" font-family="DejaVu Sans, sans-serif">07 · BUILT FOR RVITM STUDENTS</text>
  <text x="960" y="385" text-anchor="middle" fill="#FFFFFF" font-size="92" font-weight="800" font-family="DejaVu Sans, sans-serif">AutoSync</text>
  <text x="960" y="465" text-anchor="middle" fill="#818CF8" font-size="42" font-weight="700" font-family="DejaVu Sans, sans-serif">Share the auto. Split the fare.</text>
  <rect x="240" y="560" width="440" height="180" rx="18" fill="#0F172A" stroke="#334155"/>
  <text x="460" y="635" text-anchor="middle" fill="#6EE7B7" font-size="42" font-weight="800" font-family="DejaVu Sans, sans-serif">67% Saved</text>
  <text x="460" y="690" text-anchor="middle" fill="#94A3B8" font-size="22" font-family="DejaVu Sans, sans-serif">₹30 split vs ₹90 solo</text>
  <rect x="740" y="560" width="440" height="180" rx="18" fill="#0F172A" stroke="#334155"/>
  <text x="960" y="635" text-anchor="middle" fill="#38BDF8" font-size="42" font-weight="800" font-family="DejaVu Sans, sans-serif">6 Fixed Hubs</text>
  <text x="960" y="690" text-anchor="middle" fill="#94A3B8" font-size="22" font-family="DejaVu Sans, sans-serif">Verified @rvei.edu.in riders</text>
  <rect x="1240" y="560" width="440" height="180" rx="18" fill="#0F172A" stroke="#334155"/>
  <text x="1460" y="635" text-anchor="middle" fill="#F8FAFC" font-size="42" font-weight="800" font-family="DejaVu Sans, sans-serif">₹0 Platform Fee</text>
  <text x="1460" y="690" text-anchor="middle" fill="#94A3B8" font-size="22" font-family="DejaVu Sans, sans-serif">Direct peer-to-peer UPI QR</text>
  <text x="960" y="880" text-anchor="middle" fill="#64748B" font-size="24" font-family="DejaVu Sans, sans-serif">https://autosync-two.vercel.app</text>
</svg>`;
}

function runFfmpeg(args: string[]) {
  const res = spawnSync('ffmpeg', args, { stdio: 'pipe' });
  if (res.status !== 0) {
    throw new Error(`ffmpeg failed: ${res.stderr?.toString()}`);
  }
}

function writeWav(filePath: string, samples: Float32Array, sampleRate = 44100) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

function readWavMono16(filePath: string): Int16Array {
  const buf = fs.readFileSync(filePath);
  const dataOffset = buf.indexOf(Buffer.from('data')) + 8;
  const count = Math.floor((buf.length - dataOffset) / 2);
  const out = new Int16Array(count);
  for (let i = 0; i < count; i++) {
    out[i] = buf.readInt16LE(dataOffset + i * 2);
  }
  return out;
}

function buildAudioTrack(): string {
  const sampleRate = 44100;
  const totalSamples = TOTAL_DURATION_SEC * sampleRate;
  const mix = new Float32Array(totalSamples);

  // 1. Subtle ambient electronic pad chords (Am9 -> Fmaj7 -> Cmaj9 -> G6)
  const chords = [
    [220.0, 261.63, 329.63, 493.88],
    [174.61, 220.0, 261.63, 329.63],
    [130.81, 196.0, 246.94, 293.66],
    [196.0, 246.94, 293.66, 329.63],
  ];
  const barDur = 8;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const barIdx = Math.floor(t / barDur) % chords.length;
    const barPhase = (t % barDur) / barDur;
    const env = Math.sin(Math.PI * barPhase) * 0.75 + 0.25;
    const chord = chords[barIdx];
    let pad = 0;
    for (let c = 0; c < chord.length; c++) {
      pad += Math.sin(2 * Math.PI * chord[c] * t) * 0.25;
    }
    const pulse = Math.sin(2 * Math.PI * (chord[0] * 0.5) * t) * Math.exp(-((t % 2) * 2.2)) * 0.28;
    const fadeOut = t > TOTAL_DURATION_SEC - 4 ? Math.max(0, (TOTAL_DURATION_SEC - t) / 4) : 1;
    mix[i] = (pad * 0.055 * env + pulse * 0.05) * fadeOut;
  }

  // 2. Scene transition chimes & alert tones
  for (const scene of DEMO_SCENES) {
    const startSample = Math.floor(scene.startSec * sampleRate);
    if (scene.sfx === 'alert') {
      for (let k = 0; k < sampleRate * 0.6; k++) {
        const idx = startSample + k;
        if (idx >= totalSamples) break;
        const kt = k / sampleRate;
        const beep = Math.sin(2 * Math.PI * 880 * kt) * Math.exp(-kt * 6) * 0.14;
        mix[idx] += beep;
      }
    } else if (scene.sfx === 'chime' || scene.sfx === 'success') {
      const freqs = scene.sfx === 'success' ? [523.25, 659.25, 783.99] : [440, 554.37, 659.25];
      freqs.forEach((f, n) => {
        const offset = startSample + Math.floor(n * 0.09 * sampleRate);
        for (let k = 0; k < sampleRate * 0.5; k++) {
          const idx = offset + k;
          if (idx >= totalSamples) break;
          const kt = k / sampleRate;
          mix[idx] += Math.sin(2 * Math.PI * f * kt) * Math.exp(-kt * 7) * 0.09;
        }
      });
    }
  }

  // 3. Spoken narration via flite (voice=rms) placed on timeline
  for (const cue of SUBTITLE_CUES) {
    const wavPath = path.join(VO_DIR, `${cue.id}.wav`);
    if (!fs.existsSync(wavPath)) {
      const cleanText = cue.text
        .replace(/₹/g, 'rupees ')
        .replace(/—/g, ', ')
        .replace(/’/g, "'")
        .replace(/[:;]/g, ',');
      const txtPath = path.join(VO_DIR, `${cue.id}.txt`);
      fs.writeFileSync(txtPath, cleanText);
      runFfmpeg([
        '-y',
        '-f',
        'lavfi',
        '-i',
        `flite=textfile='${txtPath}':voice=rms`,
        '-ar',
        String(sampleRate),
        '-ac',
        '1',
        wavPath,
      ]);
    }
    const voSamples = readWavMono16(wavPath);
    const startSample = Math.floor((cue.startSec + 0.25) * sampleRate);
    const maxLen = Math.floor((cue.endSec - cue.startSec - 0.15) * sampleRate);
    const len = Math.min(voSamples.length, maxLen);
    for (let k = 0; k < len; k++) {
      const idx = startSample + k;
      if (idx >= totalSamples) break;
      // Duck music cleanly under speech
      mix[idx] = mix[idx] * 0.45 + (voSamples[k] / 32768) * 0.72;
    }
  }

  const audioOut = path.join(WORK_DIR, 'master-audio.wav');
  writeWav(audioOut, mix, sampleRate);
  return audioOut;
}

function buildAssSubtitles(): string {
  const assPath = path.join(WORK_DIR, 'subtitles.ass');
  const fmt = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    const cs = Math.floor((sec - Math.floor(sec)) * 100);
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,DejaVu Sans,34,&H00F8FAFC,&H000000FF,&H00060913,&HA0060913,0,0,0,0,100,100,0,0,3,2,0,2,120,120,52,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const lines = SUBTITLE_CUES.map(
    (c) => `Dialogue: 0,${fmt(c.startSec)},${fmt(c.endSec)},Default,,0,0,0,,${c.text.replace(/\n/g, ' ')}`
  ).join('\n');
  fs.writeFileSync(assPath, header + lines + '\n');
  return assPath;
}

function buildSceneSegment(scene: DemoScene): string {
  const segPath = path.join(SEG_DIR, `${scene.id}.mp4`);
  if (fs.existsSync(segPath) && fs.statSync(segPath).size > 10000) {
    return segPath;
  }
  const dur = scene.endSec - scene.startSec;

  if (scene.mode === 'video-clip' && scene.mediaSrc) {
    const clipFile = path.join(ROOT, 'public', scene.mediaSrc.replace(/^\//, ''));
    const overlaySvg = path.join(PLATE_DIR, `${scene.id}-overlay.svg`);
    const overlayPng = path.join(PLATE_DIR, `${scene.id}-overlay.png`);
    fs.writeFileSync(overlaySvg, buildOverlaySvg(scene));
    runFfmpeg(['-y', '-i', overlaySvg, '-frames:v', '1', overlayPng]);
    runFfmpeg([
      '-y',
      '-stream_loop',
      '-1',
      '-i',
      clipFile,
      '-i',
      overlayPng,
      '-filter_complex',
      `[0:v]scale=1920:1080:flags=lanczos,fps=30,setpts=PTS-STARTPTS[bg];[bg][1:v]overlay=0:0:format=auto[v]`,
      '-map',
      '[v]',
      '-t',
      String(dur),
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      segPath,
    ]);
    return segPath;
  }

  if (scene.mode === 'shot-focus' && scene.mediaSrc) {
    const shotFile = path.join(ROOT, 'public', scene.mediaSrc.replace(/^\//, ''));
    const overlaySvg = path.join(PLATE_DIR, `${scene.id}-overlay.svg`);
    const overlayPng = path.join(PLATE_DIR, `${scene.id}-overlay.png`);
    fs.writeFileSync(overlaySvg, buildOverlaySvg(scene));
    runFfmpeg(['-y', '-i', overlaySvg, '-frames:v', '1', overlayPng]);
    const frames = dur * 30;
    const zStart = scene.camera?.startScale ?? 1.0;
    const zEnd = scene.camera?.endScale ?? 1.12;
    const fx = (scene.camera?.focusX ?? 50) / 100;
    const fy = (scene.camera?.focusY ?? 50) / 100;
    const zExpr = `${zStart}+(${zEnd - zStart})*on/${frames}`;
    const xExpr = `(iw-iw/zoom)*${fx}`;
    const yExpr = `(ih-ih/zoom)*${fy}`;

    runFfmpeg([
      '-y',
      '-loop',
      '1',
      '-i',
      shotFile,
      '-i',
      overlayPng,
      '-filter_complex',
      `[0:v]zoompan=z='${zExpr}':x='${xExpr}':y='${yExpr}':d=${frames}:s=1920x1080:fps=30[bg];[bg][1:v]overlay=0:0:format=auto[v]`,
      '-map',
      '[v]',
      '-t',
      String(dur),
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      segPath,
    ]);
    return segPath;
  }

  // Motion-graphic / diagram plates
  const plateSvg = path.join(PLATE_DIR, `${scene.id}.svg`);
  const platePng = path.join(PLATE_DIR, `${scene.id}.png`);
  fs.writeFileSync(plateSvg, buildPlateSvg(scene));
  runFfmpeg(['-y', '-i', plateSvg, '-frames:v', '1', platePng]);
  const frames = dur * 30;
  runFfmpeg([
    '-y',
    '-loop',
    '1',
    '-i',
    platePng,
    '-vf',
    `zoompan=z='1.0+0.05*on/${frames}':x='(iw-iw/zoom)*0.5':y='(ih-ih/zoom)*0.5':d=${frames}:s=1920x1080:fps=30,fade=t=in:st=0:d=0.45,fade=t=out:st=${Math.max(0, dur - 0.45)}:d=0.45`,
    '-t',
    String(dur),
    '-c:v',
    'libx264',
    '-preset',
    'ultrafast',
    '-crf',
    '20',
    '-pix_fmt',
    'yuv420p',
    segPath,
  ]);
  return segPath;
}

async function main() {
  console.log('1/4 Building 450s stereo audio track (ambient score + SFX + voiceover)...');
  const audioOutCached = path.join(WORK_DIR, 'master-audio.wav');
  const audioWav = fs.existsSync(audioOutCached) && fs.statSync(audioOutCached).size > 1000000
    ? audioOutCached
    : buildAudioTrack();

  console.log('2/4 Rendering 15 1080p30 scene segments...');
  const segments: string[] = [];
  for (const scene of DEMO_SCENES) {
    process.stdout.write(`  - ${scene.id} (${scene.endSec - scene.startSec}s)... `);
    const seg = buildSceneSegment(scene);
    segments.push(seg);
    console.log('done');
  }

  console.log('3/4 Concatenating video + burning ASS subtitles + muxing AAC audio...');
  const concatList = path.join(WORK_DIR, 'concat.txt');
  fs.writeFileSync(concatList, segments.map((s) => `file '${s}'`).join('\n'));
  const assPath = buildAssSubtitles();
  const rawConcat = path.join(WORK_DIR, 'raw-concat.mp4');

  runFfmpeg([
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    concatList,
    '-c',
    'copy',
    rawConcat,
  ]);

  runFfmpeg([
    '-y',
    '-i',
    rawConcat,
    '-i',
    audioWav,
    '-vf',
    `ass=${assPath}`,
    '-c:v',
    'libx264',
    '-preset',
    'ultrafast',
    '-crf',
    '21',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-shortest',
    '-movflags',
    '+faststart',
    OUTPUT_PUBLIC,
  ]);

  fs.copyFileSync(OUTPUT_PUBLIC, OUTPUT_ARTIFACT);
  const probe = execSync(
    `ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_type,width,height,r_frame_rate -of default=noprint_wrappers=1 "${OUTPUT_PUBLIC}"`,
    { encoding: 'utf8' }
  );
  console.log('4/4 Master MP4 complete!\n' + probe);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
