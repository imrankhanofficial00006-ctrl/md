// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * UNDERCOVER (3-12 Player) Group mein, Card rich HTML. Tamam Player sakta Word ke zariye chat Private.
 * Warga sakta Word A, undercover sakta Word B (milta julta). Bergiliran de raha hai 1 Hint, phir voting.
 * Warga Win agar tamam undercover tersingkir; undercover Win agar Remaining <= 2 pemain.
 *
 * Perintah: .undercover  .undercoverjoin  .undercoverstart  .undercoverhint <kata>
 *           .undercovervote <nomor>  .undercoverword  .undercoverstatus  .undercoverstop  .undercoverhelp
 */

'use strict'

const GC = require('../../lib/gamecard.cjs')

const MIN_PLAYERS = 3
const MAX_PLAYERS = 12
const IDLE_MS = 30 * 60 * 1000

const WORDS = [
  ['Kopi', 'Teh'], ['Bakso', 'Mie Ayam'], ['Motor', 'Sepeda'], ['Sepatu', 'Sandal'], ['Pantai', 'Kolam Renang'],
  ['Dokter', 'Perawat'], ['Guru', 'Dosen'], ['Nasi Goreng', 'Mie Goreng'], ['WhatsApp', 'Telegram'], ['Mobil', 'Bus'],
  ['Kucing', 'Harimau'], ['Pisang', 'Mangga'], ['Hujan', 'Embun'], ['Sungai', 'Danau'], ['Gitar', 'Ukulele'],
  ['Pesawat', 'Helikopter'], ['Sekolah', 'Kampus'], ['Susu', 'Yogurt'], ['Es Krim', 'Es Batu'], ['Kursi', 'Sofa'],
  ['Handphone', 'Tablet'], ['Rendang', 'Semur'], ['Batik', 'Songket'], ['Gunung', 'Bukit'], ['Roti', 'Kue'],
  ['Polisi', 'Satpam'], ['Pizza', 'Burger'], ['Sabun', 'Shampoo'], ['Kamera', 'Cermin'], ['Bioskop', 'Teater'],
  ['Ayam', 'Bebek'], ['Jam Tangan', 'Gelang'], ['Laptop', 'Komputer'], ['Payung', 'Jas Hujan'], ['Apel', 'Jeruk']
]

const roleCount = (n) => (n >= 7 ? 2 : 1)

const games = new Map() // chat -> game

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const tag = (p) => `@${String(p.id).split('@')[0].split(':')[0]}`
const alive = (g) => g.players.filter((p) => p.alive)

// ───────────────────────── Display ─────────────────────────
const CSS = String.raw`
.no{flex:none;width:22px;height:22px;border-radius:50%;background:var(--card2);border:1px solid var(--line);font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;color:var(--soft);}
.p.dead{opacity:.45;}
.p.dead .nm{text-decoration:line-through;}
.hn{flex:none;max-width:48%;font-size:12px;font-weight:900;color:#fbbf24;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.vt{flex:none;font-size:12px;font-weight:900;color:var(--acc);}
.word{position:relative;z-index:2;text-align:center;margin:8px 0;padding:22px 10px;border-radius:14px;background:radial-gradient(ellipse at center,#312e81 0%,#1e1b4b 75%);border:1px solid #4338ca;}
.word .lb{font-size:11px;color:#c7d2fe;letter-spacing:1.5px;font-weight:800;}
.word .wd{font-size:30px;font-weight:900;margin-top:6px;color:#fff;}
.ph{position:relative;z-index:2;display:flex;gap:6px;margin-bottom:8px;}
.ph .pill{background:var(--card);}
.ph .pill.on{background:var(--acc);color:#1a1200;border-color:var(--acc);}
.role{font-size:10px;font-weight:900;border-radius:20px;padding:2px 7px;margin-left:6px;}
.role.u{background:#ef4444;color:#fff;}.role.w{background:#22c55e;color:#04130a;}
`
const OPT = { title: 'UNDERCOVER', icon: '🕵️', css: CSS }

const phaseBar = (g) => `<div class="ph"><span class="pill${g.phase === 'hint' ? ' on' : ''}">💬 Hint</span><span class="pill${g.phase === 'vote' ? ' on' : ''}">🗳️ Voting</span><span class="pill">Round ${g.round}</span></div>`

