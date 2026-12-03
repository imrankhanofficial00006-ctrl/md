// cr: Abdul MD
// Engine download berbasis yt-dlp (YouTube, Instagram, TikTok, FB, Twitter, wagera) with Anti-403 & Multi-Client Fallback
'use strict'
const fs = require('fs')
const path = require('path')
const axios = require('axios')
const { spawn, spawnSync } = require('child_process')
const config = require('../config')
const ffm = require('./ffm')

const BIN_DIR = path.join(__dirname, '..', 'bin')
const PERSIST_BIN_DIR = typeof config.resolveDataPath === 'function' ? config.resolveDataPath('bin') : BIN_DIR
const COOKIES_FILE = path.join(PERSIST_BIN_DIR, 'cookies.txt')
const LOCAL_COOKIES_FILE = path.join(BIN_DIR, 'cookies.txt')
const PROXY_FILE = path.join(PERSIST_BIN_DIR, 'proxy.txt')
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'

// Istemal karein folder tmp/ bot taake nahi filling /tmp System
const BOT_TMP = path.join(__dirname, '..', 'tmp')
try { fs.mkdirSync(BOT_TMP, { recursive: true }) } catch {}

let envCookieState = { synced: false, source: '', entries: 0, error: '' }

// Convert JSON cookie array (Cookie-Editor / EditThisCookie export) to Netscape cookies.txt format
function jsonCookiesToNetscape(parsed) {
  const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.cookies) ? parsed.cookies : null)
  if (!arr || !arr.length) return ''
  const lines = ['# Netscape HTTP Cookie File']
  for (const c of arr) {
    if (!c || !c.domain || !c.name) continue
    const rawDomain = String(c.domain).trim()
    const domain = c.httpOnly ? `#HttpOnly_${rawDomain}` : rawDomain
    const includeSub = rawDomain.startsWith('.') ? 'TRUE' : 'FALSE'
    const cPath = String(c.path || '/')
    const secure = c.secure ? 'TRUE' : 'FALSE'
    const exp = Number.isFinite(Number(c.expirationDate ?? c.expires ?? c.expiry))
      ? Math.max(0, Math.floor(Number(c.expirationDate ?? c.expires ?? c.expiry)))
      : 0
    const name = String(c.name).replace(/[\t\r\n]/g, '')
    const val = String(c.value ?? '').replace(/[\t\r\n]/g, '')
    lines.push(`${domain}\t${includeSub}\t${cPath}\t${secure}\t${exp}\t${name}\t${val}`)
  }
  return lines.length > 1 ? lines.join('\n') + '\n' : ''
}

// Decode Base64 (standard or URL-safe) or raw cookies string -> normalized Netscape cookies.txt
function decodeCookiesPayload(raw, isBase64 = true) {
  let text = String(raw || '').trim()
  if (!text) return { ok: false, error: 'Empty cookies payload' }
  // Strip wrapping quotes if accidentally pasted with quotes in Railway Variables
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
    text = text.slice(1, -1).trim()
  }
  if (isBase64) {
    text = text.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
    if (text.length % 4) text += '='.repeat(4 - (text.length % 4))
    text = Buffer.from(text, 'base64').toString('utf8')
  }
  text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim()
  if (!text || text.length > 2_000_000) return { ok: false, error: 'Decoded cookies empty or too large (>2MB)' }

  // Support JSON cookie exports automatically
  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const converted = jsonCookiesToNetscape(JSON.parse(text))
      if (converted) text = converted
    } catch {}
  }

  const lines = text.split('\n')
  const validLines = lines.filter((l) => {
    const t = l.trim()
    if (!t) return false
    if (t.startsWith('#') && !t.startsWith('#HttpOnly_')) return false
    return t.split('\t').length >= 7
  })
  if (!validLines.length) {
    return { ok: false, error: 'Invalid cookies format (expected Netscape cookies.txt or JSON cookie array encoded in Base64)' }
  }
  const normalized = text.startsWith('# Netscape') ? `${text}\n` : `# Netscape HTTP Cookie File\n${text}\n`
  return { ok: true, text: normalized, entries: validLines.length }
}

