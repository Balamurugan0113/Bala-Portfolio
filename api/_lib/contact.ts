import type { IncomingMessage } from 'http';
import nodemailer from 'nodemailer';

export const RECIPIENT_EMAIL = 'tharanishbalaa@gmail.com';
export const MAX_BODY_BYTES = 20 * 1024;
const SMTP_TIMEOUT_MS = 10_000;

const EMAIL_PATTERN = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;

export class PayloadTooLargeError extends Error {
  constructor() {
    super('Request body exceeds 20 KB limit.');
    this.name = 'PayloadTooLargeError';
  }
}

export class MalformedJsonError extends Error {
  constructor() {
    super('Invalid JSON payload.');
    this.name = 'MalformedJsonError';
  }
}

export interface ContactSubmission {
  name: string;
  email: string;
  company: string;
  message: string;
}

export interface ContactResponse {
  status: number;
  body: {
    success: boolean;
    message: string;
  };
}

interface SmtpConfig {
  user: string;
  pass: string;
  host: string;
  port: number;
  secure: boolean;
}

export function getSmtpConfig(): SmtpConfig | null {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    return null;
  }

  const parsedPort = Number.parseInt(process.env.SMTP_PORT || '587', 10);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 587;

  return {
    user,
    pass,
    host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    port,
    secure: process.env.SMTP_SECURE === 'true',
  };
}

export function isSmtpConfigured(): boolean {
  return getSmtpConfig() !== null;
}

export function createTransporter(config: SmtpConfig): nodemailer.Transporter {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: SMTP_TIMEOUT_MS,
    greetingTimeout: SMTP_TIMEOUT_MS,
    socketTimeout: SMTP_TIMEOUT_MS,
  });
}

function stripLineBreaks(value: string, replacement: string): string {
  return value.replace(/[\r\n]+/g, replacement).trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  if (email.length === 0 || email.length > 254) {
    return false;
  }
  if (!EMAIL_PATTERN.test(email)) {
    return false;
  }
  const parts = email.split('@');
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
  if (!local || local.length > 64 || !domain) {
    return false;
  }
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return false;
  }
  const labels = domain.split('.');
  return labels.every((label) => label.length > 0 && label.length <= 63 && !label.startsWith('-') && !label.endsWith('-'));
}

export function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const contentLengthHeader = req.headers['content-length'];
    const contentLength = typeof contentLengthHeader === 'string' ? Number(contentLengthHeader) : Number.NaN;
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      req.resume();
      reject(new PayloadTooLargeError());
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        req.resume();
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        reject(new MalformedJsonError());
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new MalformedJsonError());
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      reject(new MalformedJsonError());
    });
  });
}

export function parsePreParsedBody(body: unknown): unknown {
  if (Buffer.isBuffer(body)) {
    if (body.length > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    const raw = body.toString('utf8');
    if (!raw.trim()) {
      throw new MalformedJsonError();
    }
    try {
      return JSON.parse(raw);
    } catch {
      throw new MalformedJsonError();
    }
  }

  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    if (!body.trim()) {
      throw new MalformedJsonError();
    }
    try {
      return JSON.parse(body);
    } catch {
      throw new MalformedJsonError();
    }
  }

  if (body !== null && typeof body === 'object') {
    if (Buffer.byteLength(JSON.stringify(body), 'utf8') > MAX_BODY_BYTES) {
      throw new PayloadTooLargeError();
    }
    return body;
  }

  throw new MalformedJsonError();
}

type ValidationResult =
  | { kind: 'honeypot' }
  | { kind: 'error'; message: string }
  | { kind: 'ok'; data: ContactSubmission };

export function validateContactPayload(payload: unknown): ValidationResult {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { kind: 'error', message: 'Invalid request body.' };
  }

  const record = payload as Record<string, unknown>;

  if (record.website !== undefined) {
    if (typeof record.website !== 'string') {
      return { kind: 'error', message: 'Invalid field type.' };
    }
    if (record.website.trim().length > 0) {
      return { kind: 'honeypot' };
    }
  }

  if (
    typeof record.name !== 'string' ||
    typeof record.email !== 'string' ||
    typeof record.message !== 'string'
  ) {
    return { kind: 'error', message: 'Name, email, and message are required strings.' };
  }

  if (record.company !== undefined && typeof record.company !== 'string') {
    return { kind: 'error', message: 'Company must be a string.' };
  }

  const name = stripLineBreaks(record.name, ' ');
  const email = stripLineBreaks(record.email, '');
  const company = stripLineBreaks(record.company ?? '', ' ');
  const message = record.message.replace(/\r\n?/g, '\n').trim();

  if (name.length < 1 || name.length > 100) {
    return { kind: 'error', message: 'Name must be between 1 and 100 characters.' };
  }

  if (!isValidEmail(email)) {
    return { kind: 'error', message: 'Please enter a valid email address.' };
  }

  if (company.length > 150) {
    return { kind: 'error', message: 'Company must be 150 characters or fewer.' };
  }

  if (message.length < 1 || message.length > 5000) {
    return { kind: 'error', message: 'Message must be between 1 and 5000 characters.' };
  }

  return {
    kind: 'ok',
    data: { name, email, company, message },
  };
}

