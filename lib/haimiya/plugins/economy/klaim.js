// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * System Economy — Klaim Bonus
 * .daily / .weekly / .monthly
 */
'use strict'
const eko = require('../../library/ekonomi')

const CONFIG = {
    daily: { field: 'lastDaily', key: () => eko.todayKey(), reward: [10000, 25000], label: 'Daily', next: 'kal (00:00 WIB)' },
    weekly: { field: 'lastWeekly', key: () => eko.weekKey(), reward: [50000, 120000], label: 'Weekly', next: 'Week samne' },
    monthly: { field: 'lastMonthly', key: () => eko.monthKey(), reward: [200000, 500000], label: 'Monthly', next: 'Month samne' }
}

function randReward([min, max]) {
    return Math.floor(min + Math.random() * (max - min + 1))
}

let handler = async (m, { command, Reply }) => {
    const cmd = String(command).toLowerCase()
    const cfg = CONFIG[cmd]
    if (!cfg) return

    const u = eko.getUser(m.sender)
    const nowKey = cfg.key()
    if (u[cfg.field] === nowKey) {
        return Reply(
            `\`⌜ ⏳ Ho chuka Klaim ⌟\`\n` +
            `> ◦ Aap ho chuka klaim bonus ${cfg.label} ye.\n` +
            `> ◦ Koshish karein dobara ${cfg.next}.`
        )
    }

    const reward = randReward(cfg.reward)
    u[cfg.field] = nowKey
    u.money += reward
    eko.logTransaksi(u, `Klaim bonus ${cfg.label} +Rp${eko.fmt(reward)}`)
    eko.saveUser(m.sender, u)

    return Reply(
        `\`⌜ 🎁 Bonus ${cfg.label[0].toUpperCase() + cfg.label.slice(1)} ⌟\`\n` +
        `> ◦ Status : *Kamyab*\n` +
        `> ◦ Sakta hai  : *Rp${eko.fmt(reward)}*\n` +
        `> ◦ Balance  : *Rp${eko.fmt(u.money)}*`
    )
}

handler.command = ['daily', 'weekly', 'monthly']
handler.help = ['daily', 'weekly', 'monthly']
handler.tags = ['economy']

module.exports = handler
