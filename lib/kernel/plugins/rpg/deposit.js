// cr: Abdul MD
// ───────── deposit ─────────
// Installed se menu RPG Abdul MD (.deposit). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["deposit"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, hms, saveRpg, bankCfg, ensureBankFields, pushLog, prefix } = A
    initRpgUser(sender, pushname)
    const me = rpgDb[sender]
    ensureBankFields(me)

    const args = String(text || '').trim().split(/\s+/)
    const aksi = (args[0] || '').toLowerCase()
    const jumlah = parseInt(args[1], 10)
    const durasiJam = parseInt(args[2], 10)

    if (!aksi) {
        return reply(
`⏳ *DEPOSIT BERJANGKA*
${prefix}deposit banayein <jumlah> <ghanta> → lock coin se tabungan, Flower 10% waqt liquid
${prefix}deposit check karein                  → check karein status
${prefix}deposit liquid → cairkan agar fall tempo
${prefix}deposit cancel → cancel karein pehle fall tempo (kena penalti 5%)`)
    }

    if (aksi === 'buat') {
        if (me.deposit.amount > 0) return reply('❌ Aap ho chuka ke paas hai deposito on.')
        if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Min deposit ${fmt(bankCfg.minAmount)}.`)
        if (!Number.isInteger(durasiJam) || durasiJam < 1) return reply('⚠️ Duration Min 1 ghanta.')
        if (me.bank < jumlah) return reply('❌ Tabungan nahi sirf. Deposit karein pehle ke sath *' + prefix + 'bank save karein <jumlah>*.')

        me.bank -= jumlah
        me.deposit = { amount: jumlah, until: Date.now() + durasiJam * 3600000 }
        pushLog(me, `DEPOSIT Banayein -${fmt(jumlah)} (${durasiJam} ghanta)`)
        saveRpg()
        return reply(`✅ Deposit ${fmt(jumlah)} coin banaya gaya ke liye ${durasiJam} ghanta.`)
    }

    if (aksi === 'cek') {
        if (me.deposit.amount <= 0) return reply('❌ Nahi maujood hai deposito.')
        const sisa = me.deposit.until - Date.now()
        return reply(`💰 Deposito: ${fmt(me.deposit.amount)} coin\n⏳ Remaining waqt: ${sisa > 0 ? hms(sisa) : 'ho chuka fall tempo, cairkan ke sath *' + prefix + 'deposit liquid*'}`)
    }

    if (aksi === 'cair') {
        if (me.deposit.amount <= 0) return reply('❌ Nahi maujood hai deposito.')
        if (Date.now() < me.deposit.until) return reply('⏳ Abhi nahi fall tempo.')
        const bunga = Math.floor(me.deposit.amount * 0.10)
        const total = me.deposit.amount + bunga
        me.bank += total
        pushLog(me, `DEPOSIT LIQUID +${fmt(total)} (Included Flower 10%)`)
        me.deposit = { amount: 0, until: 0 }
        saveRpg()
        return reply(`✅ Deposito liquid! Aap sakta hai ${fmt(total)} coin (Flower 10%).`)
    }

    if (aksi === 'batal') {
        if (me.deposit.amount <= 0) return reply('❌ Nahi maujood hai deposito.')
        // penalti 5% agar cancel pehle fall tempo
        const penalti = Math.floor(me.deposit.amount * 0.05)
        const kembali = me.deposit.amount - penalti
        me.bank += Math.max(0, kembali)
        global.bankCentral += penalti // penalti dakhil hon bank pusat
        pushLog(me, `DEPOSIT Cancel +${fmt(kembali)} (penalti ${fmt(penalti)})`)
        me.deposit = { amount: 0, until: 0 }
        saveRpg()
        return reply(`⚠️ Deposit cancelled. Wapis ${fmt(kembali)} coin (penalti ${fmt(penalti)}).`)
    }

    return reply('❓ Command deposit nahi recognized.')
}, { tags: 'rpg', desc: 'Deposit berjangka (banayein, check karein, liquid, cancel)' })

// ek command = naam file
export default oneCommand(cmd, 'deposit')
