// cr: Abdul MD
// lib/haimiyamenu.js — Clean Sequenced Text Menu UI (Abdul MD — Roman Urdu & English)
'use strict'

const SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' }
const sc = (t) => String(t).toLowerCase().replace(/[a-z]/g, (c) => SC[c])
const LINE = '━━━━━━━━━━━━━━━━━━━━━━'

function getCatsLib() {
  try { return require('./categories.js') } catch { return null }
}

function header(o = {}) {
  const botname = o.botname || global.botname || global.namaBot || 'Abdul MD'
  const rows = (arr) => arr.filter(Boolean).map(([k, v]) => `│ ▸ ${k.padEnd(8, ' ')}: ${v}`).join('\n')
  return [
    `╭${LINE}╮`,
    `│  ✦ *${sc(botname)}* ✦`,
    `│  Assalam-o-Alaikum *${o.name || 'Dost'}*!`,
    `│  ${o.ucapan || ucapan()}`,
    `╰${LINE}╯`,
    '',
    `┌──「 🤖 *${sc('bot info')}* 」`,
    rows([
      ['Bot', botname],
      ['Version', o.versi || global.versi || '4.2'],
      ['Mode', o.mode || 'Public'],
      o.total ? ['Commands', `${o.total} Active`] : null,
      ['Owner', o.owner || global.ownername || 'Abdul MD'],
      ['Edition', 'Roman Urdu + English']
    ]),
    `└${LINE}`,
    '',
    `┌──「 👤 *${sc('aap ki info')}* 」`,
    rows([
      ['Naam', o.name || 'User'],
      ['Status', o.status || 'User'],
      ['Limit', o.limit || 'Free'],
      o.daftar ? ['Register', o.daftar] : null
    ]),
    `└${LINE}`,
    o.readmore || ''
  ].join('\n')
}

function section(category, cmds = [], prefix = '.', seqNo = null) {
  const clean = [...new Set((cmds || []).map((c) => String(c || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  if (!clean.length) return ''
  const cats = getCatsLib()
  const icon = cats ? cats.iconOf(category) : iconFor(category)
  const label = cats ? cats.labelOf(category) : String(category).toUpperCase()
  const numTag = seqNo ? `${String(seqNo).padStart(2, '0')}. ` : ''
  const padWidth = clean.length >= 100 ? 3 : 2
  const body = clean.map((c, idx) => `│ ${String(idx + 1).padStart(padWidth, '0')}. ${prefix}${c}`).join('\n')
  return `╭───「 ${numTag}${icon} *${sc(label)} ᴍᴇɴᴜ* (${clean.length}) 」\n${body}\n╰──────────────────────`
}

function categories(cats = [], prefix = '.', counts = null) {
  const catsLib = getCatsLib()
  const ordered = catsLib ? catsLib.sortCats(cats) : [...cats].sort()
  const lines = [`│ 00. 📖 ${prefix}menu all — Tamam Commands (Sequence Mein)`]
  ordered.forEach((c, idx) => {
    const no = String(idx + 1).padStart(2, '0')
    const icon = catsLib ? catsLib.iconOf(c) : iconFor(c)
    const label = catsLib ? catsLib.labelOf(c) : String(c).toUpperCase()
    const cnt = counts && counts[c] ? ` (${counts[c]})` : ''
    lines.push(`│ ${no}. ${icon} ${prefix}menu ${c} — ${label}${cnt}`)
  })
  return `╭───「 *${sc('menu categories')}* (${ordered.length}) 」\n${lines.join('\n')}\n╰──────────────────────`
}

const EXTRA = { converter: '🔁', information: '📋', info: 'ℹ️', linode: '☁️', vps: '🖧', other: '🎲', survival: '🏕️', system: '⚙️', random: '🎲', main: '🏠', menfess: '💌', clan: '🛡️', crypto: '🪙', economy: '💰', github: '🐙', freefire: '🔥', genshin: '🌌', minecraft: '⛏️', mobilelegends: '🗡️', catur: '♟️', blackjack: '🃏', ceme: '🎴', gaple: '🁢', ludo: '🎲', monopoli: '🎩', mafia: '🕶️', ninja: '🥷', esport: '🏆', kampus: '🎓', koboy: '🤠', canvas: '🖌️', ephoto: '🌈', jpm: '📣', gacha: '🎰', dam: '⚫', bajaklaut: '🏴‍☠️', rich: '✨', islam: '🕌', tools: '🧰', fun: '🎉', movies: '🍿', shayari: '🥀', study: '📚', lifestyle: '💪' }
const POOL = ['🌟', '🔔', '🧩', '🚀', '🎯', '🪄', '🧿', '🦋', '🌙', '🍀', '🎈', '🪐', '🎁', '✨']

function iconFor(cat, taken = new Set()) {
  let meta = ''
  try { meta = require('./categories.js').known(cat) ? require('./categories.js').iconOf(cat) : '' } catch {}
  const key = String(cat).toLowerCase()
  let ic = meta || EXTRA[key] || EXTRA[Object.keys(EXTRA).find((k) => key.includes(k)) || ''] || ''
  if (!ic || taken.has(ic)) {
    let h = 0
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    ic = ''
    for (let i = 0; i < POOL.length; i++) {
      const c = POOL[(h + i) % POOL.length]
      if (!taken.has(c)) { ic = c; break }
    }
    ic = ic || '✨'
  }
  taken.add(ic)
  return ic
}

const ucapan = () => {
  const h = parseInt(new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', hour12: false }), 10)
  return h < 5 ? '🌙 Shab Bakhair' : h < 12 ? '🌅 Subah Bakhair' : h < 17 ? '☀️ Din Bakhair' : h < 20 ? '🌤️ Shaam Bakhair' : '🌙 Shab Bakhair'
}

const footer = () => `© ${global.botname || 'Abdul MD'} • Roman Urdu & English Edition`

module.exports = { iconFor, sc, header, section, categories, ucapan, footer }
