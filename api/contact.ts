import type { IncomingMessage, ServerResponse } from 'http';
import {
  MalformedJsonError,
  MAX_BODY_BYTES,
  PayloadTooLargeError,
  parsePreParsedBody,
  processContactSubmission,
  readJsonBody,
} from './_lib/contact.js';

type VercelRequest = IncomingMessage & {
  body?: unknown;
};

function sendJson(res: ServerResponse, status: number, payload: { success: boolean; message: string }) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

export default async function handler(req: VercelRequest, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { success: false, message: 'Method not allowed.' });
    return;
  }

  let payload: unknown;
  try {
    const contentLengthHeader = req.headers['content-length'];
    const contentLength = typeof contentLengthHeader === 'string' ? Number(contentLengthHeader) : Number.NaN;
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      req.resume();
      throw new PayloadTooLargeError();
    }

    const preParsed = req.body;
    if (preParsed !== undefined) {
      payload = parsePreParsedBody(preParsed);
    } else {
      payload = await readJsonBody(req);
    }
  } catch (err: unknown) {
    if (err instanceof PayloadTooLargeError) {
      sendJson(res, 413, { success: false, message: 'Request body is too large (max 20 KB).' });
      return;
    }
    if (err instanceof MalformedJsonError) {
      sendJson(res, 400, { success: false, message: 'Invalid JSON payload.' });
      return;
    }
    sendJson(res, 400, { success: false, message: 'Invalid JSON payload.' });
    return;
  }

  const result = await processContactSubmission(payload);
  sendJson(res, result.status, result.body);
}
