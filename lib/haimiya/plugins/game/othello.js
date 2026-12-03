// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * OTHELLO / Reversi 8x8, 1 Opponent 1 Group mein. Display: Card rich HTML (fallback Text).
 * Black ⚫ Road duluan (penantang), White ⚪ (jo ditantang).
 *
 * Command: .othello @user (ya Message par reply karein) · .othelloterima · .othellotolak · .othellolangkah <d3>
 *           .othelloboard · .othellohint · .othelloskor · .othellomenyerah · .othellodraw · .othellotimer <menit>
 * (penulisan ke sath Sign hubung, mis. .othello-langkah, bhi recognized; .othello d3 nahi used — use karein step)
 */

'use strict'

const GC = require('../../lib/gamecard.cjs')
const { esc } = GC

const FILES = 'abcdefgh'
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
const SIDES = ['Hitam ⚫', 'Putih ⚪']
const PENDING_MS = 5 * 60 * 1000
const DEFAULT_LIMIT = 30 * 60 * 1000

const games = new Map() // chat -> game

// ───────────────────────── qawaneen ─────────────────────────
const inb = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8
const sqOf = (t) => {
  const m = /^([a-h])([1-8])$/i.exec(String(t || '').trim())
  return m ? { x: FILES.indexOf(m[1].toLowerCase()), y: parseInt(m[2], 10) - 1 } : null
}

function init() {
  const b = Array.from({ length: 8 }, () => Array(8).fill(-1))
  b[3][3] = 1; b[4][4] = 1; b[3][4] = 0; b[4][3] = 0 // d4,e5 White; e4,d5 Black
  return { b }
}

// Piece jo terbalik agar `side` taruh mein (x,y)
function flips(b, x, y, side) {
  if (!inb(x, y) || b[y][x] !== -1) return []
  const out = []
  for (const [dx, dy] of DIRS) {
    const line = []
    let cx = x + dx, cy = y + dy
    while (inb(cx, cy) && b[cy][cx] === 1 - side) { line.push([cx, cy]); cx += dx; cy += dy }
    if (line.length && inb(cx, cy) && b[cy][cx] === side) out.push(...line)
  }
  return out
}

function legal(b, side) {
  const out = []
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (flips(b, x, y, side).length) out.push(FILES[x] + (y + 1))
  return out
}

function score(b) {
  let a = 0, z = 0
  for (const r of b) for (const c of r) { if (c === 0) a++; else if (c === 1) z++ }
  return [a, z]
}

// returning { err } | { flipped, msg?, next?, end?: { jeetne wala, reason }, last }
function move(st, side, coord) {
  const t = sqOf(coord)
  if (!t) return { err: 'Format step: Box Destination, example d3.' }
  const f = flips(st.b, t.x, t.y, side)
  if (!f.length) return { err: `Step ${String(coord).toLowerCase()} ghalat hai (zaroori hai flip Min 1 Piece Opponent). Koshish karein .othellohint.` }
  st.b[t.y][t.x] = side
  for (const [x, y] of f) st.b[y][x] = side
  st.last = { x: t.x, y: t.y }
  const foe = 1 - side
  const [a, z] = score(st.b)
  const base = { flipped: f.length, last: st.last }
  let msg = `🔄 ${f.length} Piece terbalik.`
  let next = foe
  if (!legal(st.b, foe).length) {
    if (!legal(st.b, side).length) {
      return { ...base, end: { winner: a === z ? -1 : a > z ? 0 : 1, reason: `Board buntu. Score end ⚫ ${a} - ${z} ⚪.` } }
    }
    next = side
    msg += '\n⏭️ Opponent ke paas nahi hai step, Turn dilewati — Road dobara.'
  }
  if (a + z === 64) return { ...base, end: { winner: a === z ? -1 : a > z ? 0 : 1, reason: `Board bhara hua. Score end ⚫ ${a} - ${z} ⚪.` } }
  return { ...base, msg, next }
}

