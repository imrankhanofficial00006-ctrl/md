// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmUrl = require('url').pathToFileURL(__filename).href;
const __hmExports = {};
// getAssetBuffer(naam) -> Buffer | null. Aset read kiya gaya se Abdul MD/assets/<naam>[.png|.jpg|.webp|.ttf|.otf].
// "pp-khali" (Profile Photo khali) banaya gaya automatic agar filenya nahi maujood hai.
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const { fileURLToPath } = require("url");
const { createRequire } = require("module");

const dir = path.join(path.dirname(fileURLToPath(__hmUrl)), '..', '..', 'assets')
// indeks aset: naam (baghair ekstensi / ke sath ekstensi) -> path, se Abdul MD/assets aur assets/ (rekursif)
const ROOTS = [dir, path.join(dir, '..', '..', 'assets')]
let index = null
function buildIndex() {
  index = new Map()
  const walk = (d, depth = 0) => {
    let list = []
    try { list = fs.readdirSync(d, { withFileTypes: true }) } catch { return }
    for (const e of list) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) { if (depth < 4) walk(p, depth + 1) } else {
        const base = e.name.replace(/\.[^.]+$/, '')
        if (!index.has(e.name)) index.set(e.name, p)
        if (!index.has(base)) index.set(base, p)
      }
    }
  }
  for (const r of ROOTS) walk(r)
}
function assetPath(name) { if (!index) buildIndex(); return index.get(name) || null }
const EXT = ['', '.png', '.jpg', '.jpeg', '.webp', '.ttf', '.otf', '.bin']
const cache = new Map()

function defaultAvatar() {
  try {
    const { createCanvas } = require('@napi-rs/canvas')
    const c = createCanvas(512, 512)
    const g = c.getContext('2d')
    g.fillStyle = '#dfe5e7'; g.fillRect(0, 0, 512, 512)
    g.fillStyle = '#ffffff'
    g.beginPath(); g.arc(256, 200, 92, 0, Math.PI * 2); g.fill()
    g.beginPath(); g.ellipse(256, 470, 170, 150, 0, 0, Math.PI * 2); g.fill()
    return c.toBuffer('image/png')
  } catch { return null }
}

function hasAsset(name) {
  return !!assetPath(name) || EXT.some((e) => fs.existsSync(path.join(dir, name + e)) && fs.statSync(path.join(dir, name + e)).isFile())
}

function getAssetBuffer(name) {
  if (cache.has(name)) return cache.get(name)
  let out = null
  const ap = assetPath(name)
  if (ap) { try { out = fs.readFileSync(ap) } catch {} }
  if (!out) for (const e of EXT) {
    const p = path.join(dir, name + e)
    try { if (fs.statSync(p).isFile()) { out = fs.readFileSync(p); break } } catch {}
  }
  if (!out && name === 'pp-kosong') out = defaultAvatar()
  if (out) cache.set(name, out)
  return out
}
const __hmDefault = getAssetBuffer

// istemal hota hai haimiya-uploader asli
function updateAssetAndSave(key, buffer, filepath) {
  cache.set(key, buffer)
  try { if (filepath && !/^https?:/.test(filepath)) fs.writeFileSync(path.resolve(process.cwd(), filepath), buffer) } catch {}
}
function preloadAssets() {}

Object.defineProperty(__hmExports, "assetPath", { enumerable: true, get: () => assetPath });
Object.defineProperty(__hmExports, "hasAsset", { enumerable: true, get: () => hasAsset });
Object.defineProperty(__hmExports, "getAssetBuffer", { enumerable: true, get: () => getAssetBuffer });
Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
Object.defineProperty(__hmExports, "updateAssetAndSave", { enumerable: true, get: () => updateAssetAndSave });
Object.defineProperty(__hmExports, "preloadAssets", { enumerable: true, get: () => preloadAssets });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
