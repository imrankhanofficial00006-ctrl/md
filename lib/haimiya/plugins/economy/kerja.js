// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — Work
 * .kerja / .work — Work ke liye sakta cash, cooldown 1 jam
 */
'use strict'
const eko = require('../../library/ekonomi')

const COOLDOWN_MS = 60 * 60 * 1000 // 1 ghanta
const REWARD = [5000, 20000]
const JOBS = [
    'nganterin pesanan ojol', 'jagain Shop Coffee', 'ngoding Feature bot',
    'nyuci Motorcycle Neighbor', 'jualan gorengan samne gang', 'toh Courier Package',
    'bantuin bongkar Item Market mein', 'live streaming game'
]

function fmtDuration(ms) {
    const s = Math.ceil(ms / 1000)
    const h = Math.floor(s / 3600)
    const mnt = Math.floor((s % 3600) / 60)
    const sec = s % 60
    const parts = []
    if (h) parts.push(`${h} jam`)
    if (mnt) parts.push(`${mnt} minute`)
    if (!h && sec) parts.push(`${sec} second`)
    return parts.join(' ') || 'sebentar dobara'
}

let handler = async (m, { Reply }) => {
    const u = eko.getUser(m.sender)
    const now = Date.now()
    const sisa = COOLDOWN_MS - (now - (u.lastKerja || 0))
    if (sisa > 0) {
        return Reply(
            `\`⌜ ⏳ Abhi bhi Thak gaya ⌟\`\n` +
            `> ◦ Aap naya sirf Work.\n` +
            `> ◦ Koshish karein dobara mein *${fmtDuration(sisa)}*.`
        )
    }

    const reward = Math.floor(REWARD[0] + Math.random() * (REWARD[1] - REWARD[0] + 1))
    const job = JOBS[Math.floor(Math.random() * JOBS.length)]
    u.lastKerja = now
    u.money += reward
    eko.logTransaksi(u, `Work (${job}) +Rp${eko.fmt(reward)}`)
    eko.saveUser(m.sender, u)

    return Reply(
        `\`⌜ 💼 Work ⌟\`\n` +
        `> ◦ Aap khatam *${job}*.\n` +
        `> ◦ Sakta hai  : *Rp${eko.fmt(reward)}*\n` +
        `> ◦ Balance  : *Rp${eko.fmt(u.money)}*`
    )
}

handler.command = ['kerja', 'work']
handler.help = ['kerja']
handler.tags = ['economy']

module.exports = handler
