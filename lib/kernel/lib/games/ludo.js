// cr: Abdul MD
// ───────── lib/games/ludo.js ─────────
// Ludo 2-4 Player, 4 Piece per Player. Zaroorat Number 6 nikalne ke liye se Cage.
// Path 52 Box. progres Piece: 0=Cage, 1..51=path, 52..56=Road enter karein, 57=complete.
// Dice 6 / catching Opponent / Piece pahunch gaya Destination = sakta Turn Extra.

import { store, tag, send, addCoin, coinOf, fmt, rnd, num } from './common.js'

const COLORS = ['🔴', '🟢', '🟡', '🔵']
const SLOT = [0, 2, 1, 3] // Position start har Chair (2 Player sit berseberangan)
const DONE = 57
const abs = (seat, prog) => (SLOT[seat] * 13 + prog - 1) % 52
const safe = (a) => a % 13 === 0 || a % 13 === 8
const data = () => { const s = store('ludo'); s.games ||= {}; return s }

const legalMoves = (g, seat, roll) => {
    const out = []
    g.players[seat].t.forEach((p, i) => {
        if (p === DONE) return
        if (p === 0) { if (roll === 6) out.push(i) } else if (p + roll <= DONE) out.push(i)
    })
    return out
}

const render = (g) => {
    const lines = g.players.map((pl, seat) => {
        const t = pl.t.map(p => p === 0 ? '🏠' : p === DONE ? '✅' : p > 51 ? `🏁${p - 51}` : `#${abs(seat, p)}`).join('  ')
        return `${COLORS[seat]} ${tag(pl.id)}${g.started && g.turn === seat ? ' 👈' : ''}\n   [1] [2] [3] [4]\n   ${t}`
    })
    return lines.join('\n') + `\n\n#n = Number Box path (0-51) • 🏁 = Road enter karein • ✅ = pahunch gaya`
}

