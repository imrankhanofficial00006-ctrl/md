// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// =====================================================================
//  lib/fa.js — IKON FONT AWESOME (Free 7.3, SVG inline — Baghair CDN, Baghair internet)   [v8]
//
// Kyun inline, nahi hai <link> CDN? Card HTML WhatsApp walking mein webview Limited; stylesheet/font se
// CDN sakta hai blocked is liye ikon toh Box khali. SVG Font Awesome jo ditanam seedha mein Card
// show sama exact (bentuknya identik ke sath fa-solid / fa-brands) aur hamesha appeared.
//
// v8: set ikon COMPLETE (±2000 solid + brand Options, prefix "b-") aur pemetaan ±850 emoji -> ikon.
// Mode RICH nahi kabhi show kar raha hai emoji: har emoji mein text automatic toh ikon FA (colored agar
// ke paas hai Color Meaning: centang Green, silang Red, Medal Gold/Silver/Bronze, wagera). Emoji jo nahi
// ke paas hai padanan dibuang (nahi hai show kiya gaya ke taur par emoji).
//
// Istemal hota hai ki taraf se: richui (Card HTML), richui.client (menu), ui.js (banner/tile canvas via Path2D).
//  Lisensi ikon: Font Awesome Free — CC BY 4.0 (https://fontawesome.com/license/free)
// =====================================================================

'use strict'

const data = require('./fa-icons.json')

const norm = (e) => String(e || '').replace(/️/g, '').trim()
const has = (n) => !!data.icons[n]
const nameOf = (e) => data.emoji[norm(e)] || ''
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Color Meaning ke liye emoji khaas (sisanya mewarisi Color text / aksen Card)
const TINT = {
  '✅': '#34d399', '✔': '#34d399', '☑': '#34d399', '🆗': '#34d399', '🟢': '#34d399', '🟩': '#34d399', '✓': '#34d399',
  '❌': '#fb7185', '✖': '#fb7185', '🔴': '#fb7185', '🟥': '#fb7185', '⛔': '#fb7185', '🚫': '#fb7185', '❎': '#fb7185', '✕': '#fb7185',
  '⚠': '#fbbf24', '🚨': '#fb7185', '🟡': '#fbbf24', '🟨': '#fbbf24', '⭐': '#fbbf24', '🌟': '#fbbf24', '✨': '#fcd34d', '💰': '#fbbf24', '🪙': '#fbbf24', '🏆': '#fbbf24', '💡': '#fcd34d',
  '🟠': '#fb923c', '🔥': '#fb923c', '🟣': '#a78bfa', '🔵': '#60a5fa', '🟦': '#60a5fa', '⚫': '#9ca3af', '⬛': '#9ca3af', '⚪': '#e5e7eb', '⬜': '#e5e7eb',
  '❤': '#fb7185', '💔': '#fb7185', '💕': '#fb7185', '💖': '#f472b6', '💘': '#f472b6', '💞': '#f472b6', '💙': '#60a5fa', '💚': '#34d399', '💛': '#fbbf24', '🧡': '#fb923c', '💜': '#a78bfa', '🖤': '#9ca3af',
  '🥇': '#ffd24a', '🥈': '#d5dde8', '🥉': '#e0954f', '👑': '#fbbf24', '💎': '#67e8f9', '🍎': '#fb7185', '🍒': '#fb7185', '🍋': '#fde047', '🍇': '#a78bfa', '🍉': '#fb7185', '🍊': '#fb923c', '🍌': '#fde047', '🍅': '#fb7185',
  '🌈': '#a78bfa', '🌙': '#fcd34d', '☀': '#fbbf24', '☁': '#cbd5e1', '🌊': '#38bdf8', '💧': '#38bdf8', '🌱': '#34d399', '🍀': '#34d399', '🌿': '#34d399', '🌸': '#f9a8d4', '🌹': '#fb7185'
}

