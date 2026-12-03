// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
const __hmExports = {};
/*
 * Abdul MD — ALQANIME AUTO NOTIF
 * Source: https://alqanime.net/
 * Check: 15 minutes
 */

const cheerio = __hmNs(require("cheerio"));

const SITE = 'https://alqanime.net'

const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Referer': SITE + '/'
}

async function getHTML(url) {
  const res = await fetch(url, {
    headers,
    timeout: 30000
  })

  if (!res.ok)
    throw new Error(`HTTP ${res.status}`)

  return await res.text()
}

// ============================================================
// LEIN RILISAN LATEST
// ============================================================

async function getLatest() {
  const html = await getHTML(SITE + '/')
  const $ = cheerio.load(html)

  const results = []
  const seen = new Set()

  /*
 * Search karein heading "Rilisan Latest"
 */
  let section = null

  $('h1, h2, h3, h4, h5, h6').each((i, el) => {
    const text = $(el).text().trim().toLowerCase()

    if (
      text.includes('rilisan terbaru') &&
      !section
    ) {
      section = $(el)
    }
  })

  /*
 * Lein parent/container se heading.
 */
  let container = section

  if (section && section.length) {
    for (let i = 0; i < 4; i++) {
      if (
        container.parent().length &&
        container.parent().find('a').length >= 3
      ) {
        container = container.parent()
        break
      }

      container = container.parent()
    }
  }

  /*
 * Agar section nahi mila,
 * fallback ke homepage poora link alqanime.
 */
  const links = container && container.length
    ? container.find('a[href]')
    : $('a[href]')

  links.each((i, el) => {
    const a = $(el)

    const href = a.attr('href')
    if (!href)
      return

    let url

    try {
      url = new URL(href, SITE).href
    } catch {
      return
    }

    /*
 * Sirf Page anime.
 */
    if (!url.startsWith(SITE))
      return

    if (
      url === SITE ||
      url === SITE + '/' ||
      url.includes('/category/') ||
      url.includes('/genre/') ||
      url.includes('/season/') ||
      url.includes('/studio/') ||
      url.includes('/page/') ||
      url.includes('/tag/') ||
      url.includes('/jadwal-rilis') ||
      url.includes('/advanced-search')
    ) {
      return
    }

    const title = a.text()
      .replace(/\s+/g, ' ')
      .trim()

    if (!title)
      return

    /*
 * Mat meherbani kar ke Link dein jo sirf menu.
 */
    if (
      title.length < 3 ||
      title.toLowerCase() === 'lihat semua'
    ) {
      return
    }

    if (seen.has(url))
      return

    seen.add(url)

    const parent = a.closest('article, li, .bs, .bsx, .item')

    const poster =
      parent.find('img').first().attr('src') ||
      parent.find('img').first().attr('data-src') ||
      ''

    results.push({
      title,
      url,
      poster
    })
  })

  /*
 * Alqanime is waqt show kar raha hai rilisan Latest
 * se jo sab se latest ke purana.
 */
  return results.slice(0, 30)
}

// ============================================================
// Bhejein NOTIF
// ============================================================

const __hmDefault = {
  getLatest
};

Object.defineProperty(__hmExports, "getLatest", { enumerable: true, get: () => getLatest });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