function playersRows(g, { hints = false, votes = false, reveal = false } = {}) {
  const tally = {}
  if (votes) for (const t of Object.values(g.votes)) tally[t] = (tally[t] || 0) + 1
  return `<div class="pl">${g.players.map((p, i) => {
    const turn = g.phase === 'hint' && g.state === 'playing' && p.alive && i === g.turn
    const h = hints ? g.hints.find((x) => x.id === p.id) : null
    const role = reveal ? `<span class="role ${p.under ? 'u' : 'w'}">${p.under ? 'UNDERCOVER' : 'WARGA'}</span>` : ''
    const right = h ? `<div class="hn">${GC.esc(h.text)}</div>` : reveal ? `<div class="hn">${GC.esc(p.word)}</div>` : votes && tally[i] ? `<div class="vt">${tally[i]} suara</div>` : ''
    return `<div class="p${turn ? ' me' : ''}${p.alive ? '' : ' dead'}"><div class="no">${i + 1}</div><div class="nm">${GC.esc(p.name)}${turn ? '<span class="tg">TURN</span>' : ''}${role}${!p.alive && !reveal ? ' ☠️' : ''}</div>${right}</div>`
  }).join('')}</div>`
}

function lobbyHtml(g, note) {
  const body = `${GC.logHtml(note)}
 <div class="felt"><div class="info"><div class="pill">👥 ${g.players.length} / ${MAX_PLAYERS} Player</div><div class="pill">Min. ${MIN_PLAYERS} Player</div><div class="pill">🕵️ ${roleCount(Math.max(g.players.length, MIN_PLAYERS))} undercover</div></div></div>
 <div class="pl">${g.players.map((p, i) => `<div class="p${p.id === g.host ? ' me' : ''}"><div class="no">${i + 1}</div><div class="nm">${GC.esc(p.name)}${p.id === g.host ? '<span class="tg">HOST</span>' : ''}</div></div>`).join('')}</div>
 <div class="hint"><code>.undercoverjoin</code> join karein · <code>.undercoverstart</code> shuru karein (host)</div>`
  return GC.frame('Lobby Open', body, OPT)
}

function roundHtml(g, log) {
  const body = `${phaseBar(g)}${GC.logHtml(log)}${playersRows(g, { hints: true })}
 <div class="hint">${g.phase === 'hint' ? `Turn <b>${GC.esc(g.players[g.turn].name)}</b> · <code>.undercoverhint &lt;Word&gt;</code>` : 'Chunein jo sab se mencurigakan · <code>.undercovervote &lt;number&gt;</code>'}</div>`
  return GC.frame(`${alive(g).length} Player Alive`, body, OPT)
}

function voteHtml(g, log) {
  const voted = Object.keys(g.votes).length
  const body = `${phaseBar(g)}${GC.logHtml(log)}${playersRows(g, { hints: true })}
 <div class="hint">Voting: ${voted}/${alive(g).length} · <code>.undercovervote &lt;number&gt;</code></div>`
  return GC.frame('Saatnya voting', body, OPT)
}

function resultHtml(g, log) {
  const body = `${GC.logHtml(log)}${playersRows(g, { votes: true })}`
  return GC.frame(`Nateeja voting Round ${g.round}`, body, OPT)
}

function endHtml(g, winner) {
  const body = `<div class="win"><div class="tr">${winner === 'under' ? '🕵️' : '🎉'}</div><div class="wn">${winner === 'under' ? 'UNDERCOVER WIN' : 'WARGA WIN'}</div></div>
 <div class="ph" style="justify-content:center"><span class="pill">Warga: <b>${GC.esc(g.words[0])}</b></span><span class="pill">Undercover: <b>${GC.esc(g.words[1])}</b></span></div>
 ${playersRows(g, { reveal: true })}
 <div class="hint">Main dobara? type karein <code>.undercover</code></div>`
  return GC.frame('Game Finished', body, OPT)
}

function wordHtml(p) {
  const body = `<div class="word"><div class="lb">WORD RAHASIAMU</div><div class="wd">${GC.esc(p.word)}</div></div>
 <div class="hint">Mat beritahu kaun pun!<br><span class="muted">Dein Hint Group mein waqt gilirannya: </span><code>.undercoverhint &lt;Word&gt;</code></div>`
  return GC.frame(`Ke liye ${p.name}`, body, OPT)
}

const listText = (g) => g.players.map((p, i) => `${i + 1}. ${p.name}${p.alive ? '' : ' ☠️'}`).join('\n')

