import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { SUBTITLE_CUES } from './src/data/demoTimeline.ts';
import { generateSrtSubtitles } from './src/utils/timelineEngine.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    const mp4Path = path.join(__dirname, 'public', 'media', 'autosync-product-demo.mp4');
    const mp4Ready = fs.existsSync(mp4Path);
    const mp4Bytes = mp4Ready ? fs.statSync(mp4Path).size : 0;
    res.json({ ok: true, mp4Ready, mp4Bytes });
  });

  app.get('/api/subtitles.srt', (_req, res) => {
    const srt = generateSrtSubtitles(SUBTITLE_CUES);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="AutoSync-Demo-Subtitles.srt"');
    res.send(srt);
  });

  app.get('/api/download-demo', (_req, res) => {
    const mp4Path = path.join(__dirname, 'public', 'media', 'autosync-product-demo.mp4');
    if (!fs.existsSync(mp4Path)) {
      res.status(404).json({ error: 'Master MP4 file not found' });
      return;
    }
    res.download(mp4Path, 'AutoSync-Product-Demo-1080p.mp4');
  });

  // Explicit static serving for public/media with range support
  const publicDir = path.join(__dirname, 'public');
  app.use('/media', express.static(path.join(publicDir, 'media'), {
    acceptRanges: true,
    maxAge: '1h',
  }));

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AutoSync Showcase server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
