// cr: Abdul MD
// ───────── lib/games/mafia.js ─────────
// Mafia (4-20 Player) ke sath fase night & afternoon. Role: mafia, Doctor, detektif, warga.
// Action night sent ke zariye chat Private ke bot: `.mafia-aksi <nomor>`.
// Fase automatic continue karein agar tamam ho chuka beraksi / Time khatam ho gaya (timer walking mein Memory;
// agar bot restart, host/admin use karein `.mafia-skip` ya `.mafia-stop`).

import { store, tag, send, sendTo, addCoin, num, now, shuffle, pickRandom } from './common.js'

const NIGHT_MS = 90 * 1000
const DAY_MS = 150 * 1000
const REWARD = 200
const data = () => { const s = store('mafia'); s.games ||= {}; return s }
const timers = new Map() // chat -> handle

const ROLE = {
    mafia: { icon: '🔪', name: 'Mafia', desc: 'Har night select karein 1 Victim saath sesama mafia. Win agar Amount mafia ≥ Amount warga Alive.', act: 'Select karein Victim' },
    dokter: { icon: '💉', name: 'Dokter', desc: 'Har night protect 1 Player (ijazat khud) se attack mafia.', act: 'Select karein jo protected' },
    detektif: { icon: '🕵️', name: 'Detektif', desc: 'Har night selidiki 1 Player, aap hoga pata hai wo mafia ya nahi.', act: 'Select karein jo diselidiki' },
    warga: { icon: '👤', name: 'Warga', desc: 'Ke paas nahi hai Skill night. Search karein mafia ke zariye diskusi & voting afternoon.' }
}

export const assignRoles = (n) => {
    const mafia = Math.max(1, Math.floor(n / 3))
    const roles = Array(mafia).fill('mafia')
    if (n >= 4) roles.push('Doctor')
    if (n >= 5) roles.push('detektif')
    while (roles.length < n) roles.push('warga')
    return shuffle(roles)
}

const alive = (g) => g.players.filter(p => p.alive)
const list = (g, onlyAlive = true) => g.players.map((p, i) => ({ p, n: i + 1 })).filter(x => !onlyAlive || x.p.alive).map(x => `${x.n}. ${tag(x.p.id)}${x.p.alive ? '' : ' ☠️'}`).join('\n')

export function checkWin(g) {
    const a = alive(g)
    const mf = a.filter(p => p.role === 'mafia').length
    if (!mf) return 'warga'
    if (mf >= a.length - mf) return 'mafia'
    return null
}

export const resolveNight = (g) => {
    const votes = {}
    for (const [, t] of Object.entries(g.night.mafia)) votes[t] = (votes[t] || 0) + 1
    let victim = null
    const top = Math.max(0, ...Object.values(votes))
    if (top) victim = +pickRandom(Object.entries(votes).filter(([, c]) => c === top).map(([t]) => t))
    const saved = g.night.dokter != null && g.night.dokter === victim
    return { victim: victim != null && !saved ? victim : null, saved: victim != null && saved ? victim : null }
}

export const tally = (g) => {
    const c = {}
    for (const t of Object.values(g.votes)) c[t] = (c[t] || 0) + 1
    const top = Math.max(0, ...Object.values(c))
    const lead = Object.entries(c).filter(([, n]) => n === top).map(([t]) => +t)
    return { c, top, lead }
}

// ───────── Engine (baghair A, taake sakta dipanggil se timer) ─────────
function mkEnv(Bot, chat) {
    return { Bot, chat, say: (t, men = []) => Bot.sendMessage(chat, { text: t, mentions: men }).catch(() => {}) }
}
const clearTimer = (chat) => { const t = timers.get(chat); if (t) clearTimeout(t); timers.delete(chat) }
const arm = (env, ms, fn) => { clearTimer(env.chat); timers.set(env.chat, setTimeout(() => fn().catch(() => {}), ms)) }

async function endGame(env, g, winner) {
    clearTimer(env.chat)
    const s = data()
    const winners = g.players.filter(p => (winner === 'mafia') === (p.role === 'mafia'))
    winners.forEach(p => addCoin(p.id, REWARD))
    delete s.games[env.chat]
    const roles = g.players.map(p => `${ROLE[p.role].icon} ${tag(p.id)} — ${ROLE[p.role].name}${p.alive ? '' : ' ☠️'}`).join('\n')
    return env.say(`🏁 *Mafia complete!* ${winner === 'mafia' ? '🔪 MAFIA menguasai City!' : '🎉 WARGA Success menumpas mafia!'}\n\n${roles}\n\n🎁 Winner har ek +${REWARD} Coins`, g.players.map(p => p.id))
}