// text Board (fallback)
function renderText(st) {
  const rows = []
  for (let y = 7; y >= 0; y--) {
    let r = String(y + 1) + ' '
    for (let x = 0; x < 8; x++) r += st.b[y][x] === 0 ? '⚫' : st.b[y][x] === 1 ? '⚪' : '🟩'
    rows.push(r)
  }
  rows.push('   ' + FILES.split('').join('  '))
  const [a, z] = score(st.b)
  return rows.join('\n') + `\n⚫ Black: ${a} • ⚪ White: ${z}`
}

// ───────────────────────── util ─────────────────────────
const now = () => Date.now()
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const idOf = (jid) => String(jid || '').split('@')[0].split(':')[0]
const tag = (jid) => '@' + idOf(jid)
const timeLeft = (ms) => {
  const s = Math.ceil(ms / 1000)
  if (s < 60) return `${s} second`
  const mm = Math.floor(s / 60)
  return mm < 60 ? `${mm} minute ${s % 60} second` : `${Math.floor(mm / 60)} jam ${mm % 60} minute`
}

function targetOf(m, args) {
  const men = m.mentionedJid
  if (Array.isArray(men) && men[0]) return men[0]
  const q = m.quoted && m.quoted.sender
  if (q) return q
  const nr = (args || []).map((a) => String(a).replace(/[^0-9]/g, '')).find((a) => a.length >= 8 && a.length <= 16)
  return nr ? nr + '@s.whatsapp.net' : null
}

// ───────────────────────── Display ─────────────────────────
const CSS = String.raw`
.ot-top{position:relative;z-index:2;display:flex;gap:8px;margin-bottom:10px;}
.ot-pl{flex:1;min-width:0;display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:11px;padding:7px 9px;}
.ot-pl.turn{border-color:var(--acc);background:linear-gradient(90deg,rgba(245,158,11,.2),var(--card));}
.ot-pl .nm{min-width:0;flex:1;font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.ot-pl .sc{flex:none;font-size:18px;font-weight:900;color:var(--acc);}
.dsc{flex:none;width:18px;height:18px;border-radius:50%;}
.dsc.k{background:radial-gradient(circle at 35% 30%,#555,#050505);border:1px solid #777;}
.dsc.w{background:radial-gradient(circle at 35% 30%,#fff,#c9cdd6);border:1px solid #fff;}
.ot-wrap{position:relative;z-index:2;display:grid;grid-template-columns:14px 1fr;grid-template-rows:1fr 14px;gap:2px;}
.ot-rk{display:flex;flex-direction:column-reverse;justify-content:space-around;font-size:9px;font-weight:800;color:var(--soft);text-align:center;}
.ot-fl{display:flex;justify-content:space-around;font-size:9px;font-weight:800;color:var(--soft);grid-column:2;}
.ot-bd{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);gap:2px;padding:3px;border-radius:9px;background:#0a3d22;border:2px solid #1f6b3b;}
.sq{aspect-ratio:1;background:#14803f;border-radius:3px;position:relative;display:flex;align-items:center;justify-content:center;}
.sq.last{box-shadow:inset 0 0 0 2px #fbbf24;}
.d{width:80%;height:80%;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,.5);}
.d.k{background:radial-gradient(circle at 35% 30%,#555,#050505);}
.d.w{background:radial-gradient(circle at 35% 30%,#fff,#c9cdd6);}
.sq.lg::after{content:"";width:28%;height:28%;border-radius:50%;background:rgba(251,191,36,.85);}
.ot-ev{position:relative;z-index:2;margin-top:10px;text-align:center;font-size:12px;font-weight:800;line-height:1.4;}
`
const FR = (sub, body, icon = '⚫') => GC.frame(sub, body, { title: 'OTHELLO', icon, css: CSS })

function boardHtml(g, { marks = true } = {}) {
  const st = g.st
  const lg = marks && g.on ? new Set(legal(st.b, g.turn)) : new Set()
  let cells = ''
  for (let y = 7; y >= 0; y--) {
    for (let x = 0; x < 8; x++) {
      const v = st.b[y][x]
      const cls = ['sq']
      if (st.last && st.last.x === x && st.last.y === y) cls.push('last')
      if (lg.has(FILES[x] + (y + 1))) cls.push('lg')
      cells += `<div class="${cls.join(' ')}">${v === -1 ? '' : `<div class="d ${v === 0 ? 'k' : 'w'}"></div>`}</div>`
    }
  }
  const ranks = Array.from({ length: 8 }, (_, i) => `<span>${i + 1}</span>`).join('')
  const files = FILES.split('').map((c) => `<span>${c}</span>`).join('')
  return `<div class="ot-wrap"><div class="ot-rk">${ranks}</div><div class="ot-bd">${cells}</div><div class="ot-fl">${files}</div></div>`
}

