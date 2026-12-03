// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * MAFIA (4-20 Player) Group mein: fase night & afternoon. Role: Mafia, Doctor, Detektif, Warga.
 * Role & Action night ke zariye chat Private bot. Display: Card rich HTML (fallback Text).
 *
 * Command: .mafia (ke liye) · .mafiajoin · .mafiastart · .mafiarole (DM) · .mafiaaksi <nomor> (DM)
 *           .mafiavote <nomor> · .mafiastatus · .mafiaskip · .mafiastop · .mafiahelp
 * (penulisan ke sath Sign hubung, mis. .mafia-join, bhi recognized)
 */

'use strict'

const GC = require('../../lib/gamecard.cjs')
const { esc } = GC

const NIGHT_MS = 90 * 1000
const DAY_MS = 150 * 1000
const MIN_PLAYERS = 4
const MAX_PLAYERS = 20

const games = new Map()   // chat -> game
const timers = new Map()  // chat -> timeout

const ROLE = {
  mafia: { icon: '🔪', name: 'Mafia', desc: 'Har night chunein 1 Victim saath sesama mafia. Jeet gaye agar Amount mafia ≥ Amount warga Alive.', act: 'Select karein Victim' },
  dokter: { icon: '💉', name: 'Dokter', desc: 'Har night protect 1 Player (ijazat khud) se attack mafia.', act: 'Select karein jo protected' },
  detektif: { icon: '🕵️', name: 'Detektif', desc: 'Har night selidiki 1 Player, aap hoga pata hai wo mafia ya nahi hai.', act: 'Select karein jo diselidiki' },
  warga: { icon: '👤', name: 'Warga', desc: 'Nahi ke paas hai Skill night. Talash karein mafia ke zariye diskusi & voting afternoon.' }
}

// ───────────────────────── util ─────────────────────────
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const pickRandom = (a) => a[Math.floor(Math.random() * a.length)]
const num = (v, d = NaN) => { const n = parseInt(String(v ?? '').replace(/[^0-9-]/g, ''), 10); return Number.isFinite(n) ? n : d }
const tag = (p) => `@${String(p.id).split('@')[0].split(':')[0]}`

const assignRoles = (n) => {
  const mafia = Math.max(1, Math.floor(n / 3))
  const roles = Array(mafia).fill('mafia')
  if (n >= 4) roles.push('Doctor')
  if (n >= 5) roles.push('detektif')
  while (roles.length < n) roles.push('warga')
  return shuffle(roles)
}

const alive = (g) => g.players.filter((p) => p.alive)

function checkWin(g) {
  const a = alive(g)
  const mf = a.filter((p) => p.role === 'mafia').length
  if (!mf) return 'warga'
  if (mf >= a.length - mf) return 'mafia'
  return null
}

function resolveNight(g) {
  const votes = {}
  for (const t of Object.values(g.night.mafia)) votes[t] = (votes[t] || 0) + 1
  let victim = null
  const top = Math.max(0, ...Object.values(votes))
  if (top) victim = +pickRandom(Object.entries(votes).filter(([, c]) => c === top).map(([t]) => t))
  const saved = g.night.dokter != null && g.night.dokter === victim
  return { victim: victim != null && !saved ? victim : null, saved: victim != null && saved ? victim : null }
}

function tally(g) {
  const c = {}
  for (const t of Object.values(g.votes)) c[t] = (c[t] || 0) + 1
  const top = Math.max(0, ...Object.values(c))
  const lead = Object.entries(c).filter(([, n]) => n === top).map(([t]) => +t)
  return { c, top, lead }
}

const nightDone = (g) => alive(g).every((p) => {
  const i = g.players.indexOf(p)
  if (p.role === 'mafia') return g.night.mafia[i] != null
  if (p.role === 'dokter') return g.night.dokter != null
  if (p.role === 'detektif') return g.night.detektif != null
  return true
})

const listText = (g, onlyAlive = true) => g.players
  .map((p, i) => ({ p, n: i + 1 })).filter((x) => !onlyAlive || x.p.alive)
  .map((x) => `${x.n}. ${tag(x.p)}${x.p.alive ? '' : ' ☠️'}`).join('\n')