function buildEmailText(data: ContactSubmission): string {
  const lines = [
    'New Portfolio Inquiry',
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
  ];
  if (data.company) {
    lines.push(`Company: ${data.company}`);
  }
  lines.push('', 'Message:', data.message);
  return lines.join('\n');
}

function buildEmailHtml(data: ContactSubmission): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeCompany = escapeHtml(data.company);
  const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br>');
  const dateLabel = escapeHtml(
    new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  );

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#0b1120;font-family:'Inter','Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:16px;overflow:hidden;border:1px solid rgba(79,140,255,0.12);">
          <tr>
            <td style="padding:36px 40px 0;">
              <div style="width:40px;height:4px;background:linear-gradient(90deg,#4F8CFF,#8B5CF6);border-radius:2px;margin-bottom:20px;"></div>
              <h1 style="margin:0 0 4px;color:#f1f5f9;font-size:22px;font-weight:700;letter-spacing:-0.4px;">New Contact</h1>
              <p style="margin:0 0 24px;color:#64748b;font-size:14px;">${dateLabel}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="height:1px;background:rgba(79,140,255,0.08);"></td></tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-bottom:20px;">
                    <div style="display:inline-block;padding:4px 12px;border-radius:6px;background:rgba(79,140,255,0.08);color:#4F8CFF;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Name</div>
                    <div style="font-size:16px;color:#f1f5f9;font-weight:600;">${safeName}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-bottom:20px;">
                    <div style="display:inline-block;padding:4px 12px;border-radius:6px;background:rgba(79,140,255,0.08);color:#4F8CFF;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Email</div>
                    <a href="mailto:${safeEmail}" style="display:block;font-size:16px;color:#60a5fa;text-decoration:none;font-weight:500;">${safeEmail}</a>
                  </td>
                </tr>
                ${safeCompany ? `
                <tr>
                  <td style="padding-bottom:20px;">
                    <div style="display:inline-block;padding:4px 12px;border-radius:6px;background:rgba(79,140,255,0.08);color:#4F8CFF;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">Company</div>
                    <div style="font-size:16px;color:#f1f5f9;font-weight:500;">${safeCompany}</div>
                  </td>
                </tr>` : ''}
                <tr>
                  <td>
                    <div style="display:inline-block;padding:4px 12px;border-radius:6px;background:rgba(79,140,255,0.08);color:#4F8CFF;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Message</div>
                    <div style="font-size:14px;color:#cbd5e1;line-height:1.8;background:rgba(15,23,42,0.6);padding:16px 20px;border-radius:10px;border-left:3px solid #4F8CFF;">${safeMessage}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 40px;border-top:1px solid rgba(79,140,255,0.08);">
              <p style="margin:0;font-size:12px;color:#475569;">Sent from <span style="color:#4F8CFF;">Balamurugan C</span> Portfolio</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function processContactSubmission(payload: unknown): Promise<ContactResponse> {
  const validation = validateContactPayload(payload);
  if (validation.kind === 'error') {
    return {
      status: 400,
      body: { success: false, message: validation.message },
    };
  }

  if (validation.kind === 'honeypot') {
    return {
      status: 200,
      body: { success: true, message: 'Message sent successfully.' },
    };
  }

  const smtpConfig = getSmtpConfig();
  if (!smtpConfig) {
    console.error('[contact] Email send failed (code: SMTP_NOT_CONFIGURED).');
    return {
      status: 503,
      body: {
        success: false,
        message: `Email delivery is currently unavailable. Please email ${RECIPIENT_EMAIL} directly.`,
      },
    };
  }

  const { data } = validation;
  const transporter = createTransporter(smtpConfig);

  try {
    await transporter.sendMail({
      from: { name: 'Portfolio contact form', address: smtpConfig.user },
      to: RECIPIENT_EMAIL,
      replyTo: { name: data.name, address: data.email },
      subject: `New Portfolio Inquiry from ${data.name}`,
      text: buildEmailText(data),
      html: buildEmailHtml(data),
    });
    console.log('[contact] Email send succeeded.');
    return {
      status: 200,
      body: { success: true, message: 'Message sent successfully.' },
    };
  } catch (err: unknown) {
    const errorCode =
      err && typeof err === 'object' && 'code' in err && err.code
        ? String((err as { code: unknown }).code)
        : 'UNKNOWN';
    console.error(`[contact] Email send failed (code: ${errorCode}).`);
    return {
      status: 502,
      body: {
        success: false,
        message: `Could not send your message right now. Please email ${RECIPIENT_EMAIL} directly.`,
      },
    };
  }
}