function writeCookiesFile(normalizedText) {
  fs.mkdirSync(path.dirname(COOKIES_FILE), { recursive: true })
  fs.writeFileSync(COOKIES_FILE, normalizedText, { mode: 0o600 })
  if (LOCAL_COOKIES_FILE !== COOKIES_FILE) {
    try {
      fs.mkdirSync(BIN_DIR, { recursive: true })
      fs.writeFileSync(LOCAL_COOKIES_FILE, normalizedText, { mode: 0o600 })
    } catch {}
  }
}

function countCookieEntries(filePath) {
  try {
    const text = fs.readFileSync(filePath, 'utf8')
    return text.split(/\r?\n/).filter((l) => {
      const t = l.trim()
      if (!t) return false
      if (t.startsWith('#') && !t.startsWith('#HttpOnly_')) return false
      return t.split('\t').length >= 7
    }).length
  } catch {
    return 0
  }
}

// Auto-load Base64 cookies from Railway ENV variable (YT_COOKIES_B64 / COOKIES_B64 / YOUTUBE_COOKIES_B64 / YTDLP_COOKIES_B64 / YT_COOKIES)
function syncCookiesFromEnv(force = false) {
  if (envCookieState.synced && !force) return envCookieState
  envCookieState.synced = true
  envCookieState.error = ''

  const b64Vars = ['YT_COOKIES_B64', 'COOKIES_B64', 'YOUTUBE_COOKIES_B64', 'YTDLP_COOKIES_B64']
  let envName = ''
  let rawVal = ''
  let isBase64 = true

  for (const k of b64Vars) {
    if (process.env[k] && String(process.env[k]).trim()) {
      envName = k
      rawVal = String(process.env[k])
      isBase64 = true
      break
    }
  }
  if (!envName && process.env.YT_COOKIES && String(process.env.YT_COOKIES).trim()) {
    envName = 'YT_COOKIES'
    rawVal = String(process.env.YT_COOKIES)
    // Auto-detect if user put base64 into YT_COOKIES
    isBase64 = !rawVal.includes('\t') && !rawVal.trim().startsWith('# Netscape') && !rawVal.trim().startsWith('[')
  }

  if (!envName) return envCookieState

  const res = decodeCookiesPayload(rawVal, isBase64)
  if (!res.ok) {
    envCookieState.error = `${envName}: ${res.error}`
    console.log(`[YTDLP] ⚠️ ${envCookieState.error}`)
    return envCookieState
  }

  try {
    writeCookiesFile(res.text)
    envCookieState.source = `${envName} (Railway ENV)`
    envCookieState.entries = res.entries
    console.log(`[YTDLP] ✅ Loaded cookies from ${envName} (${res.entries} entries)`)
  } catch (err) {
    envCookieState.error = `Write failed: ${err.message}`
    console.log(`[YTDLP] ⚠️ Could not write cookies from ${envName}: ${err.message}`)
  }
  return envCookieState
}

// Sync Railway Base64 cookies immediately on module load
syncCookiesFromEnv()

const readTrim = (f) => { try { return fs.readFileSync(f, 'utf8').trim() } catch { return '' } }
const cfg = () => {
  syncCookiesFromEnv()
  const c = { path: '', cookies: '', proxy: '', autoInstall: true, maxMinutes: 30, ...(config.downloader?.ytdlp || {}) }
  if (!c.cookies) {
    if (fs.existsSync(COOKIES_FILE)) c.cookies = COOKIES_FILE
    else if (fs.existsSync(LOCAL_COOKIES_FILE)) c.cookies = LOCAL_COOKIES_FILE
  }
  if (!c.proxy) {
    c.proxy = String(process.env.YTDLP_PROXY || process.env.PROXY_URL || '').trim() || readTrim(PROXY_FILE) || readTrim(path.join(BIN_DIR, 'proxy.txt'))
  }
  return c
}
const maxMB = () => config.downloader?.maxMB || 80
const isTermux = () => /com\.termux/.test(process.env.PREFIX || '')

let resolved // { cmd, pre, version }
let installing = null
let ffmpegPathCache
let jsArgs