// ───────────────────────── Display ─────────────────────────
const CSS = String.raw`
.mf-moon{text-align:center;font-size:46px;line-height:1;margin:2px 0 8px;position:relative;z-index:2;}
.mf-phase{text-align:center;position:relative;z-index:2;margin-bottom:6px;}
.mf-phase b{font-size:15px;letter-spacing:1px;}
.p .no{flex:none;width:22px;height:22px;border-radius:7px;background:#2b303b;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;}
.p.dead{opacity:.45;}
.p.dead .nm{text-decoration:line-through;}
.p .rl{flex:none;font-size:11px;font-weight:800;color:var(--soft);}
.p .vt{flex:none;font-size:11px;font-weight:900;color:#1a1200;background:var(--acc);border-radius:20px;padding:2px 8px;}
.ev{position:relative;z-index:2;margin:6px 0 10px;padding:12px;border-radius:12px;background:#201a2a;border:1px solid #3b2f4f;font-size:13px;font-weight:700;line-height:1.4;text-align:center;}
.ev.good{background:#10281a;border-color:#1f6b3b;}
.ev.bad{background:#2a1414;border-color:#6b1f1f;}
`
const FR = (sub, body, icon = '🔪') => GC.frame(sub, body, { title: 'MAFIA', icon, css: CSS })

function rows(g, { votes, reveal } = {}) {
  const t = votes ? tally(g).c : {}
  return `<div class="pl">${g.players.map((p, i) => {
    const vt = t[i] ? `<span class="vt">${t[i]} suara</span>` : ''
    const rl = reveal ? `<span class="rl">${ROLE[p.role].icon} ${ROLE[p.role].name}</span>` : ''
    return `<div class="p${p.alive ? '' : ' dead'}"><div class="no">${i + 1}</div><div class="nm">${esc(p.name)}${p.alive ? '' : ' ☠️'}</div>${rl}${vt}</div>`
  }).join('')}</div>`
}

const lobbyCard = (g, note) => FR('Lobby Open', `${note ? `<div class="ev">${esc(note)}</div>` : ''}
 <div class="mf-phase"><b>👥 ${g.players.length} / ${MAX_PLAYERS} Player</b> <span class="muted">· min. ${MIN_PLAYERS}</span></div>
 ${rows(g)}
 <div class="hint"><code>.mafiajoin</code> join karein · <code>.mafiastart</code> shuru karein (host)</div>`)

const nightCard = (g) => FR(`Night ke-${g.day}`, `<div class="mf-moon">🌙</div>
 <div class="mf-phase"><b>City asleep</b><div class="muted" style="margin-top:3px">Mafia, Doctor & detektif: Action ke zariye chat Private bot · ${Math.round(NIGHT_MS / 1000)} second</div></div>
 ${rows(g)}
 <div class="hint"><code>.mafiaaksi &lt;number&gt;</code> <span class="muted">(chat Private)</span></div>`, '🌙')

const morningCard = (g, text, kind) => FR(`Morning din ke-${g.day}`, `<div class="mf-moon">☀️</div>
 <div class="ev ${kind || ''}">${esc(text)}</div>
 ${rows(g)}`, '☀️')

const dayCard = (g) => FR(`Afternoon din ke-${g.day} · Voting`, `<div class="mf-phase"><b>🗣️ Diskusi & voting</b><div class="muted" style="margin-top:3px">${Math.round(DAY_MS / 1000)} second</div></div>
 ${rows(g, { votes: true })}
 <div class="hint"><code>.mafiavote &lt;number&gt;</code></div>`, '🗳️')

const voteResultCard = (g, text) => FR(`Nateeja voting din ke-${g.day}`, `<div class="ev">${esc(text).replace(/\n/g, '<br>')}</div>${rows(g, { votes: true })}`, '⚖️')