function topHtml(g) {
  const [a, z] = score(g.st.b)
  const one = (i, sc, cls) => `<div class="ot-pl${g.on && g.turn === i ? ' turn' : ''}"><span class="dsc ${cls}"></span><div class="nm">${esc(g.names[i])}</div><div class="sc">${sc}</div></div>`
  return `<div class="ot-top">${one(0, a, 'k')}${one(1, z, 'w')}</div>`
}

function gameCard(g, note) {
  const left = timeLeft(Math.max(0, g.limit - (now() - g.last)))
  return FR(`${g.names[0]} vs ${g.names[1]}`, `${topHtml(g)}${boardHtml(g)}
 <div class="ot-ev">${note ? esc(note).replace(/\n/g, '<br>') + '<br>' : ''}Giliran: ${esc(g.names[g.turn])} (${SIDES[g.turn]}) · Remaining ${left}</div>
 <div class="hint"><code>.othellolangkah &lt;d3&gt;</code> · dot Yellow = step legal</div>`)
}

function challengeCard(g) {
  return FR('Tantangan!', `<div class="win" style="padding-top:10px"><div class="tr">⚔️</div><div class="wn" style="font-size:16px">${esc(g.names[0])} <span class="muted">menantang</span> ${esc(g.names[1])}</div></div>
 <div class="hint">${esc(g.names[1])}: <code>.othelloterima</code> ya <code>.othellotolak</code><div class="muted" style="margin-top:4px">Expired 5 minute</div></div>`, '⚔️')
}

function endCard(g, winner, reason) {
  const head = winner === -1 ? 'SERI' : `${g.names[winner]} Jeet gaye!`
  return FR('Game Finished', `<div class="win"><div class="tr">${winner === -1 ? '🤝' : '🏆'}</div><div class="wn">${esc(head)}</div><div class="muted" style="margin-top:4px">${esc(reason)}</div></div>
 ${topHtml(g)}${boardHtml(g, { marks: false })}
 <div class="hint">Main dobara? <code>.othello @user</code></div>`, winner === -1 ? '🤝' : '🏆')
}

async function emit(sock, chat, html, title, fallback, mentions = []) {
  if (await GC.sendCard(sock, chat, html, title)) return true
  try { await sock.sendMessage(chat, { text: fallback, mentions }) } catch (e) { console.error('[OTHELLO] nakaam bhejein:', e.message) }
  return false
}

function boardText(g) {
  return `⚫ *OTHELLO*\n${tag(g.p[0])} (${SIDES[0]}) vs ${tag(g.p[1])} (${SIDES[1]})\n\n${renderText(g.st)}\n\n` +
    `Giliran: ${tag(g.p[g.turn])} (${SIDES[g.turn]})\nStep: *.othellolangkah d3* • Remaining waqt ${timeLeft(Math.max(0, g.limit - (now() - g.last)))}`
}

// ───────────────────────── timer Turn ─────────────────────────
function armTimer(g, sock) {
  clearTimeout(g.timer)
  if (!g.on) return
  const token = ++g.token
  g.timer = setTimeout(() => {
    if (!g.on || g.token !== token || games.get(g.chat) !== g) return
    const loser = g.turn
    finish(sock, g, 1 - loser, `⏰ ${g.names[loser]} kehabisan waqt (${timeLeft(g.limit)} per step).`).catch((e) => console.error('[OTHELLO] timeout:', e))
  }, g.limit)
  if (g.timer.unref) g.timer.unref()
}

async function finish(sock, g, winner, reason) {
  clearTimeout(g.timer)
  g.on = false
  games.delete(g.chat)
  const head = winner === -1 ? '🤝 *Othello* ended SERI' : `🏆 *Othello* — Winner: ${tag(g.p[winner])} (${SIDES[winner]})`
  return emit(sock, g.chat, endCard(g, winner, reason), 'Othello · Complete', `${head}\n${reason}\n\n${renderText(g.st)}`, g.p)
}

