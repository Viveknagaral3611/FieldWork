import path from 'node:path';
import { existsSync } from 'node:fs';
import { createHash, timingSafeEqual } from 'node:crypto';

function digest(value) {
  return createHash('sha256').update(value).digest();
}

export function hostingConfig(env = process.env) {
  const hosted = env.FIELDWORK_HOSTED === 'true' || env.RENDER === 'true';
  if (!hosted) return { hosted, host: '127.0.0.1' };

  const origin = new URL(env.FIELDWORK_PUBLIC_ORIGIN || env.RENDER_EXTERNAL_URL || '');
  if (origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash) {
    throw new Error('Hosted FieldWork requires a public HTTPS origin.');
  }
  const database = env.FIELDWORK_DB || '';
  if (!path.isAbsolute(database) || !existsSync(path.dirname(database))) {
    throw new Error('Mount persistent storage and set FIELDWORK_DB to an absolute file path on it.');
  }
  if (env.RENDER === 'true' && !path.resolve(database).startsWith('/var/data/')) {
    throw new Error('The Render deployment requires FIELDWORK_DB on its /var/data disk.');
  }
  const invite = env.FIELDWORK_INVITE_CODE || '';
  if (invite.length < 16) throw new Error('Set FIELDWORK_INVITE_CODE to at least 16 characters.');
  const expected = digest(invite);
  return {
    hosted, host: '0.0.0.0', origin,
    acceptsInvite(code) {
      return typeof code === 'string' && code.length <= 256 && timingSafeEqual(digest(code), expected);
    }
  };
}
