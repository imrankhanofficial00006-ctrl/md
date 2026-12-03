// cr: Abdul MD
// .misi -> 3 Mission Random per din (reset 00:00 WIB)
// .misi klaim -> lein Reward Mission jo ho chuka khatam (+ bonus agar ke-3 Mission khatam)
// Progres calculated automatic ki taraf se handler.js (lib/engine/features.js -> trackMisi), nahi zaroorat hai lapor manual.
import { adapt } from '../../lib/engine/plugins.js'
import { cfg, MISI, misiDenganProgres, beri, boostReward, happy, happyBanner, fiturFmt as fmt, wibDate } from '../../lib/engine/features.js'

const bar = (a, b, len = 8) => {
    const on = Math.round((Math.max(0, Math.min(a, b)) / Math.max(1, b)) * len)
    return ''.repeat(on) + '🤍'.repeat(len - on)
}

const teksHadiah = (r) => Object.entries(r).filter(([, v]) => v).map(([k, v]) => `${{ limit: '🎫', money: '💹', exp: '' }[k] || k} ${fmt(v)}`).join(' ')

let handler = async (m, { args, usedPrefix }) => {
    const c = cfg('Mission')
    if (!c.on) return m.reply('Feature Mission ho raha turned OFF.')

    const user = global.kdb.data.users[m.sender]
    const ms = misiDenganProgres(user)
    const klaim = /^(klaim|claim|ambil)$/i.test(args[0] || '')

    if (klaim) {
        const siap = ms.list.filter((q) => q.done && !q.claimed)
        if (!siap.length) {
            return m.reply(ms.list.every((q) => q.claimed)
                ? 'Tamam Reward Mission aaj ho chuka aap lein. Aaya dobara kal ya~'
                : `Abhi nahi maujood hai Mission jo khatam. Check karein progres ke sath *${usedPrefix}misi*`)
        }
        const total = {}
        for (const q of siap) {
            for (const [k, v] of Object.entries(MISI[q.id].hadiah)) total[k] = (total[k] || 0) + v
            q.claimed = true
        }
        let bonusTeks = ''
        if (!ms.bonus && ms.list.every((q) => q.claimed)) {
            ms.bonus = true
            for (const [k, v] of Object.entries(c.hadiahBonus || {})) total[k] = (total[k] || 0) + v
            bonusTeks = '\n🎉 *BONUS 3/3 Mission complete!*'
        }
        beri(user, total)
        const hp = happy()
        return m.reply(`*REWARD MISSION TAKEN*\n\n${teksHadiah(boostReward(total))}${bonusTeks}${hp.aktif ? `\n\n Jam Khush x${hp.mult} shamil hon calculated!` : ''}`)
    }

    const selesai = ms.list.filter((q) => q.done).length
    const baris = ms.list.map((q, i) => {
        const def = MISI[q.id]
        const status = q.claimed ? '✅ ho chuka taken' : q.done ? '🎁 Ready diklaim!' : `${fmt(q.progress)}/${fmt(q.target)}`
        return `${def.emoji} *${i + 1}. ${def.teks(q.target)}*\n     ${bar(q.progress, q.target)} ${status}\n Reward: ${teksHadiah(def.hadiah)}`
    })

    const besok = new Date(wibDate().setUTCHours(24, 0, 0, 0) - 7 * 3_600_000)
    const sisaJam = Math.max(0, Math.floor((besok - Date.now()) / 3_600_000))
    const banner = happyBanner()

    await m.reply([
        '*MISI HARIAN*',
        '',
        baris.join('\n\n'),
        '',
        `Khatam: *${selesai}/3*  •  Bonus 3/3: ${teksHadiah(c.hadiahBonus || {})}`,
        `Reset ${sisaJam} ghanta dobara`,
        selesai ? `\n Type karein *${usedPrefix}Mission klaim* ke liye lein Reward` : '',
        banner
    ].filter((v) => v !== undefined && v !== null).join('\n').replace(/\n{3,}/g, '\n\n'))
}

handler.help = ['misi', 'misi klaim']
handler.tags = ['rpg']
handler.command = ['misi']
handler.exp = 0

export default adapt(handler, { category: 'rpg' })