// ───────────────────────── bhejein ─────────────────────────
async function say(g, text, extra = []) {
  const mentions = [...new Set([...g.players.map((p) => p.id), ...extra])]
  try { await g.sock.sendMessage(g.chat, { text, mentions }) } catch (e) { console.error('[UNDERCOVER] nakaam bhejein:', e.message) }
}

// bhejein Card Group mein, Reserve text agar nakaam
async function card(g, html, title, fallback, extra = []) {
  const ok = await GC.sendCard(g.sock, g.chat, html, title)
  if (!ok) await say(g, fallback, extra)
  return ok
}

function touch(g) {
  clearTimeout(g.idle)
  g.idle = setTimeout(() => {
    if (games.get(g.chat) === g) {
      games.delete(g.chat)
      g.sock.sendMessage(g.chat, { text: '⌛ Undercover stopped kyunke purana nahi maujood hai Activity.' }).catch(() => {})
    }
  }, IDLE_MS)
  if (g.idle.unref) g.idle.unref()
}

function finish(g) { clearTimeout(g.idle); g.state = 'done'; games.delete(g.chat) }

const HELP = `🕵️ *UNDERCOVER*\n\n*.undercover* — banayein Game (${MIN_PLAYERS}-${MAX_PLAYERS} Player)\n*.undercoverjoin* — join ho gaya\n*.undercoverstart* — shuru karein (host)\n*.undercoverhint <kata>* — dein Hint waqt gilirannya (Max 3 Word)\n*.undercovervote <number>* — voting\n*.undercoverword* — bhejein repeat katamu ke zariye chat Private\n*.undercoverstatus* — status & Hint\n*.undercoverstop* — stop karein (host/admin/owner)\n\nTamam sakta hai Word ke zariye chat Private. Mayoritas sakta hai Word jo sama, lekin maujood hai 1-2 *undercover* ke sath Word jo MILTA JULTA. Dein Hint baghair mentioning katamu seedha, phir vote kaun jo sab se mencurigakan. Mat pahunch gaya ketahuan agar aap undercover!`

async function isGroupAdmin(sock, m) {
  try {
    const meta = await sock.groupMetadata(m.chat)
    const n = (id) => String(id || '').split('@')[0].split(':')[0]
    return (meta.participants || []).some((p) => p.admin && [p.id, p.jid, p.lid].some((x) => x && n(x) === n(m.sender)))
  } catch { return false }
}

// ───────────────────────── alur ─────────────────────────
const nextSpeaker = (g) => {
  for (let i = g.turn; i < g.players.length; i++) if (g.players[i].alive) { g.turn = i; return i }
  return -1
}

async function startRound(g, note) {
  g.phase = 'hint'; g.turn = 0; g.hints = []; g.votes = {}
  const i = nextSpeaker(g)
  const p = g.players[i]
  await card(g, roundHtml(g, note || `Round ${g.round} started`), 'Undercover · Round',
    `${note ? note + '\n\n' : ''}🔁 *Round ${g.round}* — Player Alive:\n${listText(g)}\n\nTurn de raha hai Hint: ${tag(p)} → *.undercoverhint <kata>*`, [p.id])
  await say(g, `👉 Turn Hint ${tag(p)}`, [p.id])
}

async function endGame(g, winner) {
  finish(g)
  const [a, b] = g.words
  await card(g, endHtml(g, winner), 'Undercover · Complete',
    `🏁 *Undercover khatam!* ${winner === 'under' ? '🕵️ UNDERCOVER Win!' : '🎉 WARGA Win!'}\nWord warga: *${a}* • Word undercover: *${b}*\n\n${g.players.map((p) => `${p.under ? '🕵️' : '👤'} ${p.name} (${p.word})${p.alive ? '' : ' ☠️'}`).join('\n')}`)
}

