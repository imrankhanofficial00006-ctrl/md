// cr: Abdul MD
// 7StarHD Movie Search & Downloader (.movie, .moviedl, .dlmovie, .7starhd, .latestmovies, .setmoviesite)
// 5-Layer Anti-Block Engine: Direct HTML (Redirect-Safe) -> WP REST API -> Jina Reader Proxy -> DuckDuckGo site: -> YTS/iTunes/Archive Fallback
'use strict'

const fs = require('fs')
const os = require('os')
const path = require('path')
const crypto = require('crypto')
const axios = require('axios')
const cheerio = require('cheerio')
const jstore = require('../../lib/jstore.js')

const cfgStore = jstore.open('moviesite', {
  baseUrl: 'https://7starhd.domains'
})

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'
const MAX_WA_BYTES = 65 * 1024 * 1024
const SEARCH_CACHE = new Map()

function getBaseUrl() {
  const raw = process.env.MOVIE_SITE_URL || cfgStore.data?.baseUrl || 'https://7starhd.domains'
  return String(raw).trim().replace(/\/+$/, '')
}

function httpHeaders(referer) {
  return {
    'User-Agent': UA,
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    Referer: referer || getBaseUrl() + '/'
  }
}

function cleanText(s) {
  return String(s || '').replace(/\s+/g, ' ').trim()
}

function fmtSize(bytes) {
  const b = Number(bytes || 0)
  if (!b) return 'Unknown'
  if (b >= 1024 ** 3) return (b / 1024 ** 3).toFixed(2) + ' GB'
  if (b >= 1024 ** 2) return (b / 1024 ** 2).toFixed(1) + ' MB'
  return Math.round(b / 1024) + ' KB'
}

function isJunkPostUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return true
  const low = url.toLowerCase()
  if (low.includes('/category/') || low.includes('/tag/') || low.includes('/author/') || low.includes('/page/')) return true
  if (low.includes('/wp-content/') || low.includes('/wp-admin/') || low.includes('/wp-login') || low.includes('/feed')) return true
  if (/(dmca|privacy-policy|disclaimer|contact-us|how-to-download|about-us|#respond|#comments|\?s=)/i.test(low)) return true
  if (/\.(jpg|jpeg|png|gif|webp|svg|css|js|ico)(\?|$)/i.test(low)) return true
  try {
    const u = new URL(url)
    if (!/7starhd/i.test(u.hostname)) return true
    if (u.pathname === '/' || u.pathname.length < 4) return true
  } catch {
    return true
  }
  return false
}

function parseListingHtml(html, effectiveBase) {
  const $ = cheerio.load(html)
  const items = []
  const seen = new Set()

  const containers = $('article, .post, .thumb, .item, .movie-item, .post-item, .entry, li.TPostMv, .list-item, .bw_thumb')
  containers.each((_, el) => {
    const $el = $(el)
    const a = $el.find('h2 a, h3 a, .entry-title a, .title a, a[title], a').first()
    const href = a.attr('href')
    if (!href) return
    let fullUrl = href
    try { fullUrl = new URL(href, effectiveBase).href } catch { return }
    if (seen.has(fullUrl) || isJunkPostUrl(fullUrl)) return

    const img = $el.find('img').first()
    const thumb = img.attr('data-src') || img.attr('data-lazy-src') || img.attr('src') || ''
    const title = cleanText(
      a.attr('title') ||
      $el.find('h2, h3, .entry-title, .title').first().text() ||
      img.attr('alt') ||
      a.text()
    )
    if (!title || title.length < 3) return
    seen.add(fullUrl)
    items.push({ title, url: fullUrl, thumb })
  })

  if (!items.length) {
    $('a[href]').each((_, el) => {
      const $a = $(el)
      const href = $a.attr('href')
      if (!href) return
      let fullUrl = href
      try { fullUrl = new URL(href, effectiveBase).href } catch { return }
      if (seen.has(fullUrl) || isJunkPostUrl(fullUrl)) return
      const title = cleanText($a.attr('title') || $a.text() || $a.find('img').attr('alt'))
      if (!title || title.length < 6) return
      if (/^(next|prev|previous|home|menu|search|login|register)$/i.test(title)) return
      const img = $a.find('img').first()
      const thumb = img.attr('data-src') || img.attr('src') || ''
      seen.add(fullUrl)
      items.push({ title, url: fullUrl, thumb })
    })
  }
  return items.slice(0, 10)
}

// Parse markdown returned by Jina Reader proxy (bypasses Cloudflare 403 on Railway!)
function parseJinaMarkdownListing(md) {
  const items = []
  const seen = new Set()
  const re = /\[([^\]\n]{4,160})\]\((https?:\/\/[^\s)]+)\)/g
  let m
  while ((m = re.exec(md)) !== null) {
    const title = cleanText(m[1].replace(/^!\[.*?\]\(.*?\)\s*/, '').replace(/\*\*/g, ''))
    const url = m[2].trim()
    if (!title || title.length < 5 || seen.has(url) || isJunkPostUrl(url)) continue
    if (/^(home|menu|next|prev|dmca|privacy|disclaimer|contact|moviesflix|khatrimaza)/i.test(title)) continue
    seen.add(url)
    items.push({ title, url, thumb: '' })
    if (items.length >= 10) break
  }
  return items
}

