// cr: Abdul MD
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn, spawnSync } = require('child_process')

// Istemal karein folder tmp/ ka bot khud taake nahi filling /tmp System
const BOT_TMP = path.join(__dirname, '..', 'tmp')
try { fs.mkdirSync(BOT_TMP, { recursive: true }) } catch {}

// Clean karein Remaining file ffm-* purana (> 10 minute) waqt startup
try {
  const now = Date.now()
  for (const f of fs.readdirSync(BOT_TMP)) {
    if (!/^ffm?[p-]/.test(f)) continue
    try {
      const full = path.join(BOT_TMP, f)
      if (now - fs.statSync(full).mtimeMs > 10 * 60 * 1000) fs.rmSync(full, { force: true })
    } catch {}
  }
} catch {}

const tmpdir = () => BOT_TMP


// Talash karein binary ffmpeg/ffprobe: PATH System -> @ffmpeg-installer -> ffmpeg-static (panel aam taur par nahi ke paas hai ffmpeg System)
const ERR_RE = /(error|invalid|no space|not enough|permission|denied|unable|could not|cannot|failed|unsupported|not supported|conversion failed|trailer)/i
const summarize = (err, code) => {
  const lines = String(err).split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const bad = lines.filter((l) => ERR_RE.test(l) && !/^\[?(aac|libx264)[^\]]*\]?\s*(Qavg|kb\/s)/i.test(l)).slice(-4)
  return `ffmpeg ${code}: ${(bad.length ? bad : lines.slice(-3)).join(' | ').slice(0, 400)}`
}
const _bin = {}
function resolveBin(name) {
  if (_bin[name]) return _bin[name]
  try { if (spawnSync(name, ['-version'], { stdio: 'ignore' }).status === 0) return (_bin[name] = name) } catch {}
  const tries = name === 'ffmpeg'
    ? [() => require('@ffmpeg-installer/ffmpeg').path, () => require('ffmpeg-static')]
    : [() => { try { return require('@ffprobe-installer/ffprobe').path } catch { return '' } }, () => { const f = require('@ffmpeg-installer/ffmpeg').path; return f.replace(/ffmpeg(\.exe)?$/, (m, e) => 'ffprobe' + (e || '')) }]
  for (const t of tries) {
    try { const p = t(); if (p && fs.existsSync(p)) { try { fs.chmodSync(p, 0o755) } catch {} return (_bin[name] = p) } } catch {}
  }
  return (_bin[name] = name)
}

// Run karein ffmpeg par buffer feedback -> buffer Output. buildArgs(inFile, outFile) -> array argumen
async function run(buffer, outExt, buildArgs, timeoutMs = 90000) {
  const id = `ffm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const input = path.join(tmpdir(), `${id}.in`)
  const output = path.join(tmpdir(), `${id}.${outExt}`)
  try {
    fs.writeFileSync(input, buffer)
    await new Promise((resolve, reject) => {
      const p = spawn(resolveBin('ffmpeg'), ['-y', ...buildArgs(input, output)], { stdio: ['ignore', 'ignore', 'pipe'] })
      let err = ''
      p.stderr.on('data', (d) => { err = (err + d).slice(-6000) })
      const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')) }, timeoutMs)
      p.on('error', (e) => { clearTimeout(t); reject(e.code === 'ENOENT' ? new Error('nff') : e) })
      p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve() : reject(new Error(summarize(err, c))) })
    })
    return fs.readFileSync(output)
  } finally {
    for (const f of [input, output]) fs.rmSync(f, { force: true })
  }
}
const explain = (e) => (e.message === 'nff' ? 'ffmpeg abhi nahi Installed server par (sudo apt install ffmpeg).' : e.message === 'timeout' ? 'Process bohot der ho gayi.' : 'Process karne mein error aa gaya media.')

// Kuch buffer feedback -> ek Output. buildArgs(inputs[], out) -> argumen ffmpeg
async function runMulti(buffers, outExt, buildArgs, timeoutMs = 120000) {
  const id = `ffm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const inputs = buffers.map((_, i) => path.join(tmpdir(), `${id}.in${i}`))
  const output = path.join(tmpdir(), `${id}.${outExt}`)
  try {
    buffers.forEach((b, i) => fs.writeFileSync(inputs[i], b))
    await new Promise((resolve, reject) => {
      const p = spawn(resolveBin('ffmpeg'), ['-y', ...buildArgs(inputs, output)], { stdio: ['ignore', 'ignore', 'pipe'] })
      let err = ''
      p.stderr.on('data', (d) => { err = (err + d).slice(-6000) })
      const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')) }, timeoutMs)
      p.on('error', (e) => { clearTimeout(t); reject(e.code === 'ENOENT' ? new Error('nff') : e) })
      p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve() : reject(new Error(summarize(err, c))) })
    })
    return fs.readFileSync(output)
  } finally {
    for (const f of [...inputs, output]) fs.rmSync(f, { force: true })
  }
}

function durationViaFfmpeg(file) {
  try {
    const r = spawnSync(resolveBin('ffmpeg'), ['-i', file], { encoding: 'utf8' })
    const m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec((r.stderr || '') + (r.stdout || ''))
    return m ? Math.round(+m[1] * 3600 + +m[2] * 60 + parseFloat(m[3])) : 0
  } catch { return 0 }
}

// Duration media (second, dibulatkan) ke zariye ffprobe. 0 agar nakaam.
async function duration(buffer) {
  const f = path.join(tmpdir(), `ffp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.in`)
  try {
    fs.writeFileSync(f, buffer)
    return await new Promise((resolve) => {
      const p = spawn(resolveBin('ffprobe'), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f])
      let out = ''
      p.stdout.on('data', (d) => (out += d))
      p.on('error', () => resolve(durationViaFfmpeg(f)))
      p.on('close', () => { const v = Math.round(parseFloat(out)) || 0; resolve(v || durationViaFfmpeg(f)) })
    })
  } finally {
    fs.rmSync(f, { force: true })
  }
}

module.exports = { run, runMulti, explain, duration, resolveBin }