const endCard = (g, winner) => FR('Game Finished', `<div class="win"><div class="tr">${winner === 'mafia' ? '🔪' : '🎉'}</div><div class="wn">${winner === 'mafia' ? 'MAFIA menguasai City!' : 'WARGA menumpas mafia!'}</div></div>
 ${rows(g, { reveal: true })}
 <div class="hint">Main dobara? type karein <code>.mafia</code></div>`, '🏁')

const roleCard = (g, p) => {
  const r = ROLE[p.role]
  const mates = p.role === 'mafia' ? g.players.filter((x) => x.role === 'mafia' && x !== p).map((x) => x.name) : []
  return FR('Role rahasiamu', `<div class="mf-moon">${r.icon}</div>
 <div class="mf-phase"><b>${esc(r.name)}</b></div>
 <div class="ev">${esc(r.desc)}${mates.length ? `<br><br>Dost mafia: ${esc(mates.join(', '))}` : ''}</div>
 <div class="hint muted">Mat show karein Card ye ke kaun pun 🤫</div>`, r.icon)
}

// bhejein Card; agar nakaam bhejein text Reserve
async function emit(env, jid, html, title, fallback, mentions = []) {
  if (await GC.sendCard(env.sock, jid, html, title)) return true
  try { await env.sock.sendMessage(jid, { text: fallback, mentions }); return true } catch (e) { console.error('[MAFIA] nakaam bhejein:', e.message); return false }
}
const groupSay = (env, g, html, title, fallback) => emit(env, env.chat, html, title, fallback, g.players.map((p) => p.id))
const plain = (env, text, mentions = []) => env.sock.sendMessage(env.chat, { text, mentions }).catch(() => {})

// ───────────────────────── Engine (dipanggil bhi ki taraf se timer) ─────────────────────────
const clearTimer = (chat) => { const t = timers.get(chat); if (t) clearTimeout(t); timers.delete(chat) }
const arm = (env, ms, fn) => {
  clearTimer(env.chat)
  const t = setTimeout(() => fn().catch((e) => console.error('[MAFIA] timer error:', e)), ms)
  if (t.unref) t.unref()
  timers.set(env.chat, t)
}

async function endGame(env, g, winner) {
  clearTimer(env.chat)
  games.delete(env.chat)
  const roles = g.players.map((p) => `${ROLE[p.role].icon} ${tag(p)} — ${ROLE[p.role].name}${p.alive ? '' : ' ☠️'}`).join('\n')
  return groupSay(env, g, endCard(g, winner), 'Mafia · Complete',
    `🏁 *Mafia khatam!* ${winner === 'mafia' ? '🔪 MAFIA menguasai City!' : '🎉 WARGA Success menumpas mafia!'}\n\n${roles}`)
}

async function startNight(env, g) {
  g.phase = 'night'; g.night = { mafia: {}, dokter: null, detektif: null }; g.votes = {}
  await groupSay(env, g, nightCard(g), 'Mafia · Night',
    `🌙 *Night ke-${g.day}* — City asleep.\nPlayer Alive:\n${listText(g)}\n\nMafia, Doctor & detektif: bhejein Action ke zariye chat Private bot → *.mafiaaksi <number>* (${Math.round(NIGHT_MS / 1000)} second).`)
  for (const p of alive(g)) {
    if (!['mafia', 'Doctor', 'detektif'].includes(p.role)) continue
    await env.sock.sendMessage(p.id, { text: `🌙 Night ke-${g.day} — ${ROLE[p.role].act}:\n${listText(g)}\n\nReply karein ke sath: *.mafiaaksi <number>*`, mentions: g.players.map((x) => x.id) }).catch(() => {})
  }
  arm(env, NIGHT_MS, () => nightEnd(env))
}

