// cr: Abdul MD
// ───────── lib/games/Monopoly.js ─────────
// Monopoly Nusantara 2-6 Player, Board 28 petak ke sath City-City Indonesia.
// Money mein game: 1.500 (nahi Coins RPG). Bet Coins opsional → Winner le kar ja raha hai pot.
// Win: Player aakhri jo nahi bangkrut, ya kekayaan Biggest ke baad 25 putaran.

import { store, tag, send, addCoin, coinOf, fmt, rnd, num, now, pickRandom } from './common.js'

const COLORS = ['🔴', '🟢', '🟡', '🔵', '🟣', '🟠']
const START_CASH = 1500, GO = 200, JAIL = 10, MAX_ROUNDS = 25, AFK_MS = 5 * 60 * 1000
const MULT = [1, 3, 5, 7, 10]
const data = () => { const s = store('Monopoly'); s.games ||= {}; return s }

// type: go | prop | rail | tax | chance | chest | jail | free | gojail
export const BOARD = [
    { t: 'go', n: '🏁 START' },
    { t: 'prop', n: 'Kupang', p: 60, grp: 1 }, { t: 'chest', n: '📦 Dana General' }, { t: 'prop', n: 'Mataram', p: 60, grp: 1 },
    { t: 'tax', n: '💸 Pajak Income', p: 100 }, { t: 'rail', n: '🚉 Station Gambir', p: 200 },
    { t: 'prop', n: 'Pontianak', p: 100, grp: 2 }, { t: 'chance', n: '❓ Chance' },
    { t: 'prop', n: 'Palembang', p: 100, grp: 2 }, { t: 'prop', n: 'Field', p: 120, grp: 2 },
    { t: 'jail', n: '⛓️ Prison (Visit)' },
    { t: 'prop', n: 'Makassar', p: 140, grp: 3 }, { t: 'rail', n: '🚉 Station Bandung', p: 200 },
    { t: 'prop', n: 'Banjarmasin', p: 140, grp: 3 }, { t: 'prop', n: 'Manado', p: 160, grp: 3 },
    { t: 'chest', n: '📦 Dana General' }, { t: 'free', n: '🅿️ Parkir Freely' },
    { t: 'prop', n: 'Semarang', p: 180, grp: 4 }, { t: 'chance', n: '❓ Chance' },
    { t: 'prop', n: 'Medan', p: 180, grp: 4 }, { t: 'rail', n: '🚉 Station Senen', p: 200 },
    { t: 'prop', n: 'Surabaya', p: 200, grp: 4 }, { t: 'gojail', n: '👮 Enter karein Prison' },
    { t: 'prop', n: 'Yogyakarta', p: 240, grp: 5 }, { t: 'prop', n: 'Bandung', p: 260, grp: 5 },
    { t: 'tax', n: '💎 Pajak Item Mewah', p: 150 },
    { t: 'prop', n: 'Jakarta', p: 300, grp: 6 }, { t: 'prop', n: 'Bali', p: 320, grp: 6 }
]
const GROUPS = {}
BOARD.forEach((b, i) => { if (b.grp) (GROUPS[b.grp] ||= []).push(i) })

const owns = (g, pi, idx) => g.own[idx] && g.own[idx].o === pi
const fullSet = (g, pi, idx) => GROUPS[BOARD[idx].grp].every(i => owns(g, pi, i))
export const rentOf = (g, idx) => {
    const b = BOARD[idx], o = g.own[idx]
    if (!o) return 0
    if (b.t === 'rail') return 25 * 2 ** (BOARD.map((x, i) => (x.t === 'rail' && owns(g, o.o, i) ? 1 : 0)).reduce((a, c) => a + c, 0) - 1)
    const base = Math.ceil(b.p / 10)
    return base * MULT[o.h] * (o.h === 0 && fullSet(g, o.o, idx) ? 2 : 1)
}
const worth = (g, pi) => {
    const p = g.players[pi]
    let w = p.cash
    for (const [i, o] of Object.entries(g.own)) if (o.o === pi) w += BOARD[i].p + o.h * Math.floor(BOARD[i].p / 2)
    return w
}
const alive = (g) => g.players.filter(p => p.alive)