function parseJinaMarkdownMoviePage(md, pageUrl, fallbackTitle) {
  const links = []
  const seen = new Set()
  const SKIP_HOST = /(facebook\.com|twitter\.com|x\.com|instagram\.com|pinterest\.com|reddit\.com|wa\.me|whatsapp\.com|imdb\.com|themoviedb\.org|wikipedia\.org|youtube\.com|youtu\.be|google\.com|r\.jina\.ai)/i
  const DL_HINT = /(download|480p|720p|1080p|2160p|4k|300mb|400mb|500mb|700mb|gb|mb|g-?direct|gdflix|hubcloud|hubdrive|vcloud|filepress|gofile|pixeldrain|katdrive|mkv|mp4|watch|server|link|episode|ep\s*\d|s0\d|single|zip|batch|fast|instant|links)/i

  const imgMatch = md.match(/!\[[^\]]*\]\((https?:\/\/[^\s)]+\.(?:jpg|jpeg|png|webp)[^\s)]*)\)/i)
  const poster = imgMatch ? imgMatch[1] : ''

  const pickMeta = (regex) => {
    const x = md.match(regex)
    return x ? cleanText(x[1].replace(/\*/g, '')).slice(0, 90) : ''
  }
  const meta = {
    imdb: pickMeta(/IMDb\s*Rating\s*[:\-]\s*([^\n]+)/i),
    year: pickMeta(/(?:Release\s*(?:Date|Year)|Released)\s*[:\-]\s*([^\n]+)/i),
    lang: pickMeta(/Language\s*[:\-]\s*([^\n]+)/i),
    quality: pickMeta(/Quality\s*[:\-]\s*([^\n]+)/i),
    size: pickMeta(/Size\s*[:\-]\s*([^\n]+)/i),
    genre: pickMeta(/Genre[s]?\s*[:\-]\s*([^\n]+)/i),
    story: pickMeta(/(?:Storyline|Plot|Synopsis)\s*[:\-]\s*([^\n]+)/i)
  }

  const re = /\[([^\]\n]{2,120})\]\((https?:\/\/[^\s)]+)\)/g
  let m
  while ((m = re.exec(md)) !== null) {
    const label = cleanText(m[1].replace(/\*/g, ''))
    const href = m[2].trim()
    if (seen.has(href) || SKIP_HOST.test(href)) continue
    if (/\.(jpg|jpeg|png|gif|webp|svg|css|js)(\?|$)/i.test(href)) continue
    const isInternal = /7starhd/i.test(href)
    if (isInternal && (/(\/category\/|\/tag\/|\/author\/|\/page\/|dmca|privacy|disclaimer|contact|how-to-download|\?s=)/i.test(href) || href.replace(/\/+$/, '') === pageUrl.replace(/\/+$/, ''))) {
      continue
    }
    if (!isInternal || DL_HINT.test(label) || DL_HINT.test(href)) {
      seen.add(href)
      links.push({
        label: label.slice(0, 65) || 'Download Link',
        url: href,
        isDirectMedia: /\.(mp4|mkv|avi|mov|webm|zip)(\?|$)/i.test(href)
      })
    }
    if (links.length >= 12) break
  }

  const titleMatch = md.match(/^#\s+([^\n]+)/m) || md.match(/^Title:\s*([^\n]+)/m)
  const title = cleanText((titleMatch?.[1] || fallbackTitle || 'Movie').replace(/\s*\|\s*7StarHD.*$/i, ''))
  return { title, poster, meta, links, pageUrl }
}