// ---------------------------------------------------------------- deteksi emoji di mein text
// Dikonversi agar: bergaya emoji (Emoji_Presentation), followed VS16 (U+FE0F), keycap, Flag, ya Included
// list simbol jo lazim istemal hota hai ke taur par emoji agarche baghair VS16. Simbol tipografi (▬ ➥ ✦ ◦ ▰ ❝ ...) dibiarkan.
const LOOSE = new Set('⚠❤ℹ✔☑✖✂✈✉✏⚙⚖☀☁☂☎♻⚡✌☺☹☠⚔⚓⚽⛄⛅⛔⛽✊✋✨❄❓❔❕❗➕➖➗✅❌❎✍⌨⏱⏲⏰⌛⏳▶⏩⏪⏭⏮⏫⏬⏸⏹⏺♟♠♣♥♦☕♈♉♊♋♌♍♎♏♐♑♒♓⛓⚒⚗⚑♿ⓜ☑'.split(''))
const EMOJI_RE = /(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|(?:\p{Extended_Pictographic}|[✓✕✗✘★☆])(?:️|\p{Emoji_Modifier})?(?:‍(?:\p{Extended_Pictographic})(?:️|\p{Emoji_Modifier})?)*)/gu
const SKIP = new Set(['©', '®', '™'])

function isEmojiToken(tok) {
  if (SKIP.has(tok)) return false
  if (/⃣|^\p{Regional_Indicator}/u.test(tok)) return true
  if (tok.includes('️') || tok.includes('‍')) return true
  const cp = tok.codePointAt(0)
  if (/^[✓✕✗✘★☆]$/.test(tok)) return true
  if (cp >= 0x1f000) return true
  if (/^\p{Emoji_Presentation}/u.test(tok)) return true
  return LOOSE.has(String.fromCodePoint(cp))
}

// ek ikon: <svg class="fi"><use href="#f-naam"/></svg> (zaroorat hai sprite -> dekhein withSprite)
function useTag(name, cls = 'fi', tint = '') {
  return `<svg class="${cls}" aria-hidden="true"${tint ? ` style="color:${tint}"` : ''}><use href="#f-${name}"/></svg>`
}

// icon('✅') / icon('circle-check') -> <svg>; emoji baghair padanan -> '' (nahi kabhi emoji)
function icon(e, cls = 'fi', fallback = '') {
  const raw = String(e || '').trim()
  if (has(raw)) return useTag(raw, cls)
  const n = nameOf(raw) || fallback
  if (!n || !has(n)) return ''
  const key = norm(raw)
  return useTag(n, cls, TINT[key] || TINT[key.replace(/️/g, '')] || '')
}