async function nightEnd(env) {
  const g = games.get(env.chat)
  if (!g || g.phase !== 'night') return
  clearTimer(env.chat)
  const r = resolveNight(g)
  let text, kind = ''
  if (r.victim != null) {
    const v = g.players[r.victim]; v.alive = false
    text = `💀 ${v.name} mila killed attacked mafia. Wo ek ${ROLE[v.role].name}.`; kind = 'bad'
  } else if (r.saved != null) { text = '✨ Koi shakhs attacked mafia lekin diselamatkan Doctor! Maujood nahi hai Victim.'; kind = 'good' }
  else text = 'Night jo sukoon, maujood nahi hai Victim.'
  await groupSay(env, g, morningCard(g, text, kind), 'Mafia · Morning', `☀️ *Morning din ke-${g.day}*\n${text}`)
  const w = checkWin(g)
  if (w) return endGame(env, g, w)
  g.phase = 'day'; g.votes = {}
  await groupSay(env, g, dayCard(g), 'Mafia · Voting',
    `🗣️ Diskusikan kaun mafianya, phir voting Group mein: *.mafiavote <number>* (${Math.round(DAY_MS / 1000)} second)\n\n${listText(g)}`)
  arm(env, DAY_MS, () => dayEnd(env))
}

async function dayEnd(env) {
  const g = games.get(env.chat)
  if (!g || g.phase !== 'day') return
  clearTimer(env.chat)
  const { c, lead } = tally(g)
  let text = Object.keys(c).length
    ? Object.entries(c).map(([t, n]) => `${g.players[t].name}: ${n} Voice`).join('\n')
    : 'Maujood nahi hai jo select kar raha hai.'
  text += '\n\n'
  const voted = Object.keys(c).length
  if (lead.length === 1 && voted) {
    const v = g.players[lead[0]]; v.alive = false
    text += `🪢 ${v.name} digantung warga! Wo ek ${ROLE[v.role].name}.`
  } else text += 'Voice seri / maujood nahi hai — maujood nahi hai jo digantung.'
  await groupSay(env, g, voteResultCard(g, text), 'Mafia · Result voting', `⚖️ *Nateeja voting*\n${text}`)
  const w = checkWin(g)
  if (w) return endGame(env, g, w)
  g.day++
  return startNight(env, g)
}

// ───────────────────────── handler ─────────────────────────
async function isGroupAdmin(sock, m) {
  try {
    const meta = await sock.groupMetadata(m.chat)
    const n = (id) => String(id || '').split('@')[0].split(':')[0]
    return (meta.participants || []).some((p) => p.admin && [p.id, p.jid, p.lid].some((x) => x && n(x) === n(m.sender)))
  } catch { return false }
}

const HELP = `🔪 *MAFIA*\n\n` +
  `*.mafia* — banayein Game (${MIN_PLAYERS}-${MAX_PLAYERS} Player)\n*.mafiajoin* — join ho gaya\n*.mafiastart* — shuru karein & ke liye Role (host)\n` +
  `*.mafiarole* — (chat Private) yaad perananmu\n*.mafiaaksi <number>* — (chat Private) Action night\n*.mafiavote <number>* — voting afternoon Group mein\n` +
  `*.mafiastatus* — list Player\n*.mafiaskip* — lompati fase (host/admin)\n*.mafiastop* — stop karein\n\n` +
  `Role: 🔪 Mafia (1/3 Player), 💉 Doctor (≥4), 🕵️ Detektif (≥5), 👤 Warga. Make sure karein sab ho chuka chat bot pehle taake Role sakta hai bheja gaya ke zariye DM.`

const ALIAS = { buat: 'create', create: 'create', join: 'join', gabung: 'join', start: 'start', mulai: 'start', aksi: 'Action', role: 'role', peran: 'role',
  vote: 'vote', status: 'status', skip: 'skip', stop: 'stop', help: 'help', menu: 'help' }