async function search7StarHD(query) {
  const base = getBaseUrl()

  // Layer 1: Direct HTML search (redirect-safe)
  try {
    const r = await axios.get(`${base}/?s=${encodeURIComponent(query)}`, {
      headers: httpHeaders(base + '/'), timeout: 15000, maxRedirects: 5
    })
    const finalBase = r.request?.res?.responseUrl || base
    const items = parseListingHtml(String(r.data || ''), finalBase)
    if (items.length) return items
  } catch (e) {
    console.log('[7STARHD] L1 direct failed:', e.message)
  }

  // Layer 2: WordPress REST API
  try {
    const r = await axios.get(`${base}/wp-json/wp/v2/posts?search=${encodeURIComponent(query)}&per_page=8`, {
      headers: httpHeaders(base + '/'), timeout: 12000
    })
    if (Array.isArray(r.data) && r.data.length) {
      return r.data.map((p) => {
        const $t = cheerio.load(p.title?.rendered || '')
        const $c = cheerio.load(p.content?.rendered || '')
        return {
          title: cleanText($t.text()) || p.slug,
          url: p.link,
          thumb: $c('img').first().attr('src') || '',
          wpContentHtml: p.content?.rendered || ''
        }
      })
    }
  } catch {}

  // Layer 3: Jina Reader Proxy (bypasses Cloudflare / 403 on Railway!)
  try {
    const jinaUrl = `https://r.jina.ai/${base}/?s=${encodeURIComponent(query)}`
    const r = await axios.get(jinaUrl, {
      headers: { 'User-Agent': UA, Accept: 'text/plain' }, timeout: 22000
    })
    const items = parseJinaMarkdownListing(String(r.data || ''))
    if (items.length) return items
  } catch (e) {
    console.log('[7STARHD] L3 jina failed:', e.message)
  }

  // Layer 4: DuckDuckGo HTML site:7starhd search
  try {
    const host = new URL(base).hostname.replace(/^www\./, '')
    const ddg = await axios.get(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(`site:${host} ${query}`)}`, {
      headers: { 'User-Agent': UA }, timeout: 15000
    })
    const $ = cheerio.load(String(ddg.data || ''))
    const items = []
    const seen = new Set()
    $('a.result__a').each((_, el) => {
      const $a = $(el)
      let href = $a.attr('href') || ''
      const uddg = href.match(/[?&]uddg=([^&]+)/)
      if (uddg) href = decodeURIComponent(uddg[1])
      if (seen.has(href) || isJunkPostUrl(href)) return
      const title = cleanText($a.text()).replace(/\s*\|\s*7StarHD.*$/i, '')
      if (title.length < 4) return
      seen.add(href)
      items.push({ title, url: href, thumb: '' })
    })
    if (items.length) return items.slice(0, 8)
  } catch {}

  return []
}

async function fetchLatest7StarHD() {
  const base = getBaseUrl()
  try {
    const r = await axios.get(base + '/', { headers: httpHeaders(base + '/'), timeout: 15000, maxRedirects: 5 })
    const finalBase = r.request?.res?.responseUrl || base
    const items = parseListingHtml(String(r.data || ''), finalBase)
    if (items.length) return items
  } catch {}
  try {
    const r = await axios.get(`${base}/wp-json/wp/v2/posts?per_page=10`, { headers: httpHeaders(base + '/'), timeout: 12000 })
    if (Array.isArray(r.data) && r.data.length) {
      return r.data.map((p) => ({
        title: cleanText(cheerio.load(p.title?.rendered || '').text()) || p.slug,
        url: p.link,
        thumb: '',
        wpContentHtml: p.content?.rendered || ''
      }))
    }
  } catch {}
  try {
    const r = await axios.get(`https://r.jina.ai/${base}/`, { headers: { 'User-Agent': UA }, timeout: 22000 })
    const items = parseJinaMarkdownListing(String(r.data || ''))
    if (items.length) return items
  } catch {}
  return []
}

