// cr: Abdul MD
// ───────── lib/games/ceme.js ─────────
// Ceme (remi 2 Card, sakta add karein 1) — Player Opponent bandar. Score = Amount Points % 10.
// A=1, 2-9 ke mutabiq Number, 10/J/Q/K=0. Dua Card worth 9 = "Card Dead" (Pay karein x2).
// Jaminan: har Player depositing 2x Bet (Remaining returned), bandar depositing 2x Bet x Amount Player.

import { store, tag, send, dm, addCoin, coinOf, fmt, num } from './common.js'
import { newDeck, handName } from './cards.js'

const data = () => { const s = store('ceme'); s.games ||= {}; return s }
export const pts = (c) => c.r === 12 ? 1 : c.r <= 7 ? c.r + 2 : 0 // r: 0='2'..7='9',8='10',9-11 J/Q/K=0,12=A
export const value = (cards) => cards.reduce((a, c) => a + pts(c), 0) % 10
export const natural = (cards) => cards.length === 2 && value(cards) === 9

export function settleCeme(g) {
    const bandar = g.bandar
    const bn = natural(bandar.cards), bv = value(bandar.cards)
    let bandarGet = 2 * g.bet * g.players.length
    const rows = g.players.map(p => {
        const pv = value(p.cards), pn = natural(p.cards)
        let d = 0
        if (pn && !bn) d = 2 * g.bet
        else if (bn && !pn) d = -2 * g.bet
        else if (pv > bv) d = g.bet
        else if (pv < bv) d = -g.bet
        bandarGet -= d
        return { p, pv, pn, d, refund: 2 * g.bet + d }
    })
    return { rows, bv, bn, bandarGet }
}