function getFfmpegPath() {
  if (ffmpegPathCache !== undefined) return ffmpegPathCache
  try {
    const p = ffm.resolveBin('ffmpeg')
    if (p && spawnSync(p, ['-version'], { stdio: 'ignore' }).status === 0) return (ffmpegPathCache = p)
  } catch {}
  try {
    if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0) return (ffmpegPathCache = 'ffmpeg')
  } catch {}
  return (ffmpegPathCache = null)
}
const hasFfmpeg = () => !!getFfmpegPath()

function assetName() {
  if (isTermux()) return null
  if (process.platform === 'win32') return 'yt-dlp.exe'
  if (process.platform === 'darwin') return 'yt-dlp_macos'
  if (process.platform === 'linux') return process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : process.arch === 'x64' ? 'yt-dlp_linux' : null
  return null
}

const localBin = () => path.join(BIN_DIR, process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp')

function works(cmd, pre = []) {
  try {
    const r = spawnSync(cmd, [...pre, '--version'], { timeout: 20000, encoding: 'utf8' })
    return r.status === 0 ? String(r.stdout).trim() : null
  } catch {
    return null
  }
}

function find() {
  if (resolved) return resolved
  const list = []
  if (cfg().path) list.push({ cmd: cfg().path, pre: [] })
  // Prefer local ./bin/yt-dlp (kept fresh by nixpacks.toml / .ytdlp update) over potentially older system yt-dlp
  if (fs.existsSync(localBin())) list.push({ cmd: localBin(), pre: [] })
  list.push({ cmd: 'yt-dlp', pre: [] }, { cmd: 'python3', pre: ['-m', 'yt_dlp'] }, { cmd: 'python', pre: ['-m', 'yt_dlp'] })
  for (const c of list) {
    const v = works(c.cmd, c.pre)
    if (v) return (resolved = { ...c, version: v })
  }
  return null
}

const installHelp = () =>
  isTermux()
    ? 'yt-dlp abhi nahi Installed. Mein Termux run karein:\npkg install python ffmpeg && pip install -U "yt-dlp[default]"'
    : 'yt-dlp abhi nahi Installed aur nahi kar sakte installed automatic mein System ye. Install karein manual: https://github.com/yt-dlp/yt-dlp#installation'

async function install() {
  const asset = assetName()
  if (!asset) throw new Error(installHelp())
  installing ??= (async () => {
    fs.mkdirSync(BIN_DIR, { recursive: true })
    const tmp = `${localBin()}.download`
    const res = await axios.get(`https://github.com/yt-dlp/yt-dlp/releases/latest/download/${asset}`, {
      responseType: 'arraybuffer',
      timeout: 300000,
      maxRedirects: 8,
      headers: { 'User-Agent': BROWSER_UA }
    })
    fs.writeFileSync(tmp, Buffer.from(res.data))
    fs.chmodSync(tmp, 0o755)
    fs.renameSync(tmp, localBin())
    resolved = null
    const found = find()
    if (!found) throw new Error('File yt-dlp terunduh lekin nahi sakta hai executed mein System ye.')
    return found
  })().finally(() => {
    installing = null
  })
  return installing
}

async function ensure() {
  const f = find()
  if (f) return f
  if (!cfg().autoInstall) throw new Error(installHelp())
  try {
    return await install()
  } catch (err) {
    console.log('[YTDLP] nakaam installing automatic:', err.message)
    throw new Error(err.message.startsWith('yt-dlp') ? err.message : `${installHelp()}\n(Pemasangan automatic nakaam: ${err.code || err.message})`)
  }
}

function jsRuntimeArgs() {
  if (jsArgs) return jsArgs
  try { if (spawnSync('deno', ['--version'], { stdio: 'ignore' }).status === 0) return (jsArgs = []) } catch {}
  const major = Number(process.versions.node.split('.')[0])
  return (jsArgs = major >= 20 ? ['--js-runtimes', `node:${process.execPath}`] : [])
}

let active = 0
const waiters = []
async function slot() {
  if (active >= 4) await new Promise((r) => waiters.push(r))
  active++
  return () => {
    active--
    waiters.shift()?.()
  }
}

function exec(bin, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin.cmd, [...bin.pre, ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    let err = ''
    p.stdout.on('data', (d) => (out += d))
    p.stderr.on('data', (d) => (err += d))
    const timer = setTimeout(() => {
      p.kill('SIGKILL')
      reject(Object.assign(new Error('timeout'), { code: 'TIMEOUT', stderr: err }))
    }, timeoutMs)
    p.on('error', (e) => {
      clearTimeout(timer)
      reject(e)
    })
    p.on('close', (code) => {
      clearTimeout(timer)
      code === 0 ? resolve({ out, err }) : reject(Object.assign(new Error(`yt-dlp bahir niklein ke sath code ${code}`), { code, stderr: err, stdout: out }))
    })
  })
}

