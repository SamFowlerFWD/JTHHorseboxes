/**
 * Spam checks for the enquiry forms (contact page and configurator).
 *
 * The configurator emails the customer a copy of their quote, so a script
 * could use it to send JTH-branded email to any address. Three checks:
 *
 * - A hidden "website" field. People never see it; form-filling bots fill
 *   it in. A filled-in trap is treated as sent but nothing goes out.
 * - A limit per visitor: SUBMIT_LIMIT enquiries an hour from one IP.
 * - A limit per address: COPY_LIMIT quote copies a day to one email.
 *
 * Counts live in Cloudflare KV (the STOCK_KV binding, under `spam:`), with
 * an in-memory fallback for local dev, as in lib/feedback/kv.ts. IPs and
 * email addresses are stored only as hashes, and expire with the window.
 * KV is not atomic, so a burst can slip a little past a limit; that is fine
 * for this.
 */
import { getOptionalRequestContext } from '@cloudflare/next-on-pages'

export const HONEYPOT_FIELD = 'website'

const SUBMIT_LIMIT = 5
const SUBMIT_WINDOW_SECONDS = 60 * 60
const COPY_LIMIT = 2
const COPY_WINDOW_SECONDS = 24 * 60 * 60

const memoryStore = new Map<string, { value: string; expires: number }>()

function getKV(): KVNamespace | null {
  try {
    const ctx = getOptionalRequestContext()
    if (ctx?.env?.STOCK_KV) return ctx.env.STOCK_KV
  } catch {
    // Not available (local dev or build time)
  }
  return null
}

async function readCount(key: string): Promise<number> {
  const kv = getKV()
  const raw = kv
    ? await kv.get(key)
    : (() => {
        const hit = memoryStore.get(key)
        return hit && hit.expires > Date.now() ? hit.value : null
      })()
  const n = Number(raw)
  return Number.isFinite(n) ? n : 0
}

async function writeCount(key: string, count: number, ttlSeconds: number): Promise<void> {
  const kv = getKV()
  if (kv) {
    await kv.put(key, String(count), { expirationTtl: ttlSeconds })
  } else {
    memoryStore.set(key, { value: String(count), expires: Date.now() + ttlSeconds * 1000 })
  }
}

async function hash(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(`jth-spam:${value}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest).slice(0, 16))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Counts one use against a fixed window. True if this use is within the
 *  limit. The window is the current hour or day, so keys expire on their own. */
async function takeOne(kind: string, who: string, limit: number, windowSeconds: number): Promise<boolean> {
  const bucket = Math.floor(Date.now() / 1000 / windowSeconds)
  const key = `spam:${kind}:${await hash(who)}:${bucket}`
  const used = await readCount(key)
  if (used >= limit) return false
  // KV needs a TTL of at least 60 seconds
  await writeCount(key, used + 1, Math.max(60, windowSeconds + 60))
  return true
}

/** True if the hidden trap field was filled in. */
export function isTrapFilled(body: unknown): boolean {
  if (!body || typeof body !== 'object') return false
  const v = (body as Record<string, unknown>)[HONEYPOT_FIELD]
  return typeof v === 'string' && v.trim() !== ''
}

/** The visitor's IP as Cloudflare reports it, or null off Cloudflare. */
export function visitorIp(headers: Headers): string | null {
  return headers.get('cf-connecting-ip') ?? headers.get('x-real-ip') ?? null
}

/** Counts an enquiry from this IP. False once it is over the hourly limit. */
export async function allowSubmission(ip: string | null): Promise<boolean> {
  if (!ip) return true
  return takeOne('ip', ip, SUBMIT_LIMIT, SUBMIT_WINDOW_SECONDS)
}

/** Counts a quote copy to this address. False once it is over the daily
 *  limit, in which case sales still get the enquiry but no copy goes out. */
export async function allowCustomerCopy(email: string): Promise<boolean> {
  return takeOne('copy', email.trim().toLowerCase(), COPY_LIMIT, COPY_WINDOW_SECONDS)
}
