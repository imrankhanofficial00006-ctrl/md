// cr: Abdul MD
// lib/banner.js — Terminal Banner Abdul MD: ANSI art (lib/media/banner.ansi) + gradient text.
'use strict'
const fs = require('fs')
const path = require('path')

const GLYPH = {
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  B: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██████╔╝', '╚═════╝ '],
  D: ['██████╗ ', '██╔══██╗', '██║  ██║', '██║  ██║', '██████╔╝', '╚═════╝ '],
  U: ['██╗   ██╗', '██║   ██║', '██║   ██║', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '],
  L: ['██╗     ', '██║     ', '██║     ', '██║     ', '███████╗', '╚══════╝'],
  M: ['███╗   ███╗', '████╗ ████║', '██╔████╔██║', '██║╚██╔╝██║', '██║ ╚═╝ ██║', '╚═╝     ╚═╝'],
  ' ': ['  ', '  ', '  ', '  ', '  ', '  ']
}
const TEXT = 'ABDUL MD'
const bannerText = Array.from({ length: 6 }, (_, r) => [...TEXT].map((ch) => (GLYPH[ch] || GLYPH[' '])[r]).join(' ')).join('\n')

const PALETTES = [
  [[255, 0, 110], [255, 110, 0], [255, 215, 0], [0, 245, 120], [0, 180, 255], [140, 50, 255]],
  [[255, 0, 128], [190, 0, 255], [0, 210, 255], [0, 255, 190]],
  [[0, 255, 180], [0, 220, 255], [110, 110, 255], [210, 50, 255]],
  [[140, 0, 255], [0, 160, 255], [0, 255, 200], [255, 0, 180]]
]
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
function colorAt(pal, t) {
  if (t <= 0) return pal[0]
  if (t >= 1) return pal[pal.length - 1]
  const x = t * (pal.length - 1), i = Math.floor(x)
  return mix(pal[i], pal[i + 1], x - i)
}
function gradient(pal = PALETTES[Math.floor(Math.random() * PALETTES.length)]) {
  const rows = bannerText.split('\n')
  return rows.map((row, y) => {
    let out = ''
    for (let x = 0; x < row.length; x++) {
      const c = row[x]
      if (c === ' ') { out += ' '; continue }
      const [r, g, b] = colorAt(pal, (x / (row.length - 1 || 1)) * 0.8 + (y / (rows.length - 1 || 1)) * 0.2)
      out += `\u001b[38;2;${r};${g};${b}m${c}`
    }
    return out + '\u001b[0m'
  }).join('\n')
}

function print() {
  try {
    if (process.env.NO_BANNER) return
    let art = ''
    try { art = fs.readFileSync(path.join(__dirname, 'media', 'banner.ansi'), 'utf8') } catch {}
    const teal = (s) => `\u001b[38;2;127;255;212m${s}\u001b[0m`
    let out = ''
    if (art) out += '\n' + art + '\n'
    out += gradient() + '\n'
    out += teal('  Bot         : ' + (global.botname || 'Abdul MD')) + '\n'
    out += teal('  Creator     : ' + (global.ownername || global.namaOwner || 'Abdul MD')) + '\n\n'
    process.stdout.write(out)
  } catch {}
}

module.exports = { print, gradient, bannerText }