const CARDS = [
    ['🎁 Menang lomba! Terima 100.', (g, p) => { p.cash += 100 }],
    ['🎁 Bonus tahunan! Terima 150.', (g, p) => { p.cash += 150 }],
    ['🩺 Biaya dokter. Bayar 80.', (g, p) => { p.cash -= 80 }],
    ['🚓 Ditilang. Bayar 50.', (g, p) => { p.cash -= 50 }],
    ['🚀 Maju ke START! Terima 200.', (g, p) => { p.pos = 0; p.cash += GO }],
    ['🚶 Maju 3 petak.', (g, p, env) => { env.move = 3 }],
    ['⏪ Mundur 3 petak.', (g, p, env) => { env.move = -3 }],
    ['⛓️ Langsung ke penjara!', (g, p) => { p.pos = JAIL; p.jail = 1 }],
    ['🎂 Ulang tahun! Tiap pemain memberimu 20.', (g, p) => { for (const o of alive(g)) if (o !== p) { const a = Math.min(20, Math.max(0, o.cash)); o.cash -= a; p.cash += a } }],
    ['🏘️ Iuran RT. Bayar 30 ke tiap pemain.', (g, p) => { for (const o of alive(g)) if (o !== p) { p.cash -= 30; o.cash += 30 } }]
]

export function render(g) {
    const rows = g.players.map((p, i) => {
        const props = Object.entries(g.own).filter(([, o]) => o.o === i).map(([k, o]) => `${BOARD[k].n}${o.h ? '🏠'.repeat(Math.min(o.h, 3)) + (o.h === 4 ? '🏨' : '') : ''}`)
        return `${COLORS[i]} ${tag(p.id)}${p.alive ? '' : ' ☠️'}${g.started && g.turn === i ? ' 👈' : ''}\n   💰 ${fmt(p.cash)} • 📍 ${BOARD[p.pos].n}${p.jail ? ' (mein Prison)' : ''}\n   🏘️ ${props.length ? props.join(', ') : '-'}`
    })
    return rows.join('\n')
}