async function resolveVote(g) {
  const c = {}
  for (const t of Object.values(g.votes)) c[t] = (c[t] || 0) + 1
  const top = Math.max(0, ...Object.values(c))
  const lead = Object.entries(c).filter(([, n]) => n === top).map(([t]) => +t)
  const tally = Object.entries(c).map(([t, n]) => `${g.players[t].name}: ${n}`).join('\n')
  if (lead.length !== 1) {
    await card(g, resultHtml(g, 'Result voting: SERI! Maujood nahi hai jo tersingkir.'), 'Undercover · Result', `⚖️ *Nateeja voting*\n${tally}\n\nSeri! Nahi maujood hai jo tersingkir.`)
    g.round++
    return startRound(g)
  }
  const out = g.players[lead[0]]
  out.alive = false
  const msg = `${out.name} tersingkir — dia ${out.under ? 'UNDERCOVER 🕵️' : 'warga 👤'} (kata: ${out.word}).`
  await card(g, resultHtml(g, msg), 'Undercover · Result', `⚖️ *Nateeja voting*\n${tally}\n\n${msg}`)
  if (!g.players.some((p) => p.alive && p.under)) return endGame(g, 'civil')
  if (alive(g).length <= 2) return endGame(g, 'under')
  g.round++
  return startRound(g)
}

async function dmWord(g, p) {
  try {
    if (await GC.sendCard(g.sock, p.id, wordHtml(p), 'Undercover · Katamu')) return true
    await g.sock.sendMessage(p.id, { text: `🕵️ *Undercover* — katamu: *${p.word}*\nMat beritahu kaun pun! Dein Hint Group mein waqt gilirannya.` })
    return true
  } catch { return false }
}