async function startNight(env, g) {
    g.phase = 'night'; g.night = { mafia: {}, dokter: null, detektif: null }; g.votes = {}
    await env.say(`🌙 *Night ke-${g.day}* — City asleep.\nPlayer Alive:\n${list(g)}\n\nMafia, Doctor & detektif: send karein Action ke zariye chat Private bot → *.mafia-aksi <nomor>* (${Math.round(NIGHT_MS / 1000)} detik).`, alive(g).map(p => p.id))
    for (const p of alive(g)) if (['mafia', 'Doctor', 'detektif'].includes(p.role)) {
        await env.Bot.sendMessage(p.id, { text: `🌙 Night ke-${g.day} — ${ROLE[p.role].act}:\n${list(g)}\n\nReply karein ke sath: *.mafia-aksi <nomor>*` }).catch(() => {})
    }
    arm(env, NIGHT_MS, () => nightEnd(env))
}

async function nightEnd(env) {
    const g = data().games[env.chat]
    if (!g || g.phase !== 'night') return
    clearTimer(env.chat)
    const r = resolveNight(g)
    let text = `☀️ *Morning Day ke-${g.day}*\n`
    if (r.victim != null) {
        const v = g.players[r.victim]; v.alive = false
        text += `💀 ${tag(v.id)} found killed attacked mafia. Wo ek ${ROLE[v.role].name}.`
    } else if (r.saved != null) text += `✨ Koi shakhs attacked mafia lekin diselamatkan Doctor! Maujood nahi hai Victim.`
    else text += `Night jo sukoon, maujood nahi hai Victim.`
    await env.say(text, g.players.map(p => p.id))
    const w = checkWin(g)
    if (w) return endGame(env, g, w)
    g.phase = 'day'; g.votes = {}
    await env.say(`🗣️ Diskusikan kaun mafianya, phir voting Group mein: *.mafia-vote <nomor>* (${Math.round(DAY_MS / 1000)} detik)\n\n${list(g)}`, alive(g).map(p => p.id))
    arm(env, DAY_MS, () => dayEnd(env))
}

async function dayEnd(env) {
    const g = data().games[env.chat]
    if (!g || g.phase !== 'day') return
    clearTimer(env.chat)
    const { c, lead } = tally(g)
    let text = '⚖️ *Result voting*\n' + (Object.keys(c).length ? Object.entries(c).map(([t, n]) => `${tag(g.players[t].id)}: ${n} Voice`).join('\n') : 'Maujood nahi hai jo select kar raha hai.') + '\n\n'
    if (lead.length === 1 && Object.keys(c).length) {
        const v = g.players[lead[0]]; v.alive = false
        text += `🪢 ${tag(v.id)} digantung warga! Wo ek ${ROLE[v.role].name}.`
    } else text += 'Voice seri / maujood nahi hai — maujood nahi hai jo digantung.'
    await env.say(text, g.players.map(p => p.id))
    const w = checkWin(g)
    if (w) return endGame(env, g, w)
    g.day++
    return startNight(env, g)
}

const nightDone = (g) => alive(g).every(p => {
    const i = g.players.indexOf(p)
    if (p.role === 'mafia') return g.night.mafia[i] != null
    if (p.role === 'dokter') return g.night.dokter != null
    if (p.role === 'detektif') return g.night.detektif != null
    return true
})