function explain(e) {
  const s = `${e.stderr || ''}\n${e.stdout || ''}\n${e.message || ''}`
  if (e.code === 'TIMEOUT') return 'Process bohot der ho gayi (se zyada 5 minute). Try karein video jo zyada chota.'
  if (/not a bot|confirm you.?re not a bot|Sign in to confirm/i.test(s))
    return 'YouTube requesting verifikasi login ke liye IP server ye. Owner .ytcookies se fresh cookies ya .ytdlp proxy set kar sakta hai.'
  if (/HTTP Error 403|Forbidden/i.test(s))
    return 'Server ne request block ki (HTTP 403). Owner .ytdlp update run karein ya thori der baad dobara try karein.'
  if (/does not pass filter|duration/i.test(s) && /filter/i.test(s)) return `Duration video melebihi limit ${cfg().maxMinutes} minute.`
  if (/larger than max-filesize|File is larger/i.test(s)) return `Size file melebihi limit ${maxMB()} MB.`
  if (/Private video|Video unavailable|has been removed|not available|members-only|Join this channel/i.test(s)) return 'Video available nahi hai (privat, deleted, ya dibatasi).'
  if (/age|Sign in to confirm your age/i.test(s) && /confirm your age/i.test(s)) return 'Video dibatasi Age, zaroorat hai cookies Account ke liye mengunduhnya.'
  if (/login required|rate-limit reached|Requested content is not available|empty media response/i.test(s))
    return 'Instagram/Site requesting login ya rate-limit. Thori der baad try karein ya fresh cookies dein.'
  if (/HTTP Error 429|Too Many Requests/i.test(s)) return 'Bohot zyada hai Request server par. Dobara try karein kuch minute dobara.'
  if (/ffmpeg|ffprobe/i.test(s) && /not found|not installed|Postprocessing/i.test(s)) return 'ffmpeg abhi nahi Installed server par (sudo apt install ffmpeg).'
  if (/Unsupported URL/i.test(s)) return 'Link nahi supported.'
  if (e.code === 'ENOENT') return installHelp()
  console.log('[YTDLP] error nahi known:', s.slice(-600))
  return 'Failed! Download nahi ho saka. Thori der baad dobara try karein, ya make sure karein yt-dlp ho chuka Latest Version (.ytdlp update).'
}

const EXT = { audio: ['mp3', 'm4a', 'opus', 'ogg', 'webm', 'aac'], video: ['mp4', 'mkv', 'webm', 'mov'], image: ['jpg', 'jpeg', 'png', 'webp'] }
const kindOfFile = (f) => {
  const ext = path.extname(f).slice(1).toLowerCase()
  return Object.keys(EXT).find((k) => EXT[k].includes(ext)) || 'video'
}

// Anti-403 & bot-check retry matcher: retries across multiple player clients & cookie-less fallback
const RETRYABLE_RE = /HTTP Error 403|Forbidden|not a bot|confirm you.?re not a bot|Sign in to confirm|Requested format is not available|fragment.*403|unable to download video data|nsig|PO Token|HTTP Error 429/i