export async function cemeRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    if (!m.isGroup) return reply('Ye Command sirf Group mein use ho sakta hai.')
    const chat = m.chat
    const s = data()
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? [g.host, ...g.players.map(p => p.id)] : []))
    const refundAll = () => {
        for (const p of g.players) addCoin(p.id, 2 * g.bet)
        if (g.started) addCoin(g.host, 2 * g.bet * g.players.length)
    }
    const isHost = () => g && (sender === g.host || A.isAdmins || A.isOwner)

    if (sub === 'help') return say(`🎴 *Ceme*\n\n• ${P}ceme <taruhan> — toh bandar & open karein Table\n• ${P}ceme-join — shamil hon melawan bandar (Max 8)\n• ${P}ceme-start — ke liye Card (host)\n• ${P}ceme-hit — add karein 1 Card (Max 3 Card)\n• ${P}ceme-stand — sirf\n• ${P}ceme-hand — send karein repeat Card via DM\n• ${P}ceme-open — open karein Card (host, paksa)\n• ${P}ceme-stop — cancel karein & return karein Coins\n\nScore = Amount Points % 10 (A=1, 10/J/Q/K=0). Dua Card worth 9 = *Card Dead*: Pay karein x2. Seri = maujood nahi hai jo Pay karein. Bandar automatic add karein Card agar nilainya ≤ 4. Har Player depositing jaminan 2x Bet (Remaining returned).`, [])

    if (sub === 'create') {
        if (g) return reply(`Pehle se maujood hai Table ceme. Type karein *${P}ceme-join*.`)
        const bet = num(A.args[0])
        if (Number.isNaN(bet) || bet < 10) return reply(`Format: *${P}ceme <taruhan min 10>*`)
        s.games[chat] = { host: sender, bet, players: [], started: false, bandar: null, deck: null }
        return say(`🎴 *Ceme* opened! Bandar: ${tag(sender)}\nTaruhan: ${fmt(bet)} Coins/Player (jaminan ${fmt(bet * 2)})\nType karein *${P}ceme-join* ke liye melawan bandar.`, [sender])
    }
    if (!g) return reply(`Abhi maujood nahi hai Table ceme. Type karein *${P}ceme <taruhan>*.`)
    const pl = g.players.find(p => p.id === sender)

    const settle = async () => {
        while (value(g.bandar.cards) <= 4 && g.bandar.cards.length < 3 && !natural(g.bandar.cards)) g.bandar.cards.push(g.deck.pop())
        const r = settleCeme(g)
        for (const row of r.rows) addCoin(row.p.id, row.refund)
        addCoin(g.host, r.bandarGet)
        delete s.games[chat]
        const lines = r.rows.map(x => `${tag(x.p.id)}: ${handName(x.p.cards)} = *${x.pv}*${x.pn ? ' 🌟Card Dead' : ''} → ${x.d > 0 ? `Win +${fmt(x.d)}` : x.d < 0 ? `Lose ${fmt(x.d)}` : 'seri'}`)
        const net = r.bandarGet - 2 * g.bet * g.players.length
        return say(`🎴 *Result Ceme*\nBandar ${tag(g.host)}: ${handName(g.bandar.cards)} = *${r.bv}*${r.bn ? ' 🌟Card Dead' : ''}\n\n${lines.join('\n')}\n\nBandar ${net >= 0 ? 'Profit' : 'Loss'} ${fmt(Math.abs(net))} Coins`, [g.host, ...g.players.map(p => p.id)])
    }
    const checkAllDone = async () => (g.players.every(p => p.done) ? settle() : null)

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Game ho chuka started.')
            if (sender === g.host) return reply('Aap bandar, zaroorat nahi hai join.')
            if (pl) return reply('Aap pehle hi join.')
            if (g.players.length >= 8) return reply('Table full (8).')
            if (coinOf(sender) < 2 * g.bet) return reply(`Koinmu kam ke liye jaminan ${fmt(2 * g.bet)}.`)
            addCoin(sender, -2 * g.bet)
            g.players.push({ id: sender, cards: [], done: false })
            return say(`✅ ${tag(sender)} shamil hon melawan bandar (${g.players.length} pemain)`)
        }
        case 'start': {
            if (g.started) return reply('Ho chuka started.')
            if (!isHost()) return reply('Sirf host/admin jo sakta start kar raha hai.')
            if (!g.players.length) return reply('Abhi maujood nahi hai Player jo join.')
            const need = 2 * g.bet * g.players.length
            if (coinOf(g.host) < need) return reply(`Coins bandar kam ke liye jaminan ${fmt(need)}.`)
            addCoin(g.host, -need)
            g.started = true; g.deck = newDeck()
            g.bandar = { cards: [g.deck.pop(), g.deck.pop()] }
            for (const p of g.players) p.cards = [g.deck.pop(), g.deck.pop()]
            let failed = []
            for (const p of g.players) {
                const ok = await dm(A, p.id, `🎴 *Ceme* — kartumu: ${handName(p.cards)} = *${value(p.cards)}*${natural(p.cards) ? ' 🌟Card Dead!' : ''}\nReply karein Group mein: *${P}ceme-hit* (add karein) ya *${P}ceme-stand* (sirf)`)
                if (!ok) failed.push(p.id)
                if (natural(p.cards)) p.done = true
            }
            await say(`🎴 Card dibagi! Check karein chat Private.${failed.length ? `\n⚠️ Failed DM: ${failed.map(tag).join(', ')} — chat bot pehle phir type karein *${P}ceme-hand*.` : ''}\nPlayer: type karein *${P}ceme-hit* ya *${P}ceme-stand*.`)
            return checkAllDone()
        }
        case 'hand': {
            if (!pl || !g.started) return reply('Aap nahi ho raha main.')
            const ok = await dm(A, sender, `🎴 Kartumu: ${handName(pl.cards)} = *${value(pl.cards)}*`)
            return reply(ok ? '📩 Sent via chat Private.' : '❌ Failed DM. Chat bot pehle.')
        }
        case 'hit': case 'stand': {
            if (!g.started) return reply('Abhi start nahi hua.')
            if (!pl) return reply('Aap nahi Player.')
            if (pl.done) return reply('Aap pehle hi complete.')
            if (sub === 'hit') {
                pl.cards.push(g.deck.pop())
                await dm(A, sender, `🎴 Kartumu: ${handName(pl.cards)} = *${value(pl.cards)}*`)
                pl.done = true
                await say(`➕ ${tag(sender)} add kar raha hai Card.`)
            } else { pl.done = true; await say(`✋ ${tag(sender)} cukup.`) }
            return checkAllDone()
        }
        case 'open': {
            if (!g.started) return reply('Abhi start nahi hua.')
            if (!isHost()) return reply('Sirf host/admin jo sakta open kar raha hai.')
            return settle()
        }
        case 'stop': {
            if (!isHost()) return reply('Sirf host/admin jo sakta cancel kar raha hai.')
            refundAll(); delete s.games[chat]
            return say('🛑 Table ceme cancelled, tamam jaminan returned.')
        }
    }
    return reply(`Command nahi known. Type karein *${P}ceme-help*.`)
}