// ───────────────────────── handler ─────────────────────────
const handler = async (m, { KUREZA, Reply, command, args, isCreator }) => {
  const sock = KUREZA
  const cmd = String(command).toLowerCase()
  const sub = cmd === 'undercover' ? 'create' : cmd.replace(/^undercover/, '')
  const name = m.pushName || 'Player'

  // katamu: ijazat se chat Private
  if (sub === 'word') {
    const entry = [...games.values()].find((gg) => gg.state === 'playing' && gg.players.some((p) => p.id === m.sender))
    if (!entry) return Reply('Aap nahi ho raha shamil hon Game Undercover.')
    const me = entry.players.find((p) => p.id === m.sender)
    if (!m.isGroup) {
      if (await GC.sendCard(sock, m.chat, wordHtml(me), 'Undercover · Katamu')) return
    }
    return Reply(`🕵️ Katamu: *${me.word}*`)
  }

  if (!m.isGroup) return Reply('🕵️ Undercover sirf sakta played Group mein (siwaye *.undercoverword* chat mein Private).')
  if (sub === 'help' || sub === 'menu') return Reply(HELP)

  let g = games.get(m.chat)

  if (sub === 'create') {
    if (g) return Reply(g.state === 'lobby' ? `🕵️ Ho chuka maujood hai lobby (${g.players.length} Player). Type karein *.undercoverjoin*.` : '🕵️ Game chal raha hai. Type karein *.undercoverstatus*.')
    g = { chat: m.chat, sock, host: m.sender, state: 'lobby', phase: 'lobby', players: [{ id: m.sender, name, alive: true, word: '', under: false }], round: 1, turn: 0, hints: [], votes: {}, words: [], idle: null }
    games.set(m.chat, g)
    touch(g)
    return card(g, lobbyHtml(g, `${name} bana raha Undercover`), 'Undercover · Lobby',
      `🕵️ *Undercover* banaya gaya ki taraf se ${tag(g.players[0])}\nType karein *.undercoverjoin* (min ${MIN_PLAYERS}, Max ${MAX_PLAYERS}), phir host *.undercoverstart*.`, [m.sender])
  }

  if (!g) return Reply('🕵️ Abhi maujood nahi hai Game. Ke liye ke sath *.undercover*.')
  touch(g)
  const idx = g.players.findIndex((p) => p.id === m.sender)

  if (sub === 'join') {
    if (g.state !== 'lobby') return Reply('Game ho chuka walking.')
    if (idx >= 0) return Reply('Aap pehle hi join ho gaya.')
    if (g.players.length >= MAX_PLAYERS) return Reply('Player full.')
    g.players.push({ id: m.sender, name, alive: true, word: '', under: false })
    return card(g, lobbyHtml(g, `${name} join ho gaya`), 'Undercover · Lobby', `✅ ${name} join ho gaya (${g.players.length} pemain)`)
  }

  if (sub === 'stop') {
    if (m.sender !== g.host && !isCreator && !(await isGroupAdmin(sock, m))) return Reply('Sirf host/admin/owner jo sakta stop kar raha hai.')
    finish(g)
    return Reply('🛑 Undercover stopped.')
  }

  if (sub === 'status') {
    if (g.state === 'lobby') return card(g, lobbyHtml(g, 'Status lobby'), 'Undercover · Lobby', `Player (${g.players.length}):\n${listText(g)}`)
    return card(g, g.phase === 'vote' ? voteHtml(g) : roundHtml(g), 'Undercover · Status',
      `Round ${g.round} • fase ${g.phase === 'hint' ? 'Hint' : 'voting'}\n${listText(g)}\n\nPetunjuk:\n${g.hints.map((h) => `• ${g.players.find((p) => p.id === h.id).name}: ${h.text}`).join('\n') || '(abhi nahi maujood hai)'}`)
  }

  if (sub === 'start') {
    if (g.state !== 'lobby') return Reply('Ho chuka started.')
    if (m.sender !== g.host && !isCreator) return Reply('Sirf host jo sakta start kar raha hai.')
    if (g.players.length < MIN_PLAYERS) return Reply(`Min ${MIN_PLAYERS} pemain.`)
    const [civ, und] = shuffle([...WORDS[Math.floor(Math.random() * WORDS.length)]])
    g.words = [civ, und]
    const unders = new Set(shuffle(g.players.map((_, i) => i)).slice(0, roleCount(g.players.length)))
    g.players.forEach((p, i) => { p.under = unders.has(i); p.word = p.under ? und : civ; p.alive = true })
    g.state = 'playing'
    const failed = []
    for (const p of g.players) if (!(await dmWord(g, p))) failed.push(p)
    await say(g, `🕵️ *Undercover started!* ${g.players.length} pemain, ${unders.size} undercover.\nWord ho chuka bheja gaya ke zariye chat Private.${failed.length ? `\n⚠️ Failed DM: ${failed.map(tag).join(', ')} — chat bot phir type karein *.undercoverword* chat mein Private.` : ''}`, failed.map((p) => p.id))
    return startRound(g)
  }

  if (g.state !== 'playing') return Reply('Game abhi start nahi hua.')

  if (sub === 'hint') {
    if (g.phase !== 'hint') return Reply('Abhi nahi fase Hint.')
    const i = nextSpeaker(g)
    if (idx !== i) return Reply(`Abhi Turn ${g.players[i].name}.`)
    const text = args.join(' ').trim()
    if (!text || args.length > 3) return Reply('Dein Hint 1-3 Word.')
    if (text.toLowerCase() === g.players[idx].word.toLowerCase()) return Reply('Mat mention katamu seedha!')
    g.hints.push({ id: m.sender, text })
    g.turn = i + 1
    const nx = nextSpeaker(g)
    if (nx === -1) {
      g.phase = 'vote'
      return card(g, voteHtml(g, `Sab Hint Round ${g.round} ho chuka dakhil hon.`), 'Undercover · Voting',
        `💬 Hint Round ${g.round}:\n${g.hints.map((h) => `• ${g.players.find((p) => p.id === h.id).name}: *${h.text}*`).join('\n')}\n\n🗳️ Saatnya voting! *.undercovervote <number>*\n${listText(g)}`)
    }
    const p = g.players[nx]
    return card(g, roundHtml(g, `${name}: ${text}`), 'Undercover · Hint',
      `✅ ${name}: *${text}*\nGiliran ${tag(p)} → *.undercoverhint <kata>*`, [p.id]).then(() => say(g, `👉 Turn Hint ${tag(p)}`, [p.id]))
  }

  if (sub === 'vote') {
    if (g.phase !== 'vote') return Reply('Abhi nahi fase voting.')
    if (idx < 0 || !g.players[idx].alive) return Reply('Aap nahi sakta voting.')
    const n = parseInt(args[0], 10) - 1
    if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return Reply(`Number ghalat hai:\n${listText(g)}`)
    if (n === idx) return Reply('Nahi kar sakte select kar raha hai khud khud.')
    g.votes[idx] = n
    const count = Object.keys(g.votes).length
    if (count >= alive(g).length) return resolveVote(g)
    return say(g, `🗳️ ${name} ho chuka select kar raha hai (${count}/${alive(g).length})`)
  }

  return Reply(HELP)
}

handler.command = ['undercover', 'undercoverjoin', 'undercoverstart', 'undercoverhint', 'undercovervote', 'undercoverword', 'undercoverstatus', 'undercoverstop', 'undercoverhelp']
handler.help = ['undercover']
handler.tags = ['game']

// istemal hota hai tes
handler._internals = { games, WORDS, roleCount }

module.exports = handler