// ───────── command ─────────
export async function mafiaRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    const s = data()

    // Action night aaya se chat Private
    if (sub === 'aksi' || sub === 'role') {
        const entry = Object.entries(s.games).find(([, gg]) => gg.started && gg.players.some(p => p.id === sender))
        if (!entry) return reply('Aap nahi ho raha shamil hon Game Mafia jo walking.')
        const [chat, g] = entry
        const idx = g.players.findIndex(p => p.id === sender)
        const me = g.players[idx]
        if (sub === 'role') return reply(`${ROLE[me.role].icon} Aap *${ROLE[me.role].name}*.\n${ROLE[me.role].desc}${me.role === 'mafia' ? `\nDost mafia: ${g.players.filter(p => p.role === 'mafia' && p !== me).map(p => tag(p.id)).join(', ') || '(maujood nahi hai)'}` : ''}`)
        if (m.isGroup) return reply('Send karein Action night ke zariye chat *Private* bot taake secret.')
        if (g.phase !== 'night') return reply('Abhi nahi night Day.')
        if (!me.alive) return reply('Aap pehle hi killed ☠️')
        if (!['mafia', 'Doctor', 'detektif'].includes(me.role)) return reply('Warga ke paas nahi hai Action night. Sleep sirf 😴')
        const n = num(A.args[0]) - 1
        if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return reply(`Number valid nahi hai. Select karein:\n${list(g)}`)
        if (me.role === 'mafia' && g.players[n].role === 'mafia') return reply('Ijazat nahi hai killing sesama mafia.')
        if (me.role === 'mafia') g.night.mafia[idx] = n
        else if (me.role === 'dokter') g.night.dokter = n
        else {
            g.night.detektif = n
            await reply(`🕵️ ${tag(g.players[n].id)} hai ${g.players[n].role === 'mafia' ? '*MAFIA* 🔪' : '*nahi mafia* ✅'}`)
        }
        const env = mkEnv(A.Bot, chat)
        if (me.role !== 'detektif') await reply(`✅ Pilihanmu Recorded: ${tag(g.players[n].id)}`)
        if (nightDone(g)) return nightEnd(env)
        return null
    }

    if (!m.isGroup) return reply('Ye Command sirf Group mein use ho sakta hai (siwaye mafia-Action & mafia-role).')
    const chat = m.chat
    const g = s.games[chat]
    const env = mkEnv(A.Bot, chat)
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const isHost = () => g && (sender === g.host || A.isAdmins || A.isOwner)

    if (sub === 'help') return say(`🔪 *Mafia*\n\n• ${P}mafia — ke liye Game (4-20 Player)\n• ${P}mafia-join — join ho gaya\n• ${P}mafia-start — start karein & ke liye Role (host)\n• ${P}mafia-role — (chat Private) yaad perananmu\n• ${P}mafia-Action <nomor> — (chat Private) Action night\n• ${P}mafia-vote <nomor> — voting afternoon Group mein\n• ${P}mafia-status — Players List\n• ${P}mafia-skip — lompati fase (host/admin)\n• ${P}mafia-stop — stop karein\n\nRole: 🔪 Mafia (1/3 Player), 💉 Doctor (≥4), 🕵️ Detektif (≥5), 👤 Warga. Make sure karein tamam ho chuka chat bot pehle taake Role sakta sent ke zariye DM.`, [])

    if (sub === 'create') {
        if (g) return reply(`Pehle se maujood hai Game. Type karein *${P}mafia-join*.`)
        s.games[chat] = { host: sender, chat, players: [{ id: sender, role: null, alive: true }], started: false, phase: 'lobby', day: 1, night: null, votes: {} }
        return say(`🔪 *Mafia* created ki taraf se ${tag(sender)}\nType karein *${P}mafia-join* (min 4, Max 20), phir host type karein *${P}mafia-start*.`, [sender])
    }
    if (!g) return reply(`Abhi maujood nahi hai Game. Type karein *${P}mafia* banane ke liye.`)
    const idx = g.players.findIndex(p => p.id === sender)

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Game ho chuka walking.')
            if (idx >= 0) return reply('Aap pehle hi join ho gaya.')
            if (g.players.length >= 20) return reply('Player full (20).')
            g.players.push({ id: sender, role: null, alive: true })
            return say(`✅ ${tag(sender)} join ho gaya (${g.players.length} pemain)`)
        }
        case 'start': {
            if (g.started) return reply('Ho chuka started.')
            if (!isHost()) return reply('Sirf host/admin jo sakta start kar raha hai.')
            if (g.players.length < 4) return reply('Min 4 Player.')
            const roles = assignRoles(g.players.length)
            g.players.forEach((p, i) => { p.role = roles[i]; p.alive = true })
            g.started = true; g.day = 1
            const failed = []
            for (const p of g.players) {
                const mates = p.role === 'mafia' ? `\nDost mafia: ${g.players.filter(x => x.role === 'mafia' && x !== p).map(x => tag(x.id)).join(', ') || '(maujood nahi hai)'}` : ''
                const ok = await sendTo(A, p.id, `${ROLE[p.role].icon} *Mafia* — aap hai *${ROLE[p.role].name}*.\n${ROLE[p.role].desc}${mates}`)
                if (!ok) failed.push(p.id)
            }
            await say(`🔪 *Mafia started!* ${g.players.length} Player • ${g.players.filter(p => p.role === 'mafia').length} mafia.\nRole ho chuka sent ke zariye chat Private.${failed.length ? `\n⚠️ Failed DM: ${failed.map(tag).join(', ')} — chat bot phir type karein *${P}mafia-role* chat mein Private.` : ''}`)
            return startNight(env, g)
        }
        case 'status': {
            if (!g.started) return say(`Player (${g.players.length}):\n${list(g, false)}`)
            return say(`Fase: ${g.phase === 'night' ? '🌙 Night' : '☀️ Afternoon'} ke-${g.day}\n${list(g, false)}`)
        }
        case 'vote': {
            if (!g.started || g.phase !== 'day') return reply('Voting sirf waqt afternoon Day.')
            if (idx < 0 || !g.players[idx].alive) return reply('Aap nahi sakta voting.')
            const n = num(A.args[0]) - 1
            if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return reply(`Number valid nahi hai:\n${list(g)}`)
            if (n === idx) return reply('Nahi kar sakte select kar raha hai khud khud.')
            g.votes[idx] = n
            const count = Object.keys(g.votes).length
            await say(`🗳️ ${tag(sender)} select kar raha hai ${tag(g.players[n].id)} (${count}/${alive(g).length} Voice enter karein)`)
            const { top } = tally(g)
            if (count >= alive(g).length || top > alive(g).length / 2) return dayEnd(env)
            return null
        }
        case 'skip': {
            if (!isHost()) return reply('Sirf host/admin.')
            if (!g.started) return reply('Abhi start nahi hua.')
            return g.phase === 'night' ? nightEnd(env) : dayEnd(env)
        }
        case 'stop': {
            if (!isHost()) return reply('Sirf host/admin jo sakta stop kar raha hai.')
            clearTimer(chat); delete s.games[chat]
            return say('🛑 Game Mafia stopped.')
        }
    }
    return reply(`Command nahi known. Type karein *${P}mafia-help*.`)
}
