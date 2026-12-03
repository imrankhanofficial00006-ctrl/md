// cr: Abdul MD
// .poll Unwan | Option A | Option B | Option C [| 10m] banayein polling (Option 2-10, limit waqt opsional)
// .chunein <number> chunein Option (ijazat badlein Options)
// .pollhasil dekhein nateeja temporary
// .pollstop band karein polling (Creator / admin)
import { groupData, groupsWith, save, num, parseDuration, formatDuration, rememberSock, getSock } from '../../lib/group/sosial.js'

const bar = (pct, size = 10) => '█'.repeat(Math.round(pct / 100 * size)) + '░'.repeat(size - Math.round(pct / 100 * size))

function render(p) {
    const votes = Object.values(p.votes)
    const total = votes.length
    const lines = p.options.map((o, i) => {
        const c = votes.filter(v => v === i).length
        const pct = total ? Math.round(c / total * 100) : 0
        return `${i + 1}. ${o}\n   ${bar(pct)} ${pct}% (${c})`
    })
    const sisa = p.closed ? '🔒 *Closed*' : p.until ? `⏳ Remaining ${formatDuration(p.until - Date.now())}` : '♾️ Unlimited Time'
    return `╭─▣「 *POLLING* 」▣─╮\n┃ ${p.title}\n╰─────────────➤\n\n${lines.join('\n')}\n\n👥 Total awaz: ${total}\n${sisa}`
}

async function closePoll(jid, p, sock) {
    if (p.closed) return
    p.closed = true; save()
    await sock.sendMessage(jid, { text: `🏁 *Polling khatam!*\n\n${render(p)}` }).catch(() => null)
}

// pemeriksa waqt: polling jo ke zariye limit closed automatic (ek interval global)
if (!global.__pollSweeper) {
    global.__pollSweeper = setInterval(async () => {
        const sock = getSock(); if (!sock || !global.kdb) return
        for (const [jid, g] of groupsWith('poll')) { const p = g.poll; if (p && !p.closed && p.until && Date.now() >= p.until) await closePoll(jid, p, sock) }
    }, 15000)
    global.__pollSweeper.unref?.()
}

let handler = async (m, { sock, text, command, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const gd = groupData(jid) // data group ye sirf
    const p = gd.poll
    const me = num(m.sender)

    if (command === 'poll') {
        if (!text) return reply(`Format:\n${prefix}poll Unwan | Option A | Option B | Option C | 10m\n\nLimit waqt opsional mein part aakhri (30s, 10m, 2h, 1d).`)
        if (p && !p.closed && (!p.until || p.until > Date.now())) return reply(`Abhi bhi maujood hai polling on Group mein ye.\nDekhein: ${prefix}pollhasil  •  Band karein: ${prefix}pollstop`)
        const parts = text.split('|').map(s => s.trim()).filter(Boolean)
        let until = null
        if (parts.length > 3 && parseDuration(parts[parts.length - 1])) until = Date.now() + parseDuration(parts.pop())
        const [title, ...options] = parts
        if (!title || options.length < 2) return reply('Min 1 unwan aur 2 Option, dipisah Sign |')
        if (options.length > 10) return reply('Max 10 Option.')
        gd.poll = { title, options, votes: {}, by: me, until, closed: false, at: Date.now() }
        save()
        return reply(`${render(gd.poll)}\n\nSelect karein ke sath *${prefix}chunein <number>*`)
    }

    if (!p) return reply(`Abhi nahi maujood hai polling. Banayein ke sath ${prefix}poll Unwan | A | B`)
    if (!p.closed && p.until && Date.now() >= p.until) await closePoll(jid, p, sock)

    if (command === 'pollhasil') return reply(render(p))

    if (command === 'pollstop') {
        if (p.closed) return reply('Polling ho chuka closed.')
        if (me !== p.by && !isAdmin && !isOwner) return reply('Sirf Creator polling ya admin jo sakta hai close kar raha hai.')
        return closePoll(jid, p, sock)
    }

    // vote
    if (p.closed) return reply('Polling ho chuka closed.')
    const n = parseInt(text)
    if (!n || n < 1 || n > p.options.length) return reply(`Chunein number 1-${p.options.length}. Misaal: ${prefix}chunein 1`)
    const changed = me in p.votes
    p.votes[me] = n - 1
    save()
    return reply(`${changed ? 'Options change kiya ja sakta hai' : 'Voice Recorded'}: *${p.options[n - 1]}* ✅`)
}

handler.command = ['poll', 'pollhasil', 'pollstop']
handler.help = ['poll', 'poll select karein', 'poll pollhasil', 'poll pollstop']
handler.tags = ['group']
handler.group = true

export default handler
