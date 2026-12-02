export type VisualMode =
  | 'three-intro'
  | 'problem-split'
  | 'video-clip'
  | 'shot-focus'
  | 'workflow-flow'
  | 'three-arch'
  | 'three-outro';

export type SfxCue = 'none' | 'riser' | 'whoosh' | 'click' | 'chime' | 'alert' | 'success';

export interface HighlightBox {
  x: number; // percentage 0-100
  y: number;
  w: number;
  h: number;
  label: string;
  tone?: 'blue' | 'cyan' | 'emerald' | 'red';
}

export interface CursorTarget {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  clickAt?: number; // 0-1 normalized progress inside scene
}

export interface CameraKeyframe {
  startScale: number;
  endScale: number;
  focusX: number; // 0-100 percentage origin
  focusY: number;
}

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  speaker?: string;
}

export interface DemoChapter {
  id: string;
  number: string;
  title: string;
  startSec: number;
  endSec: number;
  summary: string;
}

export interface DemoScene {
  id: string;
  chapterId: string;
  title: string;
  kicker: string;
  startSec: number;
  endSec: number;
  mode: VisualMode;
  mediaSrc?: string;
  fallbackShot?: string;
  camera?: CameraKeyframe;
  highlight?: HighlightBox;
  cursor?: CursorTarget;
  calloutTitle?: string;
  calloutBody?: string;
  sfx?: SfxCue;
}

export const TOTAL_DURATION_SEC = 450; // 7 minutes 30 seconds

export const DEMO_CHAPTERS: DemoChapter[] = [
  {
    id: 'ch-1',
    number: '01',
    title: 'Cinematic Introduction',
    startSec: 0,
    endSec: 40,
    summary: '3D transit network overview around RVITM and introduction to AutoSync.',
  },
  {
    id: 'ch-2',
    number: '02',
    title: 'Problem & Solution',
    startSec: 40,
    endSec: 85,
    summary: 'Why daily solo campus commutes fail students and how peer-to-peer pooling fixes it.',
  },
  {
    id: 'ch-3',
    number: '03',
    title: 'Website Overview',
    startSec: 85,
    endSec: 130,
    summary: 'Landing page architecture, live pool card, and RVITM college email authentication.',
  },
  {
    id: 'ch-4',
    number: '04',
    title: 'Feature Demonstration',
    startSec: 130,
    endSec: 325,
    summary: 'Interactive walkthrough of all six AutoSync modules: Find, Post, Live Pool, UPI QR, Safety SOS, and Payments.',
  },
  {
    id: 'ch-5',
    number: '05',
    title: 'End-to-End Workflow',
    startSec: 325,
    endSec: 385,
    summary: 'Complete student journey from Konanakunte Metro arrival to ₹30 UPI settlement at campus.',
  },
  {
    id: 'ch-6',
    number: '06',
    title: 'Technology & Architecture',
    startSec: 385,
    endSec: 420,
    summary: '3D system breakdown: Next.js App Router, REST APIs, Prisma records, Leaflet maps, and UPI deep links.',
  },
  {
    id: 'ch-7',
    number: '07',
    title: 'Conclusion & Value',
    startSec: 420,
    endSec: 450,
    summary: 'Practical impact for RVITM engineering teams and daily student commuters.',
  },
];