const handler = async (m, { KUREZA, Reply, command, args, isCreator }) => {
  const sock = KUREZA
  const cmd = String(command).toLowerCase().replace(/-/g, '')
  const raw = cmd === 'mafia' ? String(args[0] || '').toLowerCase() : cmd.replace(/^mafia/, '')
  const rest = cmd === 'mafia' ? args.slice(1) : [...args]
  let sub = cmd === 'mafia' && !raw ? 'create' : (ALIAS[raw] || 'help')
  const sender = m.sender

  // ── Action / role: se chat Private ──
  if (sub === 'aksi' || sub === 'role') {
    let chat = null, g = null
    for (const [c, gg] of games) if (gg.started && gg.players.some((p) => p.id === sender)) { chat = c; g = gg; break }
    if (!g) return Reply('Aap nahi ho raha shamil hon Game Mafia jo walking.')
    const idx = g.players.findIndex((p) => p.id === sender)
    const me = g.players[idx]
    const env = { sock, chat }
    if (sub === 'role') {
      const ok = await emit(env, m.chat, roleCard(g, me), 'Mafia · Peranmu', `${ROLE[me.role].icon} Aap *${ROLE[me.role].name}*.\n${ROLE[me.role].desc}${me.role === 'mafia' ? `\nDost mafia: ${g.players.filter((p) => p.role === 'mafia' && p !== me).map(tag).join(', ') || '(maujood nahi hai)'}` : ''}`, g.players.map((p) => p.id))
      return ok
    }
    if (m.isGroup) return Reply('Send karein Action night ke zariye chat *Private* bot taake secret.')
    if (g.phase !== 'night') return Reply('Abhi nahi night Day.')
    if (!me.alive) return Reply('Aap pehle hi killed ☠️')
    if (!['mafia', 'Doctor', 'detektif'].includes(me.role)) return Reply('Warga ke paas nahi hai Action night. Sleep sirf 😴')
    const n = num(rest[0]) - 1
    if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return Reply(`Number ghalat hai. Chunein:\n${listText(g)}`)
    if (me.role === 'mafia' && g.players[n].role === 'mafia') return Reply('Ijazat nahi hai killing sesama mafia.')
    if (me.role === 'mafia') g.night.mafia[idx] = n
    else if (me.role === 'dokter') g.night.dokter = n
    else {
      g.night.detektif = n
      await Reply(`🕵️ ${tag(g.players[n])} hai ${g.players[n].role === 'mafia' ? '*MAFIA* 🔪' : '*nahi mafia* ✅'}`)
    }
    if (me.role !== 'detektif') await Reply(`✅ Pilihanmu Recorded: ${tag(g.players[n])}`)
    if (nightDone(g)) return nightEnd(env)
    return null
  }

  if (!m.isGroup) return Reply('🔪 Mafia sirf sakta played Group mein (siwaye .mafiaaksi & .mafiarole).')
  const chat = m.chat
  const env = { sock, chat }
  let g = games.get(chat)
  const isHost = async () => g && (sender === g.host || isCreator || await isGroupAdmin(sock, m))

  if (sub === 'help') return Reply(HELP)

  if (sub === 'create') {
    if (g) return Reply('Pehle se maujood hai Game Mafia. Type karein *.mafiajoin*.')
    g = { host: sender, chat, players: [{ id: sender, name: m.pushName || 'Player', role: null, alive: true }], started: false, phase: 'lobby', day: 1, night: null, votes: {} }
    games.set(chat, g)
    return emit(env, chat, lobbyCard(g, `Mafia banaya gaya ki taraf se ${g.players[0].name}`),
      'Mafia · Lobby', `🔪 *Mafia* banaya gaya ki taraf se ${tag(g.players[0])}\nType karein *.mafiajoin* (min ${MIN_PLAYERS}, Max ${MAX_PLAYERS}), phir host type karein *.mafiastart*.`, [sender])
  }
  if (!g) return Reply('Abhi maujood nahi hai Game. Type karein *.mafia* banane ke liye.')
  const idx = g.players.findIndex((p) => p.id === sender)

  if (sub === 'join') {
    if (g.started) return Reply('Game ho chuka walking.')
    if (idx >= 0) return Reply('Aap pehle hi join ho gaya.')
    if (g.players.length >= MAX_PLAYERS) return Reply(`Player bhara hua (${MAX_PLAYERS}).`)
    const name = m.pushName || 'Player'
    g.players.push({ id: sender, name, role: null, alive: true })
    return emit(env, chat, lobbyCard(g, `${name} join ho gaya`), 'Mafia · Lobby', `✅ ${tag(g.players[g.players.length - 1])} join ho gaya (${g.players.length} pemain)`, [sender])
  }

  if (sub === 'start') {
    if (g.started) return Reply('Ho chuka started.')
    if (!(await isHost())) return Reply('Sirf host/admin jo sakta start kar raha hai.')
    if (g.players.length < MIN_PLAYERS) return Reply(`Min ${MIN_PLAYERS} pemain.`)
    const roles = assignRoles(g.players.length)
    g.players.forEach((p, i) => { p.role = roles[i]; p.alive = true })
    g.started = true; g.day = 1
    const failed = []
    for (const p of g.players) {
      const mates = p.role === 'mafia' ? `\nDost mafia: ${g.players.filter((x) => x.role === 'mafia' && x !== p).map(tag).join(', ') || '(maujood nahi hai)'}` : ''
      const ok = await emit({ sock, chat }, p.id, roleCard(g, p), 'Mafia · Peranmu',
        `${ROLE[p.role].icon} *Mafia* — aap hai *${ROLE[p.role].name}*.\n${ROLE[p.role].desc}${mates}`, g.players.map((x) => x.id))
      if (!ok) failed.push(p)
    }
    await plain(env, `🔪 *Mafia started!* ${g.players.length} Player • ${g.players.filter((p) => p.role === 'mafia').length} mafia.\nRole ho chuka bheja gaya ke zariye chat Private.${failed.length ? `\n⚠️ Failed DM: ${failed.map(tag).join(', ')} — chat bot phir type karein *.mafiarole* chat mein Private.` : ''}`, g.players.map((p) => p.id))
    return startNight(env, g)
  }

  if (sub === 'status') {
    if (!g.started) return emit(env, chat, lobbyCard(g), 'Mafia · Lobby', `Player (${g.players.length}):\n${listText(g, false)}`, g.players.map((p) => p.id))
    const html = g.phase === 'night' ? nightCard(g) : dayCard(g)
    return emit(env, chat, html, 'Mafia · Status', `Fase: ${g.phase === 'night' ? '🌙 Night' : '☀️ Afternoon'} ke-${g.day}\n${listText(g, false)}`, g.players.map((p) => p.id))
  }

  if (sub === 'vote') {
    if (!g.started || g.phase !== 'day') return Reply('Voting sirf waqt afternoon Day.')
    if (idx < 0 || !g.players[idx].alive) return Reply('Aap nahi sakta voting.')
    const n = num(rest[0]) - 1
    if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return Reply(`Number ghalat hai:\n${listText(g)}`)
    if (n === idx) return Reply('Nahi kar sakte select kar raha hai khud khud.')
    g.votes[idx] = n
    const count = Object.keys(g.votes).length
    await plain(env, `🗳️ ${tag(g.players[idx])} select kar raha hai ${tag(g.players[n])} (${count}/${alive(g).length} awaz dakhil hon)`, [sender, g.players[n].id])
    const { top } = tally(g)
    if (count >= alive(g).length || top > alive(g).length / 2) return dayEnd(env)
    return null
  }

  if (sub === 'skip') {
    if (!(await isHost())) return Reply('Sirf host/admin.')
    if (!g.started) return Reply('Abhi start nahi hua.')
    return g.phase === 'night' ? nightEnd(env) : dayEnd(env)
  }

  if (sub === 'stop') {
    if (!(await isHost())) return Reply('Sirf host/admin jo sakta stop kar raha hai.')
    clearTimer(chat); games.delete(chat)
    return Reply('🛑 Game Mafia stopped.')
  }

  return Reply(HELP)
}

handler.command = [
  'mafia', 'mafiajoin', 'mafiastart', 'mafiarole', 'mafiaaksi', 'mafiavote', 'mafiastatus', 'mafiaskip', 'mafiastop', 'mafiahelp',
  'mafia-join', 'mafia-start', 'mafia-role', 'mafia-aksi', 'mafia-vote', 'mafia-status', 'mafia-skip', 'mafia-stop', 'mafia-help'
]
handler.help = ['mafia']
handler.tags = ['game']

handler._internals = { assignRoles, checkWin, resolveNight, tally, games, timers, nightEnd, dayEnd, ROLE }

module.exports = handler