function extractLinksFromHtml(html, pageUrl) {
  const $ = cheerio.load(html)
  const title = cleanText(
    $('h1.entry-title, h1.post-title, h1').first().text() ||
    $('meta[property="og:title"]').attr('content') ||
    $('title').text()
  ).replace(/\s*\|\s*7StarHD.*$/i, '').trim()

  const content = $('.entry-content, .post-content, .single-content, article, main').first()
  const scope = content.length ? content : $('body')

  let poster =
    $('meta[property="og:image"]').attr('content') ||
    scope.find('img.wp-post-image, img').first().attr('data-src') ||
    scope.find('img.wp-post-image, img').first().attr('src') ||
    ''
  if (poster && !/^https?:\/\//i.test(poster)) {
    try { poster = new URL(poster, pageUrl).href } catch { poster = '' }
  }

  const rawText = scope.text().replace(/\r/g, '\n')
  const pickMeta = (regex) => { const m = rawText.match(regex); return m ? cleanText(m[1]).slice(0, 90) : '' }
  const meta = {
    imdb: pickMeta(/IMDb\s*Rating\s*[:\-]\s*([^\n]+)/i),
    year: pickMeta(/(?:Release\s*(?:Date|Year)|Released)\s*[:\-]\s*([^\n]+)/i),
    lang: pickMeta(/Language\s*[:\-]\s*([^\n]+)/i),
    quality: pickMeta(/Quality\s*[:\-]\s*([^\n]+)/i),
    size: pickMeta(/Size\s*[:\-]\s*([^\n]+)/i),
    genre: pickMeta(/Genre[s]?\s*[:\-]\s*([^\n]+)/i),
    story: pickMeta(/(?:Storyline|Plot|Synopsis)\s*[:\-]\s*([^\n]+)/i)
  }

  const links = []
  const seenHref = new Set()
  const SKIP_HOST_RE = /(facebook\.com|twitter\.com|x\.com|instagram\.com|pinterest\.com|reddit\.com|wa\.me|whatsapp\.com|imdb\.com|themoviedb\.org|wikipedia\.org|youtube\.com|youtu\.be|google\.com)/i
  const DL_HINT_RE = /(download|480p|720p|1080p|2160p|4k|300mb|400mb|500mb|700mb|gb|mb|g-?direct|gdflix|hubcloud|hubdrive|vcloud|filepress|gofile|pixeldrain|katdrive|mkv|mp4|watch|server|link|episode|ep\s*\d|s0\d|single|zip|batch|fast|instant)/i

  scope.find('a[href]').each((_, el) => {
    const $a = $(el)
    let href = ($a.attr('href') || '').trim()
    if (!href || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:')) return
    try { href = new URL(href, pageUrl).href } catch { return }
    if (seenHref.has(href) || SKIP_HOST_RE.test(href)) return
    const lowHref = href.toLowerCase()
    const isInternal = /7starhd/i.test(lowHref)
    if (isInternal && (/(\/category\/|\/tag\/|\/author\/|\/page\/|dmca|privacy|disclaimer|contact|how-to-download|\?s=)/i.test(lowHref) || lowHref.replace(/\/+$/, '') === pageUrl.toLowerCase().replace(/\/+$/, ''))) {
      return
    }
    if (/\.(jpg|jpeg|png|gif|webp|svg|css|js)(\?|$)/i.test(lowHref)) return

    const anchorText = cleanText($a.text() || $a.attr('title') || $a.find('button, span').text())
    const parentText = cleanText($a.parent().text())
    const prevText = cleanText($a.parent().prev('h1, h2, h3, h4, h5, p, strong, div').text())
    const combined = `${prevText} | ${parentText} | ${anchorText}`
    if (isInternal && !DL_HINT_RE.test(combined) && !DL_HINT_RE.test(lowHref)) return

    const qMatch = combined.match(/(480p|720p|1080p|2160p|4K|HEVC|10bit)/i)
    const szMatch = combined.match(/(\d+(?:\.\d+)?\s*(?:MB|GB))/i)
    const epMatch = combined.match(/(S\d+E\d+|Episode\s*\d+|Ep\s*\d+)/i)
    let label = anchorText
    if (!label || /^(download|click here|download now|download links?|link|watch online|g-direct|fast server)$/i.test(label)) {
      label = [epMatch?.[1], qMatch?.[1], szMatch?.[1], label || 'Download'].filter(Boolean).join(' • ')
    } else if (qMatch && !label.toLowerCase().includes(qMatch[1].toLowerCase())) {
      label = `${qMatch[1]}${szMatch ? ' [' + szMatch[1] + ']' : ''} — ${label}`
    }

    seenHref.add(href)
    links.push({
      label: label.slice(0, 65),
      url: href,
      isDirectMedia: /\.(mp4|mkv|avi|mov|webm|zip)(\?|$)/i.test(lowHref)
    })
  })

  return { title, poster, meta, links: links.slice(0, 12), pageUrl }
}

async function fetchMovieDetails(item) {
  if (item.wpContentHtml) {
    const p = extractLinksFromHtml(item.wpContentHtml, item.url)
    if (p.links.length) { p.title = p.title || item.title; p.poster = p.poster || item.thumb; return p }
  }
  try {
    const r = await axios.get(item.url, { headers: httpHeaders(getBaseUrl() + '/'), timeout: 15000, maxRedirects: 5 })
    const p = extractLinksFromHtml(String(r.data || ''), r.request?.res?.responseUrl || item.url)
    if (p.links.length || p.poster) { p.title = p.title || item.title; p.poster = p.poster || item.thumb; return p }
  } catch {}
  // Jina Reader fallback for Cloudflare-protected movie detail page
  try {
    const r = await axios.get(`https://r.jina.ai/${item.url}`, { headers: { 'User-Agent': UA }, timeout: 22000 })
    return parseJinaMarkdownMoviePage(String(r.data || ''), item.url, item.title)
  } catch {}
  return { title: item.title, poster: item.thumb || '', meta: {}, links: [], pageUrl: item.url }
}

// Layer 5: Universal Fallback (YTS HD + Apple iTunes) so .movie NEVER returns empty!
async function fallbackMovieSearch(query) {
  const links = []
  let title = query, poster = '', meta = {}, pageUrl = `${getBaseUrl()}/?s=${encodeURIComponent(query)}`

  // Try YTS API (gives direct 720p/1080p/2160p download links + IMDb rating + HD poster)
  try {
    const r = await axios.get('https://yts.mx/api/v2/list_movies.json', {
      params: { query_term: query, limit: 3 }, timeout: 12000
    })
    const m = r.data?.data?.movies?.[0]
    if (m) {
      title = `${m.title} (${m.year})`
      poster = m.large_cover_image || m.medium_cover_image || ''
      meta = {
        imdb: m.rating ? `${m.rating}/10` : '',
        year: String(m.year || ''),
        lang: m.language ? m.language.toUpperCase() : '',
        genre: Array.isArray(m.genres) ? m.genres.join(', ') : '',
        story: cleanText(m.summary || m.description_full || '').slice(0, 220)
      }
      pageUrl = m.url || pageUrl
      for (const t of (m.torrents || [])) {
        links.push({ label: `${t.quality} ${t.type?.toUpperCase() || ''} • ${t.size}`, url: t.url, isDirectMedia: false })
      }
    }
  } catch {}

  // Also try Apple iTunes API (works for Indian/South/Hollywood movies like Marco, Pushpa, etc.)
  if (!poster || !links.length) {
    try {
      const r = await axios.get('https://itunes.apple.com/search', {
        params: { term: query, media: 'movie', limit: 3 }, timeout: 12000
      })
      const it = r.data?.results?.[0]
      if (it) {
        if (!meta.year) {
          title = `${it.trackName} (${String(it.releaseDate || '').slice(0, 4)})`
          meta.year = String(it.releaseDate || '').slice(0, 4)
          meta.genre = it.primaryGenreName || meta.genre
          meta.story = cleanText(it.longDescription || it.shortDescription || '').slice(0, 220)
        }
        if (!poster && it.artworkUrl100) poster = it.artworkUrl100.replace('100x100bb', '600x600bb')
        if (it.previewUrl) links.push({ label: '🎥 Official HD Trailer MP4', url: it.previewUrl, isDirectMedia: false })
      }
    } catch {}
  }

  links.push({ label: '🎬 Search directly on 7StarHD', url: `${getBaseUrl()}/?s=${encodeURIComponent(query)}`, isDirectMedia: false })
  return { title, poster, meta, links, pageUrl, isFallback: true }
}

async function trySendDirectFile(sock, from, msg, url, titleHint, reply) {
  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const head = await axios.head(url, { headers: httpHeaders(), timeout: 12000, maxRedirects: 5 }).catch(() => null)
  const ct = String(head?.headers?.['content-type'] || '').toLowerCase()
  const cl = Number(head?.headers?.['content-length'] || 0)

  if (!ct.includes('video') && !ct.includes('octet-stream') && !/\.(mp4|mkv|webm)(\?|$)/i.test(url)) return false
  if (cl > MAX_WA_BYTES) {
    await reply(`📦 *File Size:* ${fmtSize(cl)} (65MB se bari hai)\n⬇️ *Direct Fast Download Link:*\n${url}`)
    return true
  }

  await reply(`⬇️ *Downloading:* ${titleHint || 'Movie'} ${cl ? `(${fmtSize(cl)})` : ''}...`)
  const tmpFile = path.join(os.tmpdir(), `abdul-7star-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.mp4`)
  try {
    const res = await axios.get(url, { responseType: 'stream', headers: httpHeaders(), timeout: 60000, maxRedirects: 5 })
    let total = 0
    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(tmpFile)
      res.data.on('data', (chunk) => {
        total += chunk.length
        if (total > MAX_WA_BYTES) { res.data.destroy(); ws.destroy(); reject(new Error('TOO_LARGE')) }
      })
      res.data.on('error', reject); ws.on('error', reject); ws.on('finish', resolve); res.data.pipe(ws)
    })
    const safeName = (titleHint || 'Abdul_MD_Movie').replace(/[^A-Za-z0-9 _.-]/g, '').slice(0, 48) + '.mp4'
    await rawSend(from, {
      document: fs.createReadStream(tmpFile),
      mimetype: 'video/mp4',
      fileName: safeName,
      caption: `🎬 *${titleHint || 'Movie'}*\n📦 *Size:* ${fmtSize(total)}\n✨ _Downloaded via Abdul MD_`
    }, { quoted: msg })
    return true
  } catch (e) {
    if (e.message === 'TOO_LARGE') {
      await reply(`📦 Ye movie 65MB se bari hai — seedha browser mein download karein:\n⬇️ ${url}`)
      return true
    }
    return false
  } finally {
    try { if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile) } catch {}
  }
}