function buildStrategies(isYt, hasCookies) {
  if (!isYt) {
    return [
      { extra: ['--user-agent', BROWSER_UA], useCookies: hasCookies },
      { extra: ['--user-agent', BROWSER_UA, '--no-check-certificates'], useCookies: false }
    ]
  }
  const list = []
  // When fresh cookies are configured (e.g. Railway YT_COOKIES_B64), try cookie-backed clients first, then fallback to cookie-less clients
  if (hasCookies) {
    list.push(
      { extra: ['--extractor-args', 'youtube:player_client=web_safari,mweb'], useCookies: true },
      { extra: [], useCookies: true },
      { extra: ['--extractor-args', 'youtube:player_client=tv,web'], useCookies: true }
    )
  }
  list.push(
    { extra: ['--extractor-args', 'youtube:player_client=android_vr,tv_simply'], useCookies: false },
    { extra: ['--extractor-args', 'youtube:player_client=tv,web_safari'], useCookies: false },
    { extra: ['--extractor-args', 'youtube:player_client=ios,mweb'], useCookies: false },
    { extra: [], useCookies: false }
  )
  return list
}

async function download(url, opts = {}) {
  const bin = await ensure()
  const c = cfg()
  const id = `ytdl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const base = path.join(BOT_TMP, id)
  const ffPath = getFfmpegPath()
  const ff = !!ffPath

  const H = Number(opts.height) > 0 ? Number(opts.height) : 720
  const format = opts.audio
    ? ff ? ['-f', 'bestaudio[ext=m4a]/bestaudio/best', '-x', '--audio-format', 'mp3', '--audio-quality', '128K'] : ['-f', 'bestaudio[ext=m4a]/bestaudio/best']
    : ff
      ? ['-f', `bv*[height<=${H}][ext=mp4]+ba[ext=m4a]/b[height<=${H}][ext=mp4]/b[ext=mp4]/b`, '--merge-output-format', 'mp4']
      : ['-f', `b[height<=${H}][ext=mp4]/b[ext=mp4]/b`]

  const mkCommon = (fmt, useCookies) => [
    opts.playlist ? '--yes-playlist' : '--no-playlist',
    ...(opts.playlist ? ['--playlist-end', String(opts.max || 10)] : []),
    '--no-warnings', '--no-mtime', '--geo-bypass',
    '--concurrent-fragments', '4', '--buffer-size', '16K', '--socket-timeout', '15', '--retries', '3', '--fragment-retries', '3',
    '--max-filesize', `${maxMB()}M`,
    '--match-filter', `duration<=?${c.maxMinutes * 60}`,
    '--print', 'after_move:%(title)s',
    ...(ffPath && ffPath !== 'ffmpeg' ? ['--ffmpeg-location', path.dirname(ffPath)] : []),
    ...fmt,
    ...(useCookies && c.cookies && fs.existsSync(c.cookies) ? ['--cookies', c.cookies] : ['--no-cookies']),
    ...(c.proxy ? ['--proxy', c.proxy] : []),
    '-o', `${base}-%(autonumber)s.%(ext)s`,
    '--', url
  ]

  const progressive = ['-f', `b[height<=${H}][ext=mp4]/b[ext=mp4]/b`]
  let curFormat = format
  let triedProgressive = false

  const isYt = /(^|\/\/|\.)(youtube\.com|youtu\.be)(\/|$)/i.test(url)
  const hasCookies = !!c.cookies && fs.existsSync(c.cookies)
  const strategies = buildStrategies(isYt, hasCookies)

  const run = async (strat) => {
    const common = mkCommon(curFormat, strat.useCookies)
    const args = [...(isYt ? ['--force-ipv4'] : []), ...strat.extra, ...common]
    try {
      return await exec(bin, [...jsRuntimeArgs(), ...args], 300000)
    } catch (e) {
      if (jsRuntimeArgs().length && /no such option|unrecognized arguments|--js-runtimes/i.test(e.stderr || '')) {
        return exec(bin, args, 300000)
      }
      throw e
    }
  }

  const release = await slot()
  let out
  try {
    let lastErr
    for (let i = 0; i < strategies.length; i++) {
      try {
        out = await run(strategies[i])
        lastErr = null
        if (i > 0) console.log(`[YTDLP] kamyab ke sath strategy #${i + 1}: ${strategies[i].extra.join(' ') || 'default'} (cookies=${strategies[i].useCookies})`)
        break
      } catch (e) {
        lastErr = e
        cleanupBase(id)
        const errText = `${e.stderr || ''}${e.stdout || ''}${e.message || ''}`
        if (!opts.audio && !triedProgressive && /ffmpeg|Postprocessing|Conversion failed|merg|Requested format is not available/i.test(errText)) {
          triedProgressive = true
          curFormat = progressive
          console.log('[YTDLP] Switching to single progressive stream fallback...')
          i--
          continue
        }
        if (!RETRYABLE_RE.test(errText) || i === strategies.length - 1) break
        console.log(`[YTDLP] 403/bot-check on strategy #${i + 1}, trying next client...`)
      }
    }
    if (lastErr) throw lastErr
  } catch (e) {
    cleanupBase(id)
    throw new Error(explain(e))
  } finally {
    release()
  }

  const files = fs
    .readdirSync(BOT_TMP)
    .filter((f) => f.startsWith(id) && !/\.(part|ytdl|temp)$/i.test(f))
    .sort()
    .map((f) => path.join(BOT_TMP, f))
    .filter((f) => fs.statSync(f).size > 0)
  if (!files.length) {
    cleanupBase(id)
    const log = `${out.out}\n${out.err}`
    if (/does not pass filter/i.test(log)) throw new Error(`Duration video melebihi limit ${c.maxMinutes} minute.`)
    if (/larger than max-filesize|File is larger/i.test(log)) throw new Error(`Size file melebihi limit ${maxMB()} MB.`)
    console.log('[YTDLP] khatam baghair file. Log:', log.slice(-400))
    throw new Error('Nahi maujood hai file jo dihasilkan. Koshish karein dobara, ya update karein yt-dlp ke sath .ytdlp update.')
  }
  const title = String(out.out).split('\n').map((s) => s.trim()).find(Boolean) || ''
  return { title, files: files.map((file) => ({ file, kind: kindOfFile(file), ext: path.extname(file).slice(1).toLowerCase() })), cleanup: () => cleanupBase(id) }
}