export const DEMO_SCENES: DemoScene[] = [
  {
    id: 's1-network',
    chapterId: 'ch-1',
    title: 'Bengaluru Transit Corridor to RVITM',
    kicker: 'Section 1 · Introduction',
    startSec: 0,
    endSec: 22,
    mode: 'three-intro',
    sfx: 'riser',
    calloutTitle: '6 Transit Junctions · 1 Campus Destination',
    calloutBody: 'Every morning, students arrive across Green Line metro stations and Bannerghatta junctions heading to RVITM.',
  },
  {
    id: 's1-reveal',
    chapterId: 'ch-1',
    title: 'Introducing AutoSync',
    kicker: 'Section 1 · Brand Reveal',
    startSec: 22,
    endSec: 40,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/01-landing-hero.png',
    camera: { startScale: 1.12, endScale: 1.0, focusX: 50, focusY: 42 },
    sfx: 'chime',
    calloutTitle: 'AutoSync · Share the auto. Split the fare.',
    calloutBody: 'Peer-to-peer student ride coordination with 300m pickup radius, max 4 riders, and ₹0 platform fee.',
  },
  {
    id: 's2-problem',
    chapterId: 'ch-2',
    title: 'The Last-Mile Campus Bottleneck',
    kicker: 'Section 2 · Problem & Solution',
    startSec: 40,
    endSec: 85,
    mode: 'problem-split',
    sfx: 'whoosh',
    calloutTitle: 'From ₹90 Solo Friction to ₹30 Verified Pools',
    calloutBody: 'Coordinating verified peers inside a 10-minute window eliminates solo overpaying, cash hassles, and commission markups.',
  },
  {
    id: 's3-landing-scroll',
    chapterId: 'ch-3',
    title: 'Landing Experience & Live Pool Preview',
    kicker: 'Section 3 · Website Overview',
    startSec: 85,
    endSec: 108,
    mode: 'video-clip',
    mediaSrc: '/media/clips/clip-01-landing.mp4',
    fallbackShot: '/media/shots/01-landing-hero.png',
    highlight: { x: 58, y: 18, w: 30, h: 48, label: 'Live Pool Preview Card', tone: 'blue' },
    cursor: { fromX: 30, fromY: 40, toX: 29, toY: 57, clickAt: 0.72 },
    sfx: 'whoosh',
    calloutTitle: 'Instant Clarity Above the Fold',
    calloutBody: 'Visitors immediately see real route splits (₹90 ÷ 3 = ₹30 each), 3-step mechanics, and a 1-click Try Demo entry point.',
  },
  {
    id: 's3-demo-and-login',
    chapterId: 'ch-3',
    title: 'Verified RVITM Email & Demo Personas',
    kicker: 'Section 3 · Authentication Gate',
    startSec: 108,
    endSec: 130,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/04-login-rvitm.png',
    camera: { startScale: 1.0, endScale: 1.18, focusX: 50, focusY: 52 },
    highlight: { x: 35, y: 22, w: 30, h: 30, label: 'usn.rvitm@rvei.edu.in Verification', tone: 'cyan' },
    cursor: { fromX: 42, fromY: 36, toX: 48, toY: 64, clickAt: 0.65 },
    sfx: 'click',
    calloutTitle: 'Campus-Only Trust Boundary',
    calloutBody: 'Authentication accepts only official RVITM college emails via 6-digit OTP, alongside 3 instant demo student profiles.',
  },
  {
    id: 's4-find-ride',
    chapterId: 'ch-4',
    title: 'Module 1: Find a Ride Feed',
    kicker: 'Section 4 · Feature Demonstration',
    startSec: 130,
    endSec: 162,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/10-find-ride-populated.png',
    camera: { startScale: 1.0, endScale: 1.16, focusX: 45, focusY: 30 },
    highlight: { x: 26, y: 10, w: 51, h: 28, label: '6-Hub Filter & Live Departure Card', tone: 'blue' },
    cursor: { fromX: 31, fromY: 14, toX: 37, toY: 38, clickAt: 0.6 },
    sfx: 'click',
    calloutTitle: 'Real-Time Departures Leaving Soon',
    calloutBody: 'Filter active rides across all 6 RVITM pickup stops with live seat progress bars, departure countdowns, and per-rider fare estimates.',
  },
  {
    id: 's4-post-ride-map',
    chapterId: 'ch-4',
    title: 'Module 2: Post a Ride & Route Estimator',
    kicker: 'Section 4 · Feature Demonstration',
    startSec: 162,
    endSec: 205,
    mode: 'video-clip',
    mediaSrc: '/media/clips/clip-02-login-and-post.mp4',
    fallbackShot: '/media/shots/06-post-ride-map.png',
    highlight: { x: 52, y: 46, w: 43, h: 45, label: 'Leaflet + OpenStreetMap Route', tone: 'cyan' },
    cursor: { fromX: 28, fromY: 30, toX: 36, toY: 88, clickAt: 0.78 },
    sfx: 'whoosh',
    calloutTitle: '6 Fixed Hubs · Vehicle Mode · Women-Only Pool',
    calloutBody: 'Selecting any metro stop recalculates distance (3.6 km), travel time (~7 min), 3-in-Auto vs 4-in-Cab splits, and renders the live route.',
  },
  {
    id: 's4-pool-live-sync',
    chapterId: 'ch-4',
    title: 'Module 3: Live Pool Room & Solo Simulator',
    kicker: 'Section 4 · Feature Demonstration',
    startSec: 205,
    endSec: 242,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/07-pool-live-sync.png',
    camera: { startScale: 1.02, endScale: 1.22, focusX: 42, focusY: 64 },
    highlight: { x: 20, y: 45, w: 43, h: 42, label: 'Live Rider Sync & Status Chips', tone: 'blue' },
    cursor: { fromX: 40, fromY: 60, toX: 36, toY: 94, clickAt: 0.55 },
    sfx: 'chime',
    calloutTitle: 'Real-Time Rider Coordination',
    calloutBody: 'Track seats filling in real time, transfer Ride Lead ownership, test multi-rider flows with Solo Simulator, and broadcast 1-tap gate updates.',
  },
  {
    id: 's4-upi-qr-split',
    chapterId: 'ch-4',
    title: 'Module 4: Dynamic UPI Fare Split & QR',
    kicker: 'Section 4 · Feature Demonstration',
    startSec: 242,
    endSec: 278,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/08-upi-qr-split.png',
    camera: { startScale: 1.0, endScale: 1.24, focusX: 74, focusY: 42 },
    highlight: { x: 61, y: 8, w: 24, h: 74, label: 'Dynamic UPI QR & Settlement Tracker', tone: 'emerald' },
    cursor: { fromX: 70, fromY: 22, toX: 73, toY: 56, clickAt: 0.5 },
    sfx: 'success',
    calloutTitle: 'Instant Direct UPI Settlement',
    calloutBody: 'Enter the driver fare (₹90), compute equal ₹30.00 shares, generate scannable QR codes for GPay/PhonePe/Paytm/BHIM, and mark riders Paid.',
  },
  {
    id: 's4-safety-sos',
    chapterId: 'ch-4',
    title: 'Module 5: Ride Safety & 1-Tap SOS',
    kicker: 'Section 4 · Feature Demonstration',
    startSec: 278,
    endSec: 306,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/09c-sos-modal-clean.png',
    camera: { startScale: 1.0, endScale: 1.15, focusX: 55, focusY: 50 },
    highlight: { x: 38, y: 31, w: 24, h: 40, label: 'Emergency SOS Protocol & Plate Log', tone: 'red' },
    cursor: { fromX: 74, fromY: 75, toX: 50, toY: 54, clickAt: 0.6 },
    sfx: 'alert',
    calloutTitle: 'Built-In Campus Safety Net',
    calloutBody: 'Students log the auto registration plate (KA 05 AB 1234), share trip links, and can trigger 1-Tap SOS to call Emergency 112 or saved contacts.',
  },
  {
    id: 's4-myrides-payments',
    chapterId: 'ch-4',
    title: 'Module 6: My Rides & UPI Payments Hub',
    kicker: 'Section 4 · Feature Demonstration',
    startSec: 306,
    endSec: 325,
    mode: 'shot-focus',
    mediaSrc: '/media/shots/11-upi-payments-tab.png',
    camera: { startScale: 1.04, endScale: 1.14, focusX: 46, focusY: 24 },
    highlight: { x: 20, y: 12, w: 74, h: 16, label: 'Registered UPI ID · 0% Platform Fee', tone: 'emerald' },
    sfx: 'click',
    calloutTitle: 'Personal Ride & UPI Ledger',
    calloutBody: 'Dedicated sidebar tabs keep active pools and the student’s registered UPI handle (priya@okicici) one click away.',
  },
  {
    id: 's5-workflow-diagram',
    chapterId: 'ch-5',
    title: 'Complete Commute Journey: Metro to Gate',
    kicker: 'Section 5 · End-to-End Workflow',
    startSec: 325,
    endSec: 355,
    mode: 'workflow-flow',
    sfx: 'whoosh',
    calloutTitle: '8-Step Synchronized Commute Pipeline',
    calloutBody: 'From stepping off Konanakunte Cross Metro to settling ₹30 directly via UPI—coordinated in under two minutes.',
  },
  {
    id: 's5-workflow-live',
    chapterId: 'ch-5',
    title: 'Live Execution Across Pool, QR & Safety',
    kicker: 'Section 5 · End-to-End Recording',
    startSec: 355,
    endSec: 385,
    mode: 'video-clip',
    mediaSrc: '/media/clips/clip-03-pool-upi-safety.mp4',
    fallbackShot: '/media/shots/08-upi-qr-split.png',
    highlight: { x: 20, y: 12, w: 66, h: 78, label: 'Live Full-Flow Execution', tone: 'blue' },
    sfx: 'chime',
    calloutTitle: 'Real Interaction End-to-End',
    calloutBody: 'Co-riders join, status updates sync, ₹90 splits into ₹30 QR payments, KA 05 AB 1234 saves, and safety alerts stand ready.',
  },
  {
    id: 's6-architecture',
    chapterId: 'ch-6',
    title: 'System Architecture & Verified Stack',
    kicker: 'Section 6 · Technology & Architecture',
    startSec: 385,
    endSec: 420,
    mode: 'three-arch',
    sfx: 'whoosh',
    calloutTitle: 'Next.js · React · API Routes · Prisma · Leaflet · UPI',
    calloutBody: 'Modular full-stack architecture deployed on Vercel edge infrastructure with interactive OpenStreetMap routing and zero-commission UPI URIs.',
  },
  {
    id: 's7-outro',
    chapterId: 'ch-7',
    title: 'Built for Daily Campus Impact',
    kicker: 'Section 7 · Conclusion',
    startSec: 420,
    endSec: 450,
    mode: 'three-outro',
    sfx: 'chime',
    calloutTitle: 'AutoSync · Share the auto. Split the fare.',
    calloutBody: 'Safer, verified, zero-fee commutes engineered specifically for the RVITM student community.',
  },
];