// ───────────────────────── handler ─────────────────────────
const HELP = `⚫ *OTHELLO*\n\n` +
  `Othello (Reversi) 8x8.\n• Taruh Piece mein Box khali jo mengapit Piece Opponent (straight/diagonal) → Piece terapit terbalik toh warnamu.\n• Nahi maujood hai step → Turn automatic dilewati.\n• Jeet gaye: Piece Most waqt Board bhara hua/buntu.\n\n` +
  `*Command*\n• .othello @user — tantang Player (ya reply karein pesannya)\n• .othelloterima / .othellotolak\n• .othellolangkah d3\n• .othelloboard — dekhein Board\n• .othellohint — list step legal\n• .othelloskor — Score abhi\n• .othellomenyerah • .othellodraw (seri)\n• .othellotimer <minute 1-120>`

const ALIAS = { buat: 'create', create: 'create', terima: 'accept', tolak: 'reject karein', board: 'board', papan: 'board', langkah: 'step', move: 'step',
  menyerah: 'Surrender', draw: 'draw', seri: 'draw', timer: 'timer', hint: 'hint', skor: 'Score', help: 'help', menu: 'help' }

const handler = async (m, { KUREZA, Reply, command, args }) => {
  if (!m.isGroup) return Reply('⚫ Othello sirf sakta played Group mein.')
  const sock = KUREZA
  const chat = m.chat
  const sender = m.sender
  const cmd = String(command).toLowerCase().replace(/-/g, '')
  const raw = cmd === 'othello' ? '' : cmd.replace(/^othello/, '')
  const sub = cmd === 'othello' ? 'create' : (ALIAS[raw] || 'help')
  const rest = [...args]
  let g = games.get(chat)

  if (sub === 'help') return Reply(HELP)

  // Expired challenge
  if (g && !g.on && now() - g.at > PENDING_MS) { games.delete(chat); g = null }

  const idx = (jid) => (g ? g.p.indexOf(jid) : -1)

  if (sub === 'create') {
    if (g) return Reply(g.on ? 'Pehle se maujood hai Game Othello is Group mein. Dekhein ke sath *.othelloboard*.' : 'Abhi bhi maujood hai challenge Othello jo waiting Answer.')
    const foe = targetOf(m, rest)
    if (!foe) return Reply('Tantang koi shakhs is tareeqe se: *.othello @user* (ya reply karein pesannya).\nGuide: *.othellohelp*')
    if (idOf(foe) === idOf(sender)) return Reply('Nahi kar sakte menantang diri khud.')
    if (sock.user && (idOf(foe) === idOf(sock.user.id) || idOf(foe) === idOf(sock.user.jid))) return Reply('Bot nahi shamil hon playing 😅')
    const foeName = (m.quoted && m.quoted.sender === foe && (m.quoted.pushName || m.quoted.name)) || ('+' + idOf(foe))
    g = { chat, p: [sender, foe], names: [m.pushName || 'Player 1', foeName], on: false, at: now(), st: null, turn: 0, n: 0, limit: DEFAULT_LIMIT, last: now(), draw: null, timer: null, token: 0 }
    g.st = init() // ke liye Card challenge
    games.set(chat, g)
    return emit(sock, chat, challengeCard(g), 'Othello · Challenge',
      `⚫ ${tag(sender)} menantang ${tag(foe)} main *Othello*!\n${tag(foe)}, type karein *.othelloterima* ke liye setuju ya *.othellotolak* ke liye rejected (Expired 5 minute).`, g.p)
  }

  if (sub === 'terima') {
    if (!g) return Reply('Maujood nahi hai challenge Othello. Ke liye ke sath *.othello @user*.')
    if (g.on) return Reply('Game ho chuka walking.')
    if (idOf(sender) !== idOf(g.p[1])) return Reply('Sirf log jo ditantang jo sakta received.')
    g.p[1] = sender
    if (m.pushName) g.names[1] = m.pushName
    g.on = true; g.st = init(); g.turn = 0; g.last = now()
    armTimer(g, sock)
    return emit(sock, chat, gameCard(g, 'Challenge received!'), 'Othello · Board', `✅ Challenge received!\n\n${boardText(g)}`, g.p)
  }

  if (sub === 'tolak') {
    if (!g) return Reply('Maujood nahi hai challenge.')
    if (g.on) return Reply('Game ho chuka walking. Use karein *.othellomenyerah* agar chahte hain stop.')
    if (idx(sender) < 0 && idOf(sender) !== idOf(g.p[1])) return Reply('Aap nahi Participant challenge ye.')
    games.delete(chat)
    return sock.sendMessage(chat, { text: `❌ Challenge Othello cancelled ki taraf se ${tag(sender)}.`, mentions: [sender] })
  }

  if (!g || !g.on) return Reply('Abhi maujood nahi hai Game Othello jo walking.')

  if (sub === 'board') return emit(sock, chat, gameCard(g), 'Othello · Board', boardText(g), g.p)

  const me = idx(sender)
  if (me < 0) return Reply('Aap nahi Player mein Game ye.')

  if (sub === 'skor') {
    const [a, z] = score(g.st.b)
    return Reply(`📊 Score Othello: ⚫ ${a} - ${z} ⚪`)
  }

  if (sub === 'hint') {
    if (me !== g.turn) return Reply('Hint sirf ke liye Player jo ho raha Turn.')
    return Reply(`💡 Step legal: ${legal(g.st.b, me).join(', ')}`)
  }

  if (sub === 'menyerah') return finish(sock, g, 1 - me, `🏳️ ${g.names[me]} menyerah.`)

  if (sub === 'draw') {
    if (g.draw === null || g.draw === me) {
      g.draw = me
      return sock.sendMessage(chat, { text: `🤝 ${tag(sender)} menawarkan seri. ${tag(g.p[1 - me])} type karein *.othellodraw* ke liye received.`, mentions: g.p })
    }
    return finish(sock, g, -1, '🤝 Doosra Player sepakat seri.')
  }

  if (sub === 'timer') {
    const min = parseInt(String(rest[0] || '').replace(/[^0-9-]/g, ''), 10)
    if (!Number.isFinite(min)) return Reply(`⏱️ Limit waqt: ${timeLeft(g.limit)} per step.\nRemaining Turn ye: ${timeLeft(Math.max(0, g.limit - (now() - g.last)))}\nChange karein: *.othellotimer <minute 1-120>*`)
    g.limit = clamp(min, 1, 120) * 60000
    g.last = now()
    armTimer(g, sock)
    return Reply(`⏱️ Limit waqt tabdeel kiya gaya: ${timeLeft(g.limit)} per step.`)
  }

  if (sub === 'langkah') {
    if (me !== g.turn) return Reply(`Abhi Turn ${tag(g.p[g.turn])}.`)
    if (!rest.length) return Reply('Format: *.othellolangkah d3*')
    const r = move(g.st, me, rest[0])
    if (r.err) return Reply('❌ ' + r.err)
    g.n++; g.last = now(); g.draw = null
    if (r.end) return finish(sock, g, r.end.winner, r.end.reason)
    g.turn = r.next
    armTimer(g, sock)
    return emit(sock, chat, gameCard(g, `${g.names[me]} → ${String(rest[0]).toLowerCase()}\n${r.msg}`), 'Othello · Board',
      `${r.msg}\n\n${boardText(g)}`, g.p)
  }

  return Reply(HELP)
}

handler.command = [
  'othello', 'othelloterima', 'othellotolak', 'othellolangkah', 'othelloboard', 'othellohint', 'othelloskor', 'othellomenyerah', 'othellodraw', 'othellotimer', 'othellohelp',
  'othello-terima', 'othello-tolak', 'othello-langkah', 'othello-board', 'othello-hint', 'othello-skor', 'othello-menyerah', 'othello-draw', 'othello-timer', 'othello-help'
]
handler.help = ['othello']
handler.tags = ['game']

handler._internals = { init, flips, legal, score, move, games, boardHtml, gameCard }

module.exports = handler