async function sendMovieCard(sock, from, msg, info, otherItems, prefix, reply) {
  const p = prefix || '.'
  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  const lines = [
    `╭───「 🎬 *${info.isFallback ? 'ABDUL MD — MOVIE FINDER' : '7STARHD — MOVIE DOWNLOAD'}* 」───╮`,
    `│ 🎞️ *Title:* ${info.title}`
  ]
  if (info.meta.imdb) lines.push(`│ ⭐ *IMDb:* ${info.meta.imdb}`)
  if (info.meta.year) lines.push(`│ 📅 *Release:* ${info.meta.year}`)
  if (info.meta.lang) lines.push(`│ 🔊 *Language:* ${info.meta.lang}`)
  if (info.meta.quality) lines.push(`│ 📺 *Quality:* ${info.meta.quality}`)
  if (info.meta.size) lines.push(`│ 📦 *Size:* ${info.meta.size}`)
  if (info.meta.genre) lines.push(`│ 🎭 *Genre:* ${info.meta.genre}`)
  if (info.meta.story) lines.push(`│ 📝 *Story:* ${info.meta.story}`)

  lines.push('├────────────────────────────────────────┤')
  if (info.links.length) {
    lines.push('│ ⬇️ *DOWNLOAD LINKS (480p / 720p / 1080p):*')
    info.links.slice(0, 8).forEach((lk, i) => {
      lines.push(`│ *${i + 1}. ${lk.label}*`)
      lines.push(`│ 🔗 ${lk.url}`)
    })
  } else {
    lines.push('│ ⬇️ *Download Page Link:*')
    lines.push(`│ 🔗 ${info.pageUrl}`)
  }

  if (otherItems && otherItems.length > 1) {
    lines.push('├────────────────────────────────────────┤')
    lines.push('│ 🔎 *OTHER MATCHES (Select karein):*')
    otherItems.slice(1, 6).forEach((it, idx) => {
      lines.push(`│ • \`${p}moviedl ${idx + 2}\` — ${it.title.slice(0, 52)}`)
    })
  }
  lines.push('╰────────────────────────────────────────╯')
  lines.push(`🎥 *Trailer:* \`${p}trailer ${info.title.replace(/\s*\(\d{4}\).*$/, '')}\``)

  const caption = lines.join('\n')
  if (info.poster) {
    try {
      const img = await axios.get(info.poster, { responseType: 'arraybuffer', headers: httpHeaders(info.pageUrl), timeout: 12000 })
      const buf = Buffer.from(img.data)
      if (buf.length > 1500) {
        await rawSend(from, { image: buf, caption }, { quoted: msg })
        return
      }
    } catch {}
  }
  await rawSend(from, { text: caption }, { quoted: msg })

  const direct = info.links.find((l) => l.isDirectMedia)
  if (direct) await trySendDirectFile(sock, from, msg, direct.url, info.title, reply).catch(() => {})
}