export async function ludoRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    if (!m.isGroup) return reply('Ye Command sirf Group mein use ho sakta hai.')
    const chat = m.chat
    const s = data()
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const seatOf = (jid) => g ? g.players.findIndex(p => p.id === jid) : -1
    const refund = () => { if (g.bet) for (const p of g.players) addCoin(p.id, g.bet) }

    if (sub === 'help' || sub === 'info') {
        return say(`🎲 *Ludo*\n\n• ${P}ludo [Bet] — ke liye Game (opsional Bet Coins per Player)\n• ${P}ludo-join — join ho gaya (2-4 Player)\n• ${P}ludo-start — start karein\n• ${P}ludo-roll — kocok Dice waqt giliranmu\n• ${P}ludo-move <1-4> — run karein Piece Number khaas\n• ${P}ludo-board — dekhein Board\n• ${P}ludo-stop — stop karein (host/admin)\n\nRules: zaroorat *6* nikalne ke liye Cage. Dice 6, catching Opponent, ya Piece pahunch gaya Destination = Turn Extra. 3x Number 6 berturut-turut = Turn hangus. Box 0, 8, 13, 21, 26, 34, 39, 47 Safe se tangkapan. Piece zaroori pas enter karein ke Destination (57). Winner le kar ja raha hai ghar wapas tamam Bet.`, [])
    }

    if (sub === 'create') {
        if (g) return reply(`Pehle se maujood hai Game Ludo is Group mein. Type karein *${P}ludo-join* ya *${P}ludo-board*.`)
        const bet = Math.max(0, num(A.args[0], 0))
        if (bet && coinOf(sender) < bet) return reply(`Koinmu kam ke liye Bet ${fmt(bet)}.`)
        if (bet) addCoin(sender, -bet)
        s.games[chat] = { host: sender, bet, players: [{ id: sender, t: [0, 0, 0, 0] }], started: false, turn: 0, roll: null, sixes: 0 }
        return say(`🎲 *Ludo* created ki taraf se ${tag(sender)}${bet ? ` • Bet ${fmt(bet)} koin/pemain` : ''}\nType karein *${P}ludo-join* join karne ke liye (Max 4). Start karein ke sath *${P}ludo-start*.`, [sender])
    }

    if (!g) return reply(`Abhi maujood nahi hai Game Ludo. Type karein *${P}ludo* banane ke liye.`)
    const me = seatOf(sender)

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Game ho chuka walking.')
            if (me >= 0) return reply('Aap pehle hi join ho gaya.')
            if (g.players.length >= 4) return reply('Player full ho chuka hai (4).')
            if (g.bet) { if (coinOf(sender) < g.bet) return reply(`Koinmu kam ke liye Bet ${fmt(g.bet)}.`); addCoin(sender, -g.bet) }
            g.players.push({ id: sender, t: [0, 0, 0, 0] })
            return say(`✅ ${tag(sender)} join ho gaya ke taur par ${COLORS[g.players.length - 1]} (${g.players.length}/4)`)
        }
        case 'start': {
            if (g.started) return reply('Game ho chuka started.')
            if (sender !== g.host && !A.isAdmins && !A.isOwner) return reply('Sirf host/admin jo sakta start kar raha hai.')
            if (g.players.length < 2) return reply('Min 2 Player.')
            g.started = true; g.turn = 0; g.roll = null; g.sixes = 0
            return say(`🎲 Ludo started!\n\n${render(g)}\n\nGiliran ${tag(g.players[0].id)} — type karein *${P}ludo-roll*`)
        }
        case 'board':
            return say(`🎲 *Ludo*${g.bet ? ` • pot ${fmt(g.bet * g.players.length)} Coins` : ''}\n\n${render(g)}${g.started ? `\n\nGiliran ${tag(g.players[g.turn].id)}${g.roll ? ` (dadu ${g.roll}, select karein Piece: ${P}ludo-move <nomor>)` : ''}` : ''}`)
        case 'stop': {
            if (sender !== g.host && !A.isAdmins && !A.isOwner) return reply('Sirf host/admin jo sakta stop kar raha hai.')
            refund(); delete s.games[chat]
            return say(`🛑 Ludo stopped.${g.bet ? ' Bet returned.' : ''}`)
        }
    }

    if (!g.started) return reply(`Game abhi start nahi hua. Host type karein *${P}ludo-start*.`)
    if (me !== g.turn) return reply(`Abhi Turn ${tag(g.players[g.turn].id)}.`)
    const seat = g.turn
    const nextTurn = () => { g.turn = (g.turn + 1) % g.players.length; g.roll = null; g.sixes = 0 }

    const doMove = async (idx) => {
        const pl = g.players[seat]
        const roll = g.roll
        let note = ''
        let bonus = roll === 6
        pl.t[idx] = pl.t[idx] === 0 ? 1 : pl.t[idx] + roll
        const p = pl.t[idx]
        if (p === DONE) { note += `\n🎉 Piece ${idx + 1} pahunch gaya Destination!`; bonus = true }
        else if (p <= 51) {
            const a = abs(seat, p)
            if (!safe(a)) {
                g.players.forEach((o, os) => {
                    if (os === seat) return
                    o.t.forEach((q, qi) => {
                        if (q > 0 && q <= 51 && abs(os, q) === a) { o.t[qi] = 0; note += `\n💥 Piece ${tag(o.id)} caught & wapas ke Cage!`; bonus = true }
                    })
                })
            }
        }
        if (pl.t.every(x => x === DONE)) {
            const pot = g.bet * g.players.length
            if (pot) addCoin(pl.id, pot)
            delete s.games[chat]
            return say(`🏆 ${tag(pl.id)} (${COLORS[seat]}) WIN Ludo!${pot ? `\n🎁 Reward ${fmt(pot)} Coins` : ''}`, [pl.id])
        }
        g.roll = null
        if (bonus && g.sixes < 3) {
            return say(`🎲 ${tag(pl.id)} Road ${roll} (bidak ${idx + 1}).${note}\n➕ Turn Extra! Type karein *${P}ludo-roll*`)
        }
        nextTurn()
        return say(`🎲 ${tag(pl.id)} Road ${roll} (bidak ${idx + 1}).${note}\n\n${render(g)}\n\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
    }

    if (sub === 'roll') {
        if (g.roll) return reply(`Aap pehle hi melempar Dice (${g.roll}). Select karein Piece: *${P}ludo-move <1-4>*`)
        const roll = rnd(1, 6)
        g.roll = roll
        g.sixes = roll === 6 ? g.sixes + 1 : 0
        if (g.sixes >= 3) {
            nextTurn()
            return say(`🎲 ${tag(sender)} sakta 6 teen baar berturut-turut — Turn hangus!\nTurn ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
        }
        const opts = legalMoves(g, seat, roll)
        if (!opts.length) {
            nextTurn()
            return say(`🎲 ${tag(sender)} sakta *${roll}* — maujood nahi hai Piece jo sakta Road.\nTurn ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
        }
        if (opts.length === 1) { await say(`🎲 ${tag(sender)} sakta *${roll}*. Sirf 1 step shayad, automatic executed.`); return doMove(opts[0]) }
        return say(`🎲 ${tag(sender)} sakta *${roll}*! Select karein Piece: ${opts.map(i => i + 1).join(', ')}\nType karein *${P}ludo-move <nomor>*`)
    }

    if (sub === 'move') {
        if (!g.roll) return reply(`Lempar Dice pehle: *${P}ludo-roll*`)
        const idx = num(A.args[0]) - 1
        if (!legalMoves(g, seat, g.roll).includes(idx)) return reply(`Piece wo nahi kar sakte Road. Options: ${legalMoves(g, seat, g.roll).map(i => i + 1).join(', ')}`)
        return doMove(idx)
    }

    return reply(`Command nahi known. Type karein *${P}ludo-help*.`)
}
