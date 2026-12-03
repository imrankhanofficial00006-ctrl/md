// cr: Abdul MD
// ───────── lib/games/undercover.js ─────────
// Undercover (3-12 Player). Tamam Player sakta Word ke zariye DM. Warga sakta Word A,
// undercover sakta Word B (milta julta). Bergiliran dein 1 Hint, phir voting kaun undercover.
// Warga Win agar tamam undercover tersingkir; undercover Win agar Remaining ≤ 2 Player.

import { store, tag, send, sendTo, addCoin, num, shuffle, pickRandom } from './common.js'

const REWARD = 150
const data = () => { const s = store('undercover'); s.games ||= {}; return s }

export const WORDS = [
    ['Kopi', 'Teh'], ['Bakso', 'Mie Ayam'], ['Motor', 'Sepeda'], ['Sepatu', 'Sandal'], ['Pantai', 'Kolam Renang'],
    ['Dokter', 'Perawat'], ['Guru', 'Dosen'], ['Nasi Goreng', 'Mie Goreng'], ['WhatsApp', 'Telegram'], ['Mobil', 'Bus'],
    ['Kucing', 'Harimau'], ['Pisang', 'Mangga'], ['Hujan', 'Embun'], ['Sungai', 'Danau'], ['Gitar', 'Ukulele'],
    ['Pesawat', 'Helikopter'], ['Sekolah', 'Kampus'], ['Susu', 'Yogurt'], ['Es Krim', 'Es Batu'], ['Kursi', 'Sofa'],
    ['Handphone', 'Tablet'], ['Rendang', 'Semur'], ['Batik', 'Songket'], ['Gunung', 'Bukit'], ['Roti', 'Kue'],
    ['Polisi', 'Satpam'], ['Pizza', 'Burger'], ['Sabun', 'Shampoo'], ['Kamera', 'Cermin'], ['Bioskop', 'Teater'],
    ['Ayam', 'Bebek'], ['Jam Tangan', 'Gelang'], ['Laptop', 'Komputer'], ['Payung', 'Jas Hujan'], ['Apel', 'Jeruk']
]

export const roleCount = (n) => (n >= 7 ? 2 : 1)

const alive = (g) => g.players.filter(p => p.alive)
const list = (g) => g.players.map((p, i) => `${i + 1}. ${tag(p.id)}${p.alive ? '' : ' ☠️'}`).join('\n')

