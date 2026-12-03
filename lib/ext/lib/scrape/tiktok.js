// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
/**
 * Helper URL TikTok: lein link se Text aur resolve link chota.
 * Supporting: tiktok.com (www/vm/vt/m/vn), /t/xxx, /@user/video|photo/id, aur tt.site/t/xxx
 */
const fetch = __hmDef(require("node-fetch"));

const URL_REGEX =
  /https?:\/\/(?:[\w-]+\.)*(?:tiktok\.com|tiktokv\.com|tt\.site)\/[^\s<>"'`]+/i

const CANONICAL_REGEX =
  /https?:\/\/(?:www\.|m\.)?tiktok\.com\/@[\w.-]+\/(?:video|photo)\/\d+/i

const UA =
  'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'

/** Lein URL TikTok pehla se Text (clean karein Sign read karein mein end). */
function extractTikTokUrl(text = '') {
  const found = String(text).match(URL_REGEX)?.[0]
  return found ? found.replace(/[.,;:!?)\]}>]+$/, '') : null
}

/** Follow karein redirect link chota pahunch gaya mila URL asli TikTok. Return null agar Failed. */
async function resolveTikTokUrl(url, timeout = 15000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }
    })

    // 1) nateeja redirect HTTP ho chuka berupa link video/Photo
    const direct = res.url?.match(CANONICAL_REGEX)?.[0]
    if (direct) return direct

    // 2) redirect ke zariye HTML (meta refresh / JS) -> talash karein link video mein body
    const html = await res.text()
    const fromBody = html.replace(/\\u002F/g, '/').replace(/\\\//g, '/').match(CANONICAL_REGEX)?.[0]
    if (fromBody) return fromBody

    // 3) aakhri: istemal karein URL end agar ho chuka domain tiktok
    if (/tiktok\.com/i.test(res.url || '') && res.url !== url) return res.url
    return null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
Object.defineProperty(__hmExports, "extractTikTokUrl", { enumerable: true, get: () => extractTikTokUrl });
Object.defineProperty(__hmExports, "resolveTikTokUrl", { enumerable: true, get: () => resolveTikTokUrl });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
