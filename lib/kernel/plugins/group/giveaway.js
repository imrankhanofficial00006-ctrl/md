// cr: Abdul MD
// .giveaway Reward | 10m | 2 shuru karein Lucky Draw (admin). Duration: 30s/10m/2h/1d, Amount Winner opsional (default 1)
// Agar Reward berupa number (mis. 50000), Winner automatic sakta hai paise RPG sebesar wo.
// .ikut list toh Participant
// .gapeserta dekhein Amount/list Participant
// .gaend akhiri abhi & Winner draw karein (admin)
// .gabatal cancel karein Lucky Draw (admin)
import { groupData, groupsWith, save, num, parseDuration, formatDuration, rupiah, shuffle, addMoney, rememberSock, getSock } from '../../lib/group/sosial.js'

async function finish(jid, g, sock) {
    if (g.done) return
    g.done = true
    const pool = Object.keys(g.users)
    const winners = shuffle(pool).slice(0, g.winners)
    g.result = winners
    save()
    const prizeMoney = /^\d+$/.test(g.prize) ? Number(g.prize) : 0
    if (prizeMoney) for (const w of winners) await addMoney(sock, g.users[w].jid, g.users[w].name, prizeMoney).catch(() => null)
    const mentions = winners.map(w => g.users[w].jid)
    const text = winners.length
        ? `🎉 *GIVEAWAY Khatam*\n🎁 Reward: ${prizeMoney ? '💰 ' + rupiah(prizeMoney) : g.prize}\n👥 Participant: ${pool.length}\n\n🏆 Winner:\n${winners.map((w, i) => `${i + 1}. @${w}`).join('\n')}${prizeMoney ? '\n\n_Uang ho chuka enter karein ke Wallet RPG Winner._' : '\n\n_Hubungi admin ke liye klaim Reward._'}`
        : `😢 *GIVEAWAY Khatam*\nReward: ${g.prize}\nNahi maujood hai Participant, nahi maujood hai Winner.`
    await sock.sendMessage(jid, { text, mentions }).catch(() => null)
}

if (!global.__gaSweeper) {
    global.__gaSweeper = setInterval(async () => {
        const sock = getSock(); if (!sock || !global.kdb) return
        for (const [jid, gd] of groupsWith('giveaway')) { const g = gd.giveaway; if (g && !g.done && Date.now() >= g.until) await finish(jid, g, sock) }
    }, 15000)
    global.__gaSweeper.unref?.()
}

let handler = async (m, { sock, text, command, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const gd = groupData(jid) // data group ye sirf
    const g = gd.giveaway
    const active = g && !g.done

    if (command === 'giveaway') {
        if (!isAdmin && !isOwner) return reply(global.mess.admin)
        if (active) return reply(`Abhi bhi maujood hai giveaway walking (Reward: ${g.prize}). Akhiri ke sath ${prefix}gaend`)
        const [prize, dur, win] = String(text).split('|').map(s => s.trim())
        const ms = parseDuration(dur)
        if (!prize || !ms) return reply(`Format:\n${prefix}giveaway Reward | 10m | 2\n\n• Duration: 30s, 10m, 2h, 1d\n• Winner opsional (default 1)\n• Reward number (50000) = automatic toh paise RPG`)
        const winners = Math.min(Math.max(parseInt(win) || 1, 1), 20)
        gd.giveaway = { prize, until: Date.now() + ms, winners, users: {}, by: num(m.sender), done: false }
        save()
        return reply(`🎁 *GIVEAWAY STARTED!*\n\nReward : ${/^\d+$/.test(prize) ? '💰 ' + rupiah(prize) : prize}\nWinner : ${winners}\nEnded : ${formatDuration(ms)} dobara\n\nShamil hon ke sath typing kar rahe hain *${prefix}ikut*`)
    }

    if (!active) return reply(`Nahi maujood hai giveaway on.${isAdmin ? ` Mulai: ${prefix}giveaway Reward | 10m | 1` : ''}`)

    if (command === 'ikut') {
        if (Date.now() >= g.until) { await finish(jid, g, sock); return }
        const me = num(m.sender)
        if (g.users[me]) return reply('Aap ho chuka Registered 👍')
        g.users[me] = { jid: m.sender, name: m.pushName || me }
        save()
        return reply(`✅ @${me} Official shamil hon giveaway! Total Participant: *${Object.keys(g.users).length}*`, { mentions: [m.sender] })
    }

    if (command === 'gapeserta') {
        const ids = Object.keys(g.users)
        return reply(`🎁 *${g.prize}*\n⏳ Remaining ${formatDuration(g.until - Date.now())}\n👥 Participant: ${ids.length}${ids.length ? '\n\n' + ids.slice(0, 40).map(i => `• @${i}`).join('\n') : ''}`, { mentions: ids.slice(0, 40).map(i => g.users[i].jid) })
    }

    if (!isAdmin && !isOwner) return reply(global.mess.admin)
    if (command === 'gaend') return finish(jid, g, sock)
    if (command === 'gabatal') { g.done = true; save(); return reply('Giveaway cancelled.') }
}

handler.command = ['giveaway', 'gabatal', 'gaend', 'gapeserta', 'ikut']
handler.help = ['giveaway', 'giveaway shamil hon', 'giveaway gapeserta', 'giveaway gaend', 'giveaway gabatal']
handler.tags = ['group']
handler.group = true

export default handler