export async function undercoverRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    const s = data()

    if (sub === 'word') {
        const entry = Object.values(s.games).find(gg => gg.started && gg.players.some(p => p.id === sender))
        if (!entry) return reply('Aap nahi ho raha shamil hon Game Undercover.')
        const me = entry.players.find(p => p.id === sender)
        return reply(`🕵️ Katamu: *${me.word}*`)
    }
    if (!m.isGroup) return reply('Ye Command sirf Group mein use ho sakta hai (siwaye undercover-word).')
    const chat = m.chat
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const isHost = () => g && (sender === g.host || A.isAdmins || A.isOwner)

    if (sub === 'help') return say(`🕵️ *Undercover*\n\n• ${P}undercover — ke liye Game (3-12 Player)\n• ${P}undercover-join — join ho gaya\n• ${P}undercover-start — start karein (host)\n• ${P}undercover-hint <kata> — dein Hint waqt gilirannya (Max 3 Word)\n• ${P}undercover-vote <nomor> — voting\n• ${P}undercover-word — send karein repeat katamu via DM\n• ${P}undercover-status — status & Hint\n• ${P}undercover-stop\n\nTamam sakta Word ke zariye DM. Mayoritas sakta Word wohi, lekin maujood hai ${'1-2'} *undercover* ke sath Word jo MILTA JULTA. Dein Hint baghair mentioning katamu seedha, phir vote kaun jo sab se mencurigakan. Mat pahunch gaya ketahuan agar aap undercover!`, [])

    if (sub === 'create') {
        if (g) return reply(`Pehle se maujood hai Game. Type karein *${P}undercover-join*.`)
        s.games[chat] = { host: sender, players: [{ id: sender, alive: true, word: '', under: false }], started: false, phase: 'lobby', round: 1, turn: 0, hints: [], votes: {} }
        return say(`🕵️ *Undercover* created ki taraf se ${tag(sender)}\nType karein *${P}undercover-join* (min 3, Max 12), phir host *${P}undercover-start*.`, [sender])
    }
    if (!g) return reply(`Abhi maujood nahi hai Game. Type karein *${P}undercover*.`)
    const idx = g.players.findIndex(p => p.id === sender)

    const nextSpeaker = () => {
        for (let i = g.turn; i < g.players.length; i++) if (g.players[i].alive) { g.turn = i; return i }
        return -1
    }
    const startRound = async () => {
        g.phase = 'hint'; g.turn = 0; g.hints = []; g.votes = {}
        const i = nextSpeaker()
        return say(`🔁 *Round ${g.round}* — Player Alive:\n${list(g)}\n\nTurn de raha hai Hint: ${tag(g.players[i].id)} → *${P}undercover-hint <kata>*`)
    }
    const end = async (winner) => {
        const winners = g.players.filter(p => p.under === (winner === 'under'))
        winners.forEach(p => addCoin(p.id, REWARD))
        delete s.games[chat]
        const [a, b] = g.words
        return say(`🏁 *Undercover complete!* ${winner === 'under' ? '🕵️ UNDERCOVER Win!' : '🎉 WARGA Win!'}\nWord warga: *${a}* • Word undercover: *${b}*\n\n${g.players.map(p => `${p.under ? '🕵️' : '👤'} ${tag(p.id)} (${p.word})${p.alive ? '' : ' ☠️'}`).join('\n')}\n\n🎁 Winner +${REWARD} Coins`)
    }
    const resolveVote = async () => {
        const c = {}
        for (const t of Object.values(g.votes)) c[t] = (c[t] || 0) + 1
        const top = Math.max(0, ...Object.values(c))
        const lead = Object.entries(c).filter(([, n]) => n === top).map(([t]) => +t)
        let text = '⚖️ *Result voting*\n' + Object.entries(c).map(([t, n]) => `${tag(g.players[t].id)}: ${n}`).join('\n') + '\n\n'
        if (lead.length !== 1) {
            text += 'Seri! Maujood nahi hai jo tersingkir.'
            g.round++
            await say(text)
            return startRound()
        }
        const out = g.players[lead[0]]; out.alive = false
        text += `${tag(out.id)} tersingkir — dia ${out.under ? '🕵️ *UNDERCOVER*' : '👤 *warga*'} (kata: ${out.word}).`
        await say(text)
        if (!g.players.some(p => p.alive && p.under)) return end('civil')
        if (alive(g).length <= 2) return end('under')
        g.round++
        return startRound()
    }

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Game ho chuka walking.')
            if (idx >= 0) return reply('Aap pehle hi join ho gaya.')
            if (g.players.length >= 12) return reply('Player full.')
            g.players.push({ id: sender, alive: true, word: '', under: false })
            return say(`✅ ${tag(sender)} join ho gaya (${g.players.length} pemain)`)
        }
        case 'start': {
            if (g.started) return reply('Ho chuka started.')
            if (!isHost()) return reply('Sirf host/admin jo sakta start kar raha hai.')
            if (g.players.length < 3) return reply('Min 3 Player.')
            const pair = shuffle([...pickRandom(WORDS)])
            const [civ, und] = pair
            g.words = [civ, und]
            const unders = new Set(shuffle(g.players.map((_, i) => i)).slice(0, roleCount(g.players.length)))
            g.players.forEach((p, i) => { p.under = unders.has(i); p.word = p.under ? und : civ; p.alive = true })
            g.started = true
            const failed = []
            for (const p of g.players) if (!(await sendTo(A, p.id, `🕵️ *Undercover* — katamu: *${p.word}*\nMat beritahu kaun pun! Dein Hint Group mein waqt gilirannya.`))) failed.push(p.id)
            await say(`🕵️ *Undercover started!* ${g.players.length} pemain, ${unders.size} undercover.\nWord ho chuka sent ke zariye chat Private.${failed.length ? `\n⚠️ Failed DM: ${failed.map(tag).join(', ')} — chat bot phir type karein *${P}undercover-word* chat mein Private.` : ''}`)
            return startRound()
        }
        case 'status': {
            if (!g.started) return say(`Player (${g.players.length}):\n${list(g)}`)
            return say(`Round ${g.round} • fase ${g.phase === 'hint' ? 'Hint' : 'voting'}\n${list(g)}\n\nPetunjuk:\n${g.hints.map(h => `• ${tag(h.id)}: ${h.text}`).join('\n') || '(abhi maujood nahi hai)'}`)
        }
        case 'hint': {
            if (!g.started || g.phase !== 'hint') return reply('Abhi nahi fase Hint.')
            const i = nextSpeaker()
            if (idx !== i) return reply(`Abhi Turn ${tag(g.players[i].id)}.`)
            const text = A.args.join(' ').trim()
            if (!text || A.args.length > 3) return reply('Dein Hint 1-3 Word.')
            if (text.toLowerCase() === g.players[idx].word.toLowerCase()) return reply('Mat mention katamu seedha!')
            g.hints.push({ id: sender, text })
            g.turn = i + 1
            const nx = nextSpeaker()
            if (nx === -1) {
                g.phase = 'vote'
                return say(`💬 Hint Round ${g.round}:\n${g.hints.map(h => `• ${tag(h.id)}: *${h.text}*`).join('\n')}\n\n🗳️ Saatnya voting! *${P}undercover-vote <nomor>*\n${list(g)}`)
            }
            return say(`✅ ${tag(sender)}: *${text}*\nGiliran ${tag(g.players[nx].id)} → *${P}undercover-hint <kata>*`)
        }
        case 'vote': {
            if (!g.started || g.phase !== 'vote') return reply('Abhi nahi fase voting.')
            if (idx < 0 || !g.players[idx].alive) return reply('Aap nahi sakta voting.')
            const n = num(A.args[0]) - 1
            if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return reply(`Number valid nahi hai:\n${list(g)}`)
            if (n === idx) return reply('Nahi kar sakte select kar raha hai khud khud.')
            g.votes[idx] = n
            const count = Object.keys(g.votes).length
            await say(`🗳️ ${tag(sender)} ho chuka select kar raha hai (${count}/${alive(g).length})`)
            if (count >= alive(g).length) return resolveVote()
            return null
        }
        case 'stop': {
            if (!isHost()) return reply('Sirf host/admin jo sakta stop kar raha hai.')
            delete s.games[chat]
            return say('🛑 Undercover stopped.')
        }
    }
    return reply(`Command nahi known. Type karein *${P}undercover-help*.`)
}