function cleanupBase(id) {
  try {
    for (const f of fs.readdirSync(BOT_TMP)) if (f.startsWith(id)) fs.rmSync(path.join(BOT_TMP, f), { force: true })
  } catch {}
}

function status() {
  const f = find()
  const c = cfg()
  const hasC = !!c.cookies && fs.existsSync(c.cookies)
  return {
    installed: !!f,
    version: f?.version || null,
    canInstall: c.autoInstall && !!assetName(),
    ffmpeg: hasFfmpeg(),
    js: jsRuntimeArgs().length ? 'node' : (() => { try { return spawnSync('deno', ['--version'], { stdio: 'ignore' }).status === 0 ? 'deno' : 'maujood nahi hai' } catch { return 'maujood nahi hai' } })(),
    cookies: hasC,
    cookieEntries: hasC ? (envCookieState.entries || countCookieEntries(c.cookies)) : 0,
    cookieSource: hasC ? (envCookieState.source || 'cookies.txt (.ytcookies)') : 'None',
    cookieError: envCookieState.error || '',
    proxy: !!c.proxy
  }
}

async function update() {
  resolved = null
  await install()
  return find()
}

async function probe(url) {
  const bin = await ensure()
  const c = cfg()
  const hasCookies = !!c.cookies && fs.existsSync(c.cookies)
  const strategies = buildStrategies(/(^|\/\/|\.)(youtube\.com|youtu\.be)(\/|$)/i.test(url), hasCookies)
  const lines = []
  for (const st of strategies) {
    const base = ['--no-warnings', '--no-playlist', '--skip-download', '--print', '%(title)s', '--force-ipv4', ...(st.useCookies && c.cookies ? ['--cookies', c.cookies] : ['--no-cookies']), ...(c.proxy ? ['--proxy', c.proxy] : []), '--', url]
    try {
      const r = await exec(bin, [...jsRuntimeArgs(), ...st.extra, ...base], 60000)
      lines.push(`${st.extra.join(' ') || 'default'}: OK → ${String(r.out).trim().slice(0, 60)}`)
      return { ok: true, lines }
    } catch (e) {
      lines.push(`${st.extra.join(' ') || 'default'}: ${explain(e).slice(0, 90)}`)
    }
  }
  return { ok: false, lines }
}

