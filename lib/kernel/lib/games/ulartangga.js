// cr: Abdul MD
// ───────── lib/games/ulartangga.js ─────────
// Snakes & Ladders 2-6 Player, Board 100 Box. Dice 6 = Turn Extra.
// Bet opsional: Winner le kar ja raha hai tamam Coins Bet.

import { store, tag, send, addCoin, coinOf, fmt, rnd, num } from './common.js'

const COLORS = ['🔴', '🟢', '🟡', '🔵', '🟣', '🟠']
export const LADDERS = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 }
export const SNAKES = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 79 }
const data = () => { const s = store('ulartangga'); s.games ||= {}; return s }

const cell = (n, g) => {
    const here = g.players.map((p, i) => p.pos === n ? COLORS[i] : null).filter(Boolean)
    if (here.length) return here[0]
    if (n === 100) return '🏁'
    if (SNAKES[n]) return '🐍'
    if (LADDERS[n]) return '🪜'
    return '⬜'
}

export const renderBoard = (g) => {
    const rows = []
    for (let r = 9; r >= 0; r--) {
        const nums = Array.from({ length: 10 }, (_, c) => (r % 2 === 0 ? r * 10 + c + 1 : r * 10 + (9 - c) + 1))
        rows.push(nums.map(n => cell(n, g)).join(''))
    }
    const legend = `🪜 ${Object.entries(LADDERS).map(([a, b]) => `${a}→${b}`).join(' ')}\n🐍 ${Object.entries(SNAKES).map(([a, b]) => `${a}→${b}`).join(' ')}`
    const pl = g.players.map((p, i) => `${COLORS[i]} ${tag(p.id)}: ${p.pos}${g.started && g.turn === i ? ' 👈' : ''}`).join('\n')
    return `${rows.join('\n')}\n\n${pl}\n\n${legend}`
}

export async function ulartanggaRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    if (!m.isGroup) return reply('Ye Command sirf Group mein use ho sakta hai.')
    const chat = m.chat
    const s = data()
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const idx = g ? g.players.findIndex(p => p.id === sender) : -1
    const isHost = g && (sender === g.host || A.isAdmins || A.isOwner)

    if (sub === 'help') return say(`🐍 *Snakes & Ladders*\n\n• ${P}ulartangga [Bet] — ke liye Game\n• ${P}ulartangga-join — join ho gaya (2-6 Player)\n• ${P}ulartangga-start — start karein\n• ${P}ulartangga-roll — kocok Dice\n• ${P}ulartangga-board — dekhein Board\n• ${P}ulartangga-stop — stop karein (host/admin)\n\nPahunch gaya Box 100 ke sath Number PAS (pros hoga mundur). Dice 6 = Turn Extra. Winner le kar ja raha hai tamam Bet.`, [])

    if (sub === 'create') {
        if (g) return reply(`Pehle se maujood hai Game. Type karein *${P}ulartangga-join*.`)
        const bet = Math.max(0, num(A.args[0], 0))
        if (bet && coinOf(sender) < bet) return reply(`Koinmu kam ke liye Bet ${fmt(bet)}.`)
        if (bet) addCoin(sender, -bet)
        s.games[chat] = { host: sender, bet, players: [{ id: sender, pos: 0 }], started: false, turn: 0 }
        return say(`🐍 *Snakes & Ladders* created ki taraf se ${tag(sender)}${bet ? ` • Bet ${fmt(bet)} koin/pemain` : ''}\nType karein *${P}ulartangga-join* join karne ke liye (Max 6).`, [sender])
    }
    if (!g) return reply(`Abhi maujood nahi hai Game. Type karein *${P}ulartangga* banane ke liye.`)

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Game ho chuka walking.')
            if (idx >= 0) return reply('Aap pehle hi join ho gaya.')
            if (g.players.length >= 6) return reply('Player full (6).')
            if (g.bet) { if (coinOf(sender) < g.bet) return reply(`Koinmu kam ke liye Bet ${fmt(g.bet)}.`); addCoin(sender, -g.bet) }
            g.players.push({ id: sender, pos: 0 })
            return say(`✅ ${tag(sender)} join ho gaya ke taur par ${COLORS[g.players.length - 1]} (${g.players.length}/6)`)
        }
        case 'start': {
            if (g.started) return reply('Ho chuka started.')
            if (!isHost) return reply('Sirf host/admin jo sakta start kar raha hai.')
            if (g.players.length < 2) return reply('Min 2 Player.')
            g.started = true; g.turn = 0
            return say(`🐍 Snakes & Ladders started!\n\n${renderBoard(g)}\n\nGiliran ${tag(g.players[0].id)} — *${P}ulartangga-roll*`)
        }
        case 'board': return say(`🐍 *Snakes & Ladders*${g.bet ? ` • pot ${fmt(g.bet * g.players.length)} Coins` : ''}\n\n${renderBoard(g)}`)
        case 'stop': {
            if (!isHost) return reply('Sirf host/admin jo sakta stop kar raha hai.')
            if (g.bet) for (const p of g.players) addCoin(p.id, g.bet)
            delete s.games[chat]
            return say(`🛑 Snakes & Ladders stopped.${g.bet ? ' Bet returned.' : ''}`)
        }
        case 'roll': {
            if (!g.started) return reply(`Abhi start nahi hua. Host type karein *${P}ulartangga-start*.`)
            if (idx !== g.turn) return reply(`Abhi Turn ${tag(g.players[g.turn].id)}.`)
            const p = g.players[idx]
            const roll = rnd(1, 6)
            let pos = p.pos + roll
            let note = ''
            if (pos > 100) { pos = 100 - (pos - 100); note = ' (pros, mundur!)' }
            if (LADDERS[pos]) { note += ` 🪜 up Stairs ${pos}→${LADDERS[pos]}!`; pos = LADDERS[pos] }
            else if (SNAKES[pos]) { note += ` 🐍 digigit Snake ${pos}→${SNAKES[pos]}!`; pos = SNAKES[pos] }
            // menimpa Player doosra: Opponent wapas ke 0
            g.players.forEach((o, oi) => { if (oi !== idx && o.pos === pos && pos > 0 && pos < 100) { o.pos = 0; note += ` 💥 ${tag(o.id)} tertimpa, wapas ke start!` } })
            p.pos = pos
            if (pos === 100) {
                const pot = g.bet * g.players.length
                if (pot) addCoin(p.id, pot)
                delete s.games[chat]
                return say(`🎲 ${tag(sender)} sakta *${roll}* → Box 100!\n🏆 ${tag(sender)} WIN Snakes & Ladders!${pot ? `\n🎁 Reward ${fmt(pot)} Coins` : ''}`, [sender])
            }
            const extra = roll === 6
            if (!extra) g.turn = (g.turn + 1) % g.players.length
            return say(`🎲 ${tag(sender)} sakta *${roll}* → Box ${pos}${note}\n\n${renderBoard(g)}\n\n${extra ? `➕ Dice 6! ${tag(sender)} Road dobara` : `Turn ${tag(g.players[g.turn].id)}`} — *${P}ulartangga-roll*`)
        }
    }
    return reply(`Command nahi known. Type karein *${P}ulartangga-help*.`)
}
