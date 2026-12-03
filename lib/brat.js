// cr: Abdul MD
// Helper saath ke liye .brat (Sticker chup) aur .bratgif (Sticker Animation)
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')
const { getQuotedText } = require('./utils')

const THEMES = { black: 'black', hitam: 'black', white: 'white', putih: 'white', green: 'green', hijau: 'green' }
const MAX_CHARS = 100
const MAX_QUEUE = 4 // render use karta hai CPU, toh dikerjakan ek per ek

let waiting = 0
let tail = Promise.resolve()
let lib = null
let ffmpegOk

const hasFfmpeg = () => (ffmpegOk ??= spawnSync('ffmpeg', ['-version']).status === 0)
const load = async () => (lib ??= await import('./bratvid.mjs'))

// [Theme] [blur0-3] <text>  (ya reply paigham)
function parseOptions(args, msg) {
  const words = [...args]
  let theme
  let blur
  while (words.length) {
    const w = words[0].toLowerCase()
    if (THEMES[w]) theme = THEMES[w]
    else if (/^blur[0-3]$/.test(w)) blur = Number(w.slice(4))
    else break
    words.shift()
  }
  const text = (words.join(' ') || getQuotedText(msg)).replace(/\s+/g, ' ').trim()
  return { theme, blur, text }
}

// Run karein job bhaari berurutan. Returning { error } agar antrian bhara hua.
async function enqueue(job, onWait) {
  if (waiting >= MAX_QUEUE) return { error: 'Antrian Creation brat bhara hua. Koshish karein dobara thora dobara.' }
  waiting++
  if (waiting > 1 && onWait) await onWait(waiting - 1)
  const run = tail.then(job)
  tail = run.catch(() => {})
  try {
    return { value: await run }
  } catch (err) {
    console.log('[BRAT] render nakaam:', err)
    return { error: explain(err) }
  } finally {
    waiting--
  }
}

async function renderImage(options) {
  const { makeBratImage } = await load()
  return makeBratImage(options)
}

async function renderVideo(options) {
  const { makeBrat } = await load()
  const out = path.join(os.tmpdir(), `brat-${Date.now()}-${Math.random().toString(36).slice(2)}.mp4`)
  try {
    await makeBrat({ ...options, out, format: 'mp4', hold: 1.2 })
    return fs.readFileSync(out)
  } finally {
    fs.rmSync(out, { force: true })
  }
}

function explain(err) {
  return err.code === 'ERR_MODULE_NOT_FOUND'
    ? 'Module @napi-rs/canvas abhi nahi Installed. Owner zaroorat running npm install phir restart bot.'
    : 'Failed! Create nahi ho saka brat. Thori der baad dobara try karein.'
}

module.exports = { MAX_CHARS, parseOptions, enqueue, renderImage, renderVideo, hasFfmpeg, explain }
