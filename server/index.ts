import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  isSmtpConfigured,
  MAX_BODY_BYTES,
  processContactSubmission,
} from '../api/_lib/contact.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: MAX_BODY_BYTES }));

app.use((err: { type?: string; status?: number }, _req: Request, res: Response, next: NextFunction) => {
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    res.status(413).json({ success: false, message: 'Request body is too large (max 20 KB).' });
    return;
  }
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    res.status(400).json({ success: false, message: 'Invalid JSON payload.' });
    return;
  }
  next(err);
});

app.use((req, _res, next) => {
  console.log(`[server] ${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

if (isSmtpConfigured()) {
  console.log('[server] SMTP configuration loaded.');
} else {
  console.log('[server] SMTP credentials missing. Contact requests will return 503 until SMTP_USER and SMTP_PASS are set.');
}

app.post('/api/contact', async (req: Request, res: Response) => {
  const result = await processContactSubmission(req.body);
  res.status(result.status).json(result.body);
});

const distPath =
  path.basename(path.dirname(__dirname)) === 'dist'
    ? path.resolve(__dirname, '..')
    : path.resolve(__dirname, '../dist');

app.use(express.static(distPath));

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    next();
    return;
  }
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).send("Built assets not found. Run 'npm run build' first.");
    }
  });
});

app.listen(PORT, () => {
  console.log(`[server] Portfolio server running on port ${PORT}`);
});