async function clip(url, start, end, opts = {}) {
  const bin = await ensure()
  const c = cfg()
  const ffPath = getFfmpegPath()
  if (!ffPath) throw new Error('ffmpeg abhi nahi Installed server par (sudo apt install ffmpeg, ya npm i @ffmpeg-installer/ffmpeg).')
  const limit = opts.maxBytes || 64 * 1024 * 1024
  const id = `ytclip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const base = path.join(BOT_TMP, id)
  const hasCookies = !!c.cookies && fs.existsSync(c.cookies)
  const strategies = buildStrategies(true, hasCookies)

  const attempt = async (args, timeout) => {
    let lastErr
    for (let i = 0; i < strategies.length; i++) {
      const st = strategies[i]
      const net = [...(st.useCookies && c.cookies ? ['--cookies', c.cookies] : ['--no-cookies']), ...(c.proxy ? ['--proxy', c.proxy] : [])]
      const full = ['--force-ipv4', ...st.extra, ...net, ...args]
      try {
        try {
          return await exec(bin, [...jsRuntimeArgs(), ...full], timeout)
        } catch (e) {
          if (jsRuntimeArgs().length && /no such option|unrecognized arguments|--js-runtimes/i.test(e.stderr || '')) return await exec(bin, full, timeout)
          throw e
        }
      } catch (e) {
        lastErr = e
        cleanupBase(id)
        if (!RETRYABLE_RE.test(`${e.stderr || ''}${e.stdout || ''}`) || i === strategies.length - 1) break
      }
    }
    throw lastErr
  }

  const release = await slot()
  try {
    const meta = await attempt(['--no-warnings', '--no-playlist', '--skip-download', '--print', '%(title)s\t%(duration)s\t%(is_live)s', '--', url], 60000)
    const [title = '', dur = '', live = ''] = String(meta.out).trim().split('\n').pop().split('\t')
    if (/^true$/i.test(live.trim())) throw new Error('Live stream jo abhi bhi ongoing abhi nahi supported. Istemal karein replay/VOD.')
    const duration = Number(dur)
    if (Number.isFinite(duration) && duration > 0 && end > duration) throw Object.assign(new Error('RANGE'), { videoDuration: duration })

    await attempt([
      '--no-warnings', '--no-playlist', '--no-mtime', '--socket-timeout', '20', '--retries', '3',
      '--download-sections', `*${start}-${end}`,
      ...(ffPath !== 'ffmpeg' ? ['--ffmpeg-location', path.dirname(ffPath)] : []),
      '-f', 'bv*[ext=mp4][height<=720]+ba[ext=m4a]/b[ext=mp4][height<=720]/b[height<=720]/b',
      '--merge-output-format', 'mp4',
      '-o', `${base}-%(autonumber)s.%(ext)s`, '--', url
    ], 360000)

    const files = fs.readdirSync(BOT_TMP)
      .filter((f) => f.startsWith(id) && /\.(mp4|mkv|webm|mov)$/i.test(f))
      .map((f) => path.join(BOT_TMP, f))
      .filter((f) => fs.statSync(f).size > 0)
    const file = files.find((f) => f.toLowerCase().endsWith('.mp4')) || files[0]
    if (!file) throw new Error('File nateeja piece nahi mila baad yt-dlp khatam.')
    if (fs.statSync(file).size > limit) throw new Error(`Size nateeja melebihi limit ${Math.round(limit / 1048576)} MB. Koshish karein rentang waqt zyada chota.`)
    return { title, duration, file, cleanup: () => cleanupBase(id) }
  } catch (e) {
    cleanupBase(id)
    if (e.message === 'RANGE') throw e
    throw e.code === undefined && !e.stderr ? e : new Error(explain(e))
  } finally {
    release()
  }
}

const paths = { COOKIES_FILE, LOCAL_COOKIES_FILE, PROXY_FILE, BIN_DIR, PERSIST_BIN_DIR }

module.exports = {
  probe, paths, download, clip, ensure, install, update, status, find, hasFfmpeg, installHelp,
  syncCookiesFromEnv, decodeCookiesPayload, writeCookiesFile, countCookieEntries
}
