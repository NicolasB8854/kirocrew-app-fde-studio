/**
 * Verify the gateway's reverse-proxy signature.
 *
 * The gateway signs each proxied request with
 *   X-KiroCrew-Proxy: <timestamp>:<hex hmac-sha256>
 * over `timestamp:METHOD:/api/path[?query]:sha256hex(body)`, keyed with the
 * per-app secret it passes in KIROCREW_PROXY_SECRET. Requests older or newer
 * than 60 seconds are refused. See the App Kit API reference,
 * "Reverse Proxy Authentication".
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const MAX_SKEW_SECONDS = 60;

export function proxySecret() {
  const s = process.env.KIROCREW_PROXY_SECRET;
  return s && s.length > 0 ? s : null;
}

export function sign(secret, timestamp, method, target, body) {
  const bodyHash = createHash("sha256").update(body ?? Buffer.alloc(0)).digest("hex");
  const message = `${timestamp}:${method.toUpperCase()}:${target}:${bodyHash}`;
  return createHmac("sha256", secret).update(message).digest("hex");
}

/**
 * @param {string} header  value of X-KiroCrew-Proxy
 * @param {string} method  HTTP method
 * @param {string} target  raw request target as received (path + query)
 * @param {Buffer} body    raw request body
 * @param {string} secret  app secret
 * @param {number} [now]   seconds since epoch, for tests
 */
export function verify(header, method, target, body, secret, now = Math.floor(Date.now() / 1000)) {
  if (!secret || typeof header !== "string") return false;
  const idx = header.indexOf(":");
  if (idx <= 0) return false;
  const ts = header.slice(0, idx);
  const mac = header.slice(idx + 1);
  if (!/^\d+$/.test(ts) || !/^[0-9a-f]{64}$/i.test(mac)) return false;
  if (Math.abs(now - Number(ts)) > MAX_SKEW_SECONDS) return false;
  const expected = Buffer.from(sign(secret, ts, method, target, body), "hex");
  const given = Buffer.from(mac.toLowerCase(), "hex");
  return expected.length === given.length && timingSafeEqual(expected, given);
}