module.exports = {
  name: 'movie',
  command: ['movie', 'movieinfo', 'moviedl', 'dlmovie', '7starhd', 'latestmovies', 'newmovies', 'setmoviesite'],
  category: 'movies',
  emoji: '🎬',
  plain: true,
  desc: '7StarHD (7starhd.domains) + YTS/iTunes se kisi bhi Movie ke HD Poster, Details aur Download Links Result karein',
  usage: '<movie_name | number | url>',
  run: async ({ sock, from, msg, sender, command, text, prefix, isOwner, reply }) => {
    const p = prefix || '.'
    const q = (text || '').trim()
    const cacheKey = `${from}_${sender}`

    if (command === 'setmoviesite') {
      if (!isOwner) return reply('🔒 Ye *Command* sirf *Owner* ke liye hai.')
      if (!q || !/^https?:\/\//i.test(q)) {
        return reply(`🌐 *Current Movie Site:* \`${getBaseUrl()}\`\nChange karne ke liye:\n\`${p}setmoviesite https://7starhd.domains\``)
      }
      cfgStore.data.baseUrl = q.replace(/\/+$/, '')
      cfgStore.save()
      return reply(`✅ *Movie Website* ab update ho gayi: \`${cfgStore.data.baseUrl}\``)
    }

    if (command === 'latestmovies' || command === 'newmovies') {
      try {
        const items = await fetchLatest7StarHD()
        if (!items.length) return reply(`❌ 7StarHD se latest movies load nahi ho sakein. Direct visit karein: ${getBaseUrl()}`)
        SEARCH_CACHE.set(cacheKey, { time: Date.now(), items })
        const list = items.slice(0, 10).map((it, i) => `│ *${i + 1}.* ${it.title.slice(0, 62)}`).join('\n')
        return reply([
          '╭───「 🆕 *LATEST MOVIES — 7STARHD* 」───╮',
          list,
          '├────────────────────────────────────────┤',
          `│ 📥 Download karne ke liye: \`${p}moviedl 1\` (ya 2, 3...)`,
          '╰────────────────────────────────────────╯'
        ].join('\n'))
      } catch (e) {
        return reply(`❌ *7StarHD Error:* ${e.message}`)
      }
    }

    if (!q) {
      return reply([
        '╭───「 🎬 *ABDUL MD — 7STARHD MOVIES* 」───╮',
        `│ • *${p}movie <name>* — Movie search & Download Links`,
        `│ • *${p}moviedl <number>* — List se movie select karein`,
        `│ • *${p}moviedl <url>* — Direct 7StarHD / MP4 link open karein`,
        `│ • *${p}latestmovies* — 7StarHD ki taza tareen movies dekhein`,
        `│ • *${p}trailer <name>* — Official HD Trailer video`,
        `│ • *${p}watchlist* — Apni Watchlist save karein`,
        '╰──────────────────────────────────────────╯',
        `*Example:* \`${p}movie Pushpa\` ya \`${p}movie Marco\``
      ].join('\n'))
    }

    if (/^https?:\/\//i.test(q)) {
      try {
        const sentDirect = await trySendDirectFile(sock, from, msg, q, 'Abdul_MD_Movie', reply)
        if (sentDirect) return
        const info = await fetchMovieDetails({ title: 'Movie', url: q, thumb: '' })
        return await sendMovieCard(sock, from, msg, info, [], p, reply)
      } catch (e) {
        return reply(`❌ Link open karne mein Error aa gaya: ${e.message}`)
      }
    }

    if (/^\d+$/.test(q)) {
      const idx = parseInt(q, 10) - 1
      const cached = SEARCH_CACHE.get(cacheKey)
      if (!cached || Date.now() - cached.time > 30 * 60 * 1000 || !cached.items[idx]) {
        return reply(`⚠️ Pehle movie search karein.\n*Example:* \`${p}movie Pushpa\``)
      }
      const info = await fetchMovieDetails(cached.items[idx])
      return await sendMovieCard(sock, from, msg, info, cached.items, p, reply)
    }

    // Search 7StarHD (4 anti-block layers) -> fallback to YTS + iTunes so it ALWAYS delivers!
    const items = await search7StarHD(q)
    if (items.length) {
      SEARCH_CACHE.set(cacheKey, { time: Date.now(), items })
      const top = await fetchMovieDetails(items[0])
      return await sendMovieCard(sock, from, msg, top, items, p, reply)
    }

    const fb = await fallbackMovieSearch(q)
    return await sendMovieCard(sock, from, msg, fb, [], p, reply)
  }
}