export const SUBTITLE_CUES: SubtitleCue[] = [
  { id: 'c1', startSec: 0, endSec: 9, text: 'Every morning across Bengaluru, hundreds of RVITM students step out of metro stations and transit junctions heading to the same campus.' },
  { id: 'c2', startSec: 9, endSec: 17, text: 'Six major transit corridors converge on one destination—RV Institute of Technology and Management in JP Nagar eighth phase.' },
  { id: 'c3', startSec: 17, endSec: 25, text: 'Yet without real-time peer coordination, students commute separately, paying full solo auto fares and waiting alone at pickup gates.' },
  { id: 'c4', startSec: 25, endSec: 34, text: 'Meet AutoSync: a verified peer-to-peer ride pooling utility built exclusively for RVITM students.' },
  { id: 'c5', startSec: 34, endSec: 40, text: 'Share the auto, split the fare instantly via UPI, and pay zero platform commission.' },

  { id: 'c6', startSec: 40, endSec: 51, text: 'Consider the daily problem: a solo auto ride from Konanakunte Cross Metro to campus costs around ninety rupees per student.' },
  { id: 'c7', startSec: 51, endSec: 62, text: 'Commercial ride apps add surge pricing and platform fees, while group chats bury active departures inside noisy message threads.' },
  { id: 'c8', startSec: 62, endSec: 74, text: 'AutoSync solves this with a focused 300-meter pickup radius, a ten-minute departure window, and verified student-only ride pools.' },
  { id: 'c9', startSec: 74, endSec: 85, text: 'Three students sharing one auto bring the cost down to thirty rupees each—settled directly between peers with zero middleman fees.' },

  { id: 'c10', startSec: 85, endSec: 97, text: 'Opening the live AutoSync website, the hero interface immediately previews a real ride pool leaving from Konanakunte Cross Metro to RVITM Campus Gate.' },
  { id: 'c11', startSec: 97, endSec: 108, text: 'Scrolling down reveals the three-step workflow—pick a stop, match with students, split via UPI—alongside safety and live coordination highlights.' },
  { id: 'c12', startSec: 108, endSec: 119, text: 'Clicking Try Demo or Login brings students to the RVITM authentication gate, which restricts sign-in to official rvei.edu.in college email addresses.' },
  { id: 'c13', startSec: 119, endSec: 130, text: 'For instant evaluation, AutoSync also provides one-click demo personas including Priya Sharma, Rahul Verma, and Ananya Singh.' },

  { id: 'c14', startSec: 130, endSec: 141, text: 'Inside the dashboard, Module one is Find a Ride—showing active rides leaving soon with live departure countdowns and seat progress bars.' },
  { id: 'c15', startSec: 141, endSec: 152, text: 'Students can filter rides across six fixed transit hubs: Konanakunte Metro, Gottigere, JP Nagar sixth phase, Anjanapura, Yelchenahalli, and Bannerghatta.' },
  { id: 'c16', startSec: 152, endSec: 162, text: 'At the bottom, the Your Next Ride bar keeps the student’s joined departure pinned for immediate access.' },

  { id: 'c17', startSec: 162, endSec: 174, text: 'Module two is Post a Ride. The destination is locked to RVITM campus so every pool moves toward the exact same goal.' },
  { id: 'c18', startSec: 174, endSec: 186, text: 'Picking a hub dynamically updates the interactive Leaflet and OpenStreetMap route, calculating exact distance and estimated travel time.' },
  { id: 'c19', startSec: 186, endSec: 196, text: 'Students compare per-person splits for three in an auto, two in an auto, or four in a shared cab before selecting their vehicle mode.' },
  { id: 'c20', startSec: 196, endSec: 205, text: 'An optional Women-Only Ride toggle lets female RVITM riders match exclusively with verified female peers, then publish with Post and Match Ride.' },

  { id: 'c21', startSec: 205, endSec: 217, text: 'Module three is the Live Pool Room. A ten-minute countdown timer and live sync indicator coordinate everyone before departure.' },
  { id: 'c22', startSec: 217, endSec: 229, text: 'Using the built-in Solo Simulator button, anyone testing the platform can simulate verified peers joining seats two and three in real time.' },
  { id: 'c23', startSec: 229, endSec: 242, text: 'Riders broadcast one-tap status updates—At Gate 2, Spotted an auto, Two minutes away, or In auto now—and the Lead role can be transferred anytime.' },

  { id: 'c24', startSec: 242, endSec: 254, text: 'Module four is Fare Split and Dynamic UPI. Once the auto driver quotes the fare—for example, ninety rupees—the Ride Lead enters the total.' },
  { id: 'c25', startSec: 254, endSec: 266, text: 'Clicking Calculate UPI Shares divides the fare equally to thirty rupees per rider and generates a scannable UPI QR code linked to the Lead’s handle.' },
  { id: 'c26', startSec: 266, endSec: 278, text: 'Co-riders scan via GPay, PhonePe, Paytm, or BHIM, tap Open UPI App or Copy, and the Lead tracks settlement with one-click Mark Paid buttons.' },

  { id: 'c27', startSec: 278, endSec: 292, text: 'Module five is Ride Safety. Students can log the auto registration number—such as KA 05 AB 1234—and share trip details directly with trusted contacts.' },
  { id: 'c28', startSec: 292, endSec: 306, text: 'In an emergency, One-Tap SOS activates a persistent red alert banner across the pool and opens the Emergency SOS Protocol for dialing 112.' },

  { id: 'c29', startSec: 306, endSec: 316, text: 'Finally, Module six brings together My Rides and the UPI Payments hub, displaying the student’s registered UPI handle and settlement status.' },
  { id: 'c30', startSec: 316, endSec: 325, text: 'Across every screen, AutoSync maintains zero commission and zero hidden platform fees.' },

  { id: 'c31', startSec: 325, endSec: 340, text: 'Let us trace the complete end-to-end workflow: Priya arrives at Konanakunte Cross Metro, signs in with her RVITM profile, and posts a Shared Auto.' },
  { id: 'c32', startSec: 340, endSec: 355, text: 'Within minutes, two peers claim the remaining seats, spot an auto at Gate 2, and lock in vehicle plate KA 05 AB 1234 for accountability.' },
  { id: 'c33', startSec: 355, endSec: 370, text: 'In the live recording, you can see the entire coordination cycle happening seamlessly inside one browser tab—status updates, QR generation, and Paid confirmations.' },
  { id: 'c34', startSec: 370, endSec: 385, text: 'What used to require frantic phone calls and spare cash change finishes cleanly in seconds.' },

  { id: 'c35', startSec: 385, endSec: 398, text: 'Under the hood, AutoSync runs on a modern Next.js App Router and React frontend styled with Tailwind CSS and Lucide iconography.' },
  { id: 'c36', startSec: 398, endSec: 410, text: 'Client interactions flow through Next.js API routes managing pool state and Prisma-backed CUID ride records, paired with Leaflet and OpenStreetMap routing.' },
  { id: 'c37', startSec: 410, endSec: 420, text: 'Dynamic UPI URI construction powers instant peer-to-peer QR settlement, all deployed globally on Vercel.' },

  { id: 'c38', startSec: 420, endSec: 435, text: 'For RVITM students, AutoSync delivers up to sixty-seven percent daily fare savings, verified college-only safety, and zero platform fees.' },
  { id: 'c39', startSec: 435, endSec: 450, text: 'AutoSync: Share the auto. Split the fare. Ready for every campus commute.' },
];