export async function monopoliRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    if (!m.isGroup) return reply('Ye Command sirf Group mein use ho sakta hai.')
    const chat = m.chat
    const s = data()
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const pi = g ? g.players.findIndex(p => p.id === sender) : -1
    const isHost = () => g && (sender === g.host || A.isAdmins || A.isOwner)

    if (sub === 'help') return say(`🎩 *Monopoly Nusantara*\n\n• ${P}Monopoly [Bet] — ke liye Game\n• ${P}Monopoly-join / ${P}monopoli-start\n• ${P}Monopoly-roll — lempar Dice\n• ${P}Monopoly-Buy karein — Buy karein petak jo aap injak\n• ${P}Monopoly-ke zariye — nahi toh Buy karein\n• ${P}Monopoly-wake up <kota> — wake up House (zaroorat hai 1 set Color, Max 4 level)\n• ${P}Monopoly-Sell karein <kota> — Sell karein Bank mein (50% Price)\n• ${P}Monopoly-Pay karein — Pay karein 50 nikalne ke liye Prison\n• ${P}Monopoly-board — status tamam Player\n• ${P}Monopoly-stop\n\nMoney start ${fmt(START_CASH)}. Ke zariye START +${GO}. Dice kembar = Road dobara (3x kembar = Prison). Win: Opponent bangkrut tamam, ya terkaya ke baad ${MAX_ROUNDS} putaran. Winner le kar ja raha hai Bet Coins (agar maujood hai).`, [])

    if (sub === 'create') {
        if (g) return reply(`Pehle se maujood hai Game. Type karein *${P}monopoli-join*.`)
        const bet = Math.max(0, num(A.args[0], 0))
        if (bet && coinOf(sender) < bet) return reply(`Koinmu kam ke liye Bet ${fmt(bet)}.`)
        if (bet) addCoin(sender, -bet)
        s.games[chat] = { host: sender, bet, players: [{ id: sender, cash: START_CASH, pos: 0, jail: 0, alive: true }], own: {}, started: false, turn: 0, rolled: false, pending: null, doubles: 0, turns: 0, last: now() }
        return say(`🎩 *Monopoly Nusantara* created ki taraf se ${tag(sender)}${bet ? ` • Bet ${fmt(bet)} koin/pemain` : ''}\nType karein *${P}Monopoly-join* (2-6 Player), host type karein *${P}monopoli-start*.`, [sender])
    }
    if (!g) return reply(`Abhi maujood nahi hai Game. Type karein *${P}monopoli*.`)

    const pot = () => g.bet * g.players.length
    const cur = () => g.players[g.turn]

    const finish = async (wi, why) => {
        const w = g.players[wi]
        if (pot()) addCoin(w.id, pot())
        delete s.games[chat]
        return say(`🏆 *${tag(w.id)} WON Monopoly!* ${why}${pot() ? `\n🎁 Reward ${fmt(pot())} Coins` : ''}\n\nKekayaan end:\n${g.players.map((p, i) => `${COLORS[i]} ${tag(p.id)}: ${fmt(worth(g, i))}`).join('\n')}`, g.players.map(p => p.id))
    }
    const bankrupt = async (i, to) => {
        const p = g.players[i]
        p.alive = false
        let note = `💥 ${tag(p.id)} BANGKRUT!`
        if (to != null) { g.players[to].cash += Math.max(0, p.cash) ; note += ` Aset taken alih ${tag(g.players[to].id)}.` }
        p.cash = 0
        for (const [k, o] of Object.entries(g.own)) if (o.o === i) { if (to != null) g.own[k] = { o: to, h: o.h }; else delete g.own[k] }
        await say(note)
        const left = alive(g)
        if (left.length === 1) return finish(g.players.indexOf(left[0]), 'Tamam Opponent bangkrut.')
        return null
    }
    const endTurn = async () => {
        g.pending = null; g.rolled = false; g.doubles = 0
        let n = 0
        do { g.turn = (g.turn + 1) % g.players.length; n++ } while (!cur().alive && n <= g.players.length)
        g.turns++
        g.last = now()
        if (g.turns >= MAX_ROUNDS * alive(g).length) {
            const best = g.players.map((_, i) => i).filter(i => g.players[i].alive).sort((a, b) => worth(g, b) - worth(g, a))[0]
            return finish(best, `Limit ${MAX_ROUNDS} putaran Achieved — wo jo terkaya.`)
        }
        return say(`➡️ Turn ${tag(cur().id)} ${COLORS[g.turn]} — *${P}monopoli-roll*${cur().jail ? ` (mein Prison: lempar Dice kembar, ya *${P}Monopoly-Pay karein* 50)` : ''}`)
    }
    const after = async () => {
        if (g.pending) return null
        if (g.doubles > 0 && cur().alive && !cur().jail) return say(`🎲 Dice kembar! ${tag(cur().id)} Road dobara — *${P}monopoli-roll*`).then(() => { g.rolled = false })
        return endTurn()
    }

    const land = async (i) => {
        const p = g.players[i]
        const b = BOARD[p.pos]
        let text = `${COLORS[i]} ${tag(p.id)} mendarat di *${b.n}*`
        const env = {}
        switch (b.t) {
            case 'prop': case 'rail': {
                const o = g.own[p.pos]
                if (!o) {
                    if (p.cash >= b.p) { g.pending = { idx: p.pos }; text += ` (harga ${fmt(b.p)}, uangmu ${fmt(p.cash)})\nBuy karein: *${P}Monopoly-Buy karein* • Lewati: *${P}monopoli-lewat*` }
                    else text += `\nMoney kaafi nahi hai buy karne ke liye (${fmt(b.p)}).`
                } else if (o.o === i) text += '\nPetak milikmu khud.'
                else {
                    const rent = rentOf(g, p.pos)
                    const owner = g.players[o.o]
                    if (p.cash >= rent) { p.cash -= rent; owner.cash += rent; text += `\n💸 Pay karein Rent ${fmt(rent)} ke ${tag(owner.id)}.` }
                    else { await say(text + `\n💸 Rent ${fmt(rent)} nahi sanggup paid!`); return bankrupt(i, o.o) }
                }
                break
            }
            case 'tax':
                if (p.cash >= b.p) { p.cash -= b.p; text += `\n💸 Pay karein pajak ${fmt(b.p)}.` }
                else { await say(text + '\n💸 Nahi sanggup Pay karein pajak!'); return bankrupt(i, null) }
                break
            case 'gojail': p.pos = JAIL; p.jail = 1; g.doubles = 0; text += '\n⛓️ Aap enter karein Prison!'; break
            case 'chance': case 'chest': {
                const [msg, fn] = pickRandom(CARDS)
                fn(g, p, env)
                text += `\n${msg}`
                if (p.cash < 0) { await say(text); return bankrupt(i, null) }
                break
            }
            default: break
        }
        await say(text)
        if (env.move) {
            p.pos = (p.pos + env.move + BOARD.length) % BOARD.length
            if (env.move > 0 && p.pos < env.move) { p.cash += GO }
            return land(i)
        }
        return null
    }

    // AFK: Turn dilewati automatic
    if (g.started && now() - g.last > AFK_MS && cur()) {
        g.last = now()
        await say(`⏰ ${tag(cur().id)} AFK, Turn dilewati.`)
        const wasJail = false
        void wasJail
        return endTurn()
    }

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Game ho chuka walking.')
            if (pi >= 0) return reply('Aap pehle hi join ho gaya.')
            if (g.players.length >= 6) return reply('Player full (6).')
            if (g.bet) { if (coinOf(sender) < g.bet) return reply(`Koinmu kam ke liye Bet ${fmt(g.bet)}.`); addCoin(sender, -g.bet) }
            g.players.push({ id: sender, cash: START_CASH, pos: 0, jail: 0, alive: true })
            return say(`✅ ${tag(sender)} join ho gaya ke taur par ${COLORS[g.players.length - 1]} (${g.players.length}/6)`)
        }
        case 'start': {
            if (g.started) return reply('Ho chuka started.')
            if (!isHost()) return reply('Sirf host/admin jo sakta start kar raha hai.')
            if (g.players.length < 2) return reply('Min 2 Player.')
            g.started = true; g.turn = 0; g.last = now()
            return say(`🎩 Monopoly started!\n\n${render(g)}\n\nGiliran ${tag(cur().id)} — *${P}monopoli-roll*`)
        }
        case 'board': return say(`🎩 *Monopoly Nusantara*${pot() ? ` • pot ${fmt(pot())} Coins` : ''}\n\n${render(g)}`)
        case 'stop': {
            if (!isHost()) return reply('Sirf host/admin jo sakta stop kar raha hai.')
            if (g.bet) for (const p of g.players) addCoin(p.id, g.bet)
            delete s.games[chat]
            return say(`🛑 Monopoly stopped.${g.bet ? ' Bet returned.' : ''}`)
        }
    }

    if (!g.started) return reply(`Abhi start nahi hua. Host type karein *${P}monopoli-start*.`)
    if (pi < 0 || !g.players[pi].alive) return reply('Aap nahi Player Active.')
    if (pi !== g.turn) return reply(`Abhi Turn ${tag(cur().id)}.`)
    const me = g.players[pi]

    switch (sub) {
        case 'bayar': {
            if (!me.jail) return reply('Aap nahi mein Prison.')
            if (g.rolled) return reply('Ho chuka melempar Dice.')
            if (me.cash < 50) return reply('Money kaafi nahi hai (50).')
            me.cash -= 50; me.jail = 0
            return say(`🔓 ${tag(sender)} paying 50 aur freely se Prison. Type karein *${P}monopoli-roll*.`)
        }
        case 'roll': {
            if (g.rolled) return reply('Aap pehle hi melempar Dice Turn ye.')
            if (g.pending) return reply(`Putuskan pehle: *${P}Monopoly-Buy karein* ya *${P}monopoli-lewat*.`)
            const d1 = rnd(1, 6), d2 = rnd(1, 6), dbl = d1 === d2
            g.rolled = true
            let head = `🎲 ${tag(sender)} melempar ${d1} + ${d2} = *${d1 + d2}*${dbl ? ' (kembar!)' : ''}`
            if (me.jail) {
                if (dbl) { me.jail = 0; head += ' — freely se Prison!' }
                else if (me.jail >= 3) { me.jail = 0; me.cash -= 50; head += ' — 3 Turn habis, Pay karein 50 & exit.' }
                else { me.jail++; await say(head + ' — abhi bhi mein Prison.'); return endTurn() }
            }
            if (dbl) g.doubles++; else g.doubles = 0
            if (g.doubles >= 3) { me.pos = JAIL; me.jail = 1; g.doubles = 0; await say(head + '\n🚨 3x kembar! Enter karein Prison.'); return endTurn() }
            const old = me.pos
            me.pos = (me.pos + d1 + d2) % BOARD.length
            if (me.pos < old) { me.cash += GO; head += `\n🏁 Ke zariye START +${GO}` }
            await say(head)
            const r = await land(pi)
            if (!s.games[chat]) return r
            return after()
        }
        case 'beli': {
            if (!g.pending) return reply('Maujood nahi hai petak jo buy ho sakta hai.')
            const b = BOARD[g.pending.idx]
            if (me.cash < b.p) return reply('Money kaafi nahi hai.')
            me.cash -= b.p; g.own[g.pending.idx] = { o: pi, h: 0 }
            g.pending = null
            await say(`🏠 ${tag(sender)} buying *${b.n}* seharga ${fmt(b.p)}. Remaining Money ${fmt(me.cash)}.`)
            return after()
        }
        case 'lewat': {
            if (!g.pending) return reply('Maujood nahi hai jo zaroorat dilewati.')
            g.pending = null
            await say(`⏭️ ${tag(sender)} nahi buying.`)
            return after()
        }
        case 'bangun': case 'jual': {
            if (g.pending) return reply('Complete karein pehle Purchase petak.')
            if (g.rolled) return reply(`Sirf sakta pehle melempar Dice (*${P}monopoli-${sub}* mein start giliranmu).`)
            const q = A.args.join(' ').toLowerCase()
            const idx = BOARD.findIndex(b => (b.t === 'prop' || b.t === 'rail') && b.n.toLowerCase().includes(q) && q)
            if (idx < 0) return reply(`Batayein Name City, example: *${P}monopoli-${sub} jakarta*`)
            if (!owns(g, pi, idx)) return reply('Wo nahi petakmu.')
            const o = g.own[idx]
            if (sub === 'bangun') {
                if (BOARD[idx].t !== 'prop') return reply('Station nahi kar sakte built.')
                if (!fullSet(g, pi, idx)) return reply('Aapko zaroori hai menguasai tamam City ek Color pehle.')
                if (o.h >= 4) return reply('Ho chuka level Max (hotel).')
                const cost = Math.floor(BOARD[idx].p / 2)
                if (me.cash < cost) return reply(`Money kaafi nahi hai (${fmt(cost)}).`)
                me.cash -= cost; o.h++
                return say(`🏗️ ${tag(sender)} building mein *${BOARD[idx].n}* (level ${o.h}/4, sewa ${fmt(rentOf(g, idx))}). Fee ${fmt(cost)}.`)
            }
            const gain = Math.floor((BOARD[idx].p + o.h * Math.floor(BOARD[idx].p / 2)) / 2)
            me.cash += gain; delete g.own[idx]
            return say(`💱 ${tag(sender)} selling *${BOARD[idx].n}* Bank mein seharga ${fmt(gain)}.`)
        }
    }
    return reply(`Command nahi known. Type karein *${P}monopoli-help*.`)
}