// badlein Sab emoji mein mein string jo Ho chuka mein-escape HTML ban gaya ikon FA (emoji baghair padanan dibuang)
function html(s) {
  return String(s == null ? '' : s).replace(EMOJI_RE, (tok) => {
    if (!isEmojiToken(tok)) return tok
    if (/^[#*0-9]\uFE0F?\u20E3$/u.test(tok)) return tok[0] === '#' || tok[0] === '*' ? tok[0] : tok[0] // keycap -> angkanya sirf
    if (tok === '🔟') return '10'
    const k = norm(tok)
    const n = data.emoji[k] || data.emoji[k.replace(/‍.*$/u, '')]
    if (!n || !has(n)) return ''
    return useTag(n, 'fi', TINT[k] || '')
  })
}

// delete karein sab emoji se text normal (ke liye konteks baghair HTML)
function strip(s) {
  return String(s == null ? '' : s).replace(EMOJI_RE, (tok) => (isEmojiToken(tok) ? '' : tok)).replace(/[ \t]{2,}/g, ' ')
}

// sisipkan ikon ke liye part text sirf (nahi hai mein mein tag HTML)
function htmlText(h) {
  return String(h).split(/(<[^>]*>)/).map((seg) => (seg.startsWith('<') ? seg : html(seg))).join('')
}

const symbol = (n) => `<symbol id="f-${n}" viewBox="${data.icons[n].vb}"><path d="${data.icons[n].d}"/></symbol>`
const spriteFor = (names) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...new Set(names)].filter(has).map(symbol).join('')}</defs></svg>`

// sisipkan sprite contains sirf ikon jo istemal hota hai mein html (talash karein "#f-naam")
function withSprite(h) {
  const names = [...String(h).matchAll(/href="#f-([a-z0-9-]+)"/g)].map((m) => m[1])
  return names.length ? spriteFor(names) + h : h
}

// ---------------------------------------------------------------- Card game HTML (sonik, chess, slot, wagera)
// Token {{fa:naam}} / {{fa:naam|#warna}} mein HTML ya string JS -> <svg> ikon FA. Emoji jo Remaining mein part HTML
// toh ikon; mein mein <script>/<style> dibuang. Sprite & CSS .fi shamil kiya gaya automatic.
function gameHtml(src) {
  let h = String(src).replace(/\{\{fa:([a-z0-9-]+)(?:\|(#[0-9a-fA-F]{3,8}))?\}\}/g, (m, n, c) => (has(n) ? useTag(n, 'fi', c || '') : ''))
  const parts = h.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/i)
  h = parts
    .map((seg) => (/^<script/i.test(seg) ? seg.replace(EMOJI_RE, (t) => (t.codePointAt(0) >= 0x1f000 || /[\uFE0F\u200D\u20E3]/.test(t) ? '' : t)) : /^<style/i.test(seg) ? seg : htmlText(seg)))
    .join('')
  const names = [...h.matchAll(/href="#f-([a-z0-9-]+)"/g)].map((m) => m[1])
  if (!names.length) return h
  const css = '<style>.fi{width:1em;height:1em;fill:currentColor;flex:none;vertical-align:-.14em}</style>'
  return css + spriteFor(names) + h
}

// ikon category & Tone (naam FA) ke liye Card HTML aur tasveer canvas
const CAT = { info: 'circle-info', group: 'user-group', sticker: 'note-sticky', downloader: 'download', game: 'gamepad', fun: 'masks-theater', tools: 'toolbox', image: 'image', audio: 'headphones', video: 'clapperboard', dokumen: 'file-lines', islam: 'mosque', channel: 'bullhorn', owner: 'crown', rpg: 'shield-halved', ui: 'palette', lainnya: 'layer-group' }
const TONE = { ok: 'check', err: 'xmark', warn: 'exclamation', denied: 'lock', usage: 'question', info: 'info', gold: 'star' }
// ikon bada Tone ke liye header Card
const TONE_FA = { ok: 'circle-check', err: 'circle-xmark', warn: 'triangle-exclamation', denied: 'lock', usage: 'book-open', info: 'circle-info', gold: 'star' }

let P2D
function path2d() {
  if (P2D === undefined) {
    P2D = typeof Path2D !== 'undefined' ? Path2D : null
    if (!P2D) {
      try {
        P2D = require('@napi-rs/canvas').Path2D || null
      } catch {
        P2D = null
      }
    }
  }
  return P2D
}
const cache = {}

// tasveer ikon FA ke canvas, ditaruh beech mein (cx, cy) ke sath chauda/ooncha Max `size`. name = naam FA ya emoji
function draw(g, name, cx, cy, size, color = '#fff') {
  const key = has(name) ? name : nameOf(name)
  const ic = data.icons[key]
  const P = path2d()
  if (!ic || !P) return false
  try {
    const [x, y, w, h] = ic.vb.split(' ').map(Number)
    const p = cache[key] || (cache[key] = new P(ic.d))
    const s = size / Math.max(w, h)
    g.save()
    g.translate(cx - (x + w / 2) * s, cy - (y + h / 2) * s)
    g.scale(s, s)
    g.fillStyle = color
    g.fill(p)
    g.restore()
    return true
  } catch {
    return false
  }
}

module.exports = { gameHtml, nameOf, has, icon, useTag, html, htmlText, strip, spriteFor, withSprite, draw, CAT, TONE, TONE_FA, TINT, data, norm, EMOJI_RE, isEmojiToken, esc }
