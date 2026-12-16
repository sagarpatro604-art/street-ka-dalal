// Admin doors refuse a sign-in pass whose address Google has NOT verified (16-Dec-2026, Sagar: "protect the data").
// Signs passes with our own test key and stands in for Google's key list, then calls every admin door.
// Run: node tests/test_admin.mjs   (prints 'N passed, 0 failed')
import { DatabaseSync } from 'node:sqlite';

const { ADMIN_EMAILS } = await import(new URL('../lib/hz_common.js', import.meta.url).href);
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'test-kid', alg: 'RS256', use: 'sig' };
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, o) => String(url).includes('securetoken@system') ? new Response(JSON.stringify({ keys: [jwk] })) : realFetch(url, o);

const b64u = (x) => Buffer.from(typeof x === 'string' ? x : new Uint8Array(x)).toString('base64url');
const pass = async (verified, email = ADMIN_EMAILS[0]) => {
  const now = Math.floor(Date.now() / 1000);
  const h = b64u(JSON.stringify({ alg: 'RS256', kid: 'test-kid', typ: 'JWT' }));
  const p = b64u(JSON.stringify({ aud: 'street-ka-dalal', iss: 'https://securetoken.google.com/street-ka-dalal', sub: 'u1', email, email_verified: verified, iat: now, exp: now + 3600 }));
  return `${h}.${p}.${b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(`${h}.${p}`)))}`;
};

const db = new DatabaseSync(':memory:');
const stmt = (sql) => ({ sql, args: [], bind(...a) { return { ...this, args: a }; },
  async first() { return db.prepare(this.sql).get(...this.args) ?? null; },
  async all() { return { results: db.prepare(this.sql).all(...this.args) }; },
  async run() { db.prepare(this.sql).run(...this.args); return { meta: {} }; } });
const env = { DALAL_DB: { prepare: (s) => stmt(s), async batch(l) { for (const s of l) db.prepare(s.sql).run(...s.args); return []; } } };

const doors = [
  ['track', '../functions/api/track.js', 'onRequest', '/api/track?admin=1'],
  ['premium', '../functions/api/premium.js', 'onRequestGet', '/api/premium?admin=1'],
  ['quiz', '../functions/api/quiz.js', 'onRequestGet', '/api/quiz'],
  ['register', '../functions/api/register.js', 'onRequestGet', '/api/register?event=x'],
];
let ok = 0, bad = 0; const check = (c, m) => { if (c) ok++; else { bad++; console.log('FAIL', m); } };
for (const [name, file, fn, path] of doors) {
  const mod = await import(new URL(file, import.meta.url).href);
  const call = async (token) => (await mod[fn]({ env, request: new Request(`https://x${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} }) })).status;
  check(![401, 403].includes(await call(await pass(true))), `${name}: verified admin let in`);
  check([401, 403].includes(await call(await pass(false))), `${name}: unverified admin address refused`);
  check([401, 403].includes(await call(await pass(true, 'someone@example.com'))), `${name}: other member refused`);
  check([401, 403].includes(await call(null)), `${name}: no sign-in refused`);
}
console.log(`${ok} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
