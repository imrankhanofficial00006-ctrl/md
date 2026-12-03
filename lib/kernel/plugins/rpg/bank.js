// cr: Abdul MD
// ───────── bank ─────────
// Installed se menu RPG Abdul MD (.bank). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["bank"], async (A) => {
    const { initRpgUser, sender, pushname, rpgDb, text, reply, fmt, hms, saveRpg, bankCfg, ensureBankFields, pushLog, todayKey, prefix, m } = A
    initRpgUser(sender, pushname)
    const me = rpgDb[sender]
    ensureBankFields(me)

    const args = String(text || '').trim().split(/\s+/)
    const aksi = (args[0] || '').toLowerCase()
    const jumlah = parseInt(args[1], 10)
    // target: mention, ya Reply paigham
    const tagJid = (m.mentionedJid && m.mentionedJid[0]) || m.quoted?.sender || null
    const who = (jid) => String(jid).split('@')[0]

    if (!aksi) {
        return reply(
`🏦 *BANK MENU*

${prefix}bank check karein → balance Wallet/tabungan/Debt, status polis
${prefix}bank save karein <jumlah> → deposit karein ke tabungan
${prefix}bank withdraw karein <jumlah> → withdraw karein ke Wallet (fee ${Math.round(bankCfg.feeRate * 100)}%)
${prefix}bank transfer <jumlah> @u   → bhejein (fee ${Math.round(bankCfg.feeRate * 100)}%, limit ${fmt(bankCfg.dailyTransferCap)}/hari)
${prefix}bank pinjam <jumlah> → pinjam (Flower ${Math.round(bankCfg.loanInterest * 100)}% flat)
${prefix}bank Pay karein <jumlah> → Pay karein Debt
${prefix}bank Flower → klaim Flower Daily (${Math.round(bankCfg.interestRate * 100)}%)
${prefix}bank rob @user → heist tabungan (berisiko, cd 1 ghanta)
${prefix}bank polis khareedein|delete karein → asuransi (kam karein ${Math.round(bankCfg.insuranceCoverage * 100)}% loss waqt kena heist)
${prefix}bank log → History Transaction`
        )
    }

    // Check karein
    if (aksi === 'cek') {
        return reply(
`💳 *Balance Aap*
👜 Wallet : ${fmt(me.coin)}
🏦 Tabungan : ${fmt(me.bank)}
📉 Debt : ${fmt(me.loan)}
🛡️ Asuransi : ${me.insurance ? 'ACTIVE' : 'Maujood nahi hai'}

Transfer din ye: ${fmt(me.transferDay === todayKey() ? me.transferUsed : 0)} / ${fmt(bankCfg.dailyTransferCap)}`
        )
    }

    // Save karein
    if (aksi === 'simpan') {
        if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Min save karein ${fmt(bankCfg.minAmount)}.`)
        if (me.coin < jumlah) return reply('❌ Coin mein Wallet nahi sirf.')
        me.coin -= jumlah
        me.bank += jumlah
        pushLog(me, `Save karein +${fmt(jumlah)} → bank`)
        saveRpg()
        return reply(`✅ Save karein ${fmt(jumlah)} coin Bank mein.\n🏦 ${fmt(me.bank)} | 👜 ${fmt(me.coin)}`)
    }

    // WITHDRAW KAREIN (fee)
    if (aksi === 'tarik') {
        if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Min withdraw karein ${fmt(bankCfg.minAmount)}.`)
        if (me.bank < jumlah) return reply('❌ Tabungan nahi sirf.')

        const fee = Math.ceil(jumlah * bankCfg.feeRate)
        const bersih = jumlah - fee
        if (bersih <= 0) return reply('⚠️ Amount bohot chota hai baad cut fee.')

        me.bank -= jumlah
        me.coin += bersih
        global.bankCentral += fee

        pushLog(me, `WITHDRAW KAREIN -${fmt(bersih)} (fee ${fmt(fee)})`)
        saveRpg()
        return reply(`✅ Withdraw karein ${fmt(bersih)} coin (fee ${fmt(fee)}).\n🏦 ${fmt(me.bank)} | 👜 ${fmt(me.coin)}`)
    }

    // TRANSFER (fee + limit Daily)
    if (aksi === 'transfer') {
        if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Min transfer ${fmt(bankCfg.minAmount)}.`)
        if (!tagJid) return reply(`⚠️ Tag Receiver: *${prefix}bank transfer <jumlah> @user*`)
        if (tagJid === sender) return reply('😆 Nahi sakta hai transfer ke diri khud.')
        if (me.bank < jumlah) return reply('❌ Tabungan nahi sirf.')

        const key = todayKey()
        if (me.transferDay !== key) { me.transferDay = key; me.transferUsed = 0 }
        if (me.transferUsed + jumlah > bankCfg.dailyTransferCap) {
            return reply(`⛔ Limit transfer Daily Achieved. Remaining: ${fmt(bankCfg.dailyTransferCap - me.transferUsed)}.`)
        }

        const you = initRpgUser(tagJid, 'Player')
        ensureBankFields(you)

        const fee = Math.ceil(jumlah * bankCfg.feeRate)
        const kirim = jumlah - fee
        if (kirim <= 0) return reply('⚠️ Amount bohot chota hai baad cut fee.')

        me.bank -= jumlah
        me.transferUsed += jumlah
        you.bank += kirim
        global.bankCentral += fee

        pushLog(me, `TRANSFER -${fmt(kirim)} (fee ${fmt(fee)}) → @${who(tagJid)}`)
        pushLog(you, `TRANSFER +${fmt(kirim)} se @${who(sender)}`)
        saveRpg()
        return reply(`✅ Transfer ${fmt(kirim)} coin ke @${who(tagJid)} (fee ${fmt(fee)}).`, { mentions: [tagJid] })
    }

    // PINJAM
    if (aksi === 'pinjam') {
        if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Min pinjam ${fmt(bankCfg.minAmount)}.`)
        if (me.loan > 0) return reply('❌ Pay karein Debt jo maujood hai pehle.')
        me.coin += jumlah
        me.loan = jumlah + Math.floor(jumlah * bankCfg.loanInterest)
        pushLog(me, `PINJAM +${fmt(jumlah)} (Debt total ${fmt(me.loan)})`)
        saveRpg()
        return reply(`💳 Pinjam ${fmt(jumlah)} coin.\nTotal zaroori hai paid: ${fmt(me.loan)}`)
    }

    // PAY KAREIN
    if (aksi === 'bayar') {
        if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('⚠️ Daalein Amount jo valid.')
        if (me.loan <= 0) return reply('✅ Aap nahi ke paas hai Debt.')
        if (me.coin + me.bank < jumlah) return reply('❌ Coin nahi sirf (gabungan Wallet+bank).')

        const bayar = Math.min(jumlah, me.loan)
        const ambilDompet = Math.min(me.coin, bayar)
        me.coin -= ambilDompet
        const sisa = bayar - ambilDompet
        if (sisa > 0) me.bank -= sisa

        me.loan -= bayar
        pushLog(me, `PAY KAREIN DEBT -${fmt(bayar)} (sisa: ${fmt(me.loan)})`)
        saveRpg()
        return reply(`✅ Pay karein ${fmt(bayar)} coin. Remaining Debt: ${fmt(me.loan)}.`)
    }

    // FLOWER DAILY
    if (aksi === 'bunga') {
        const key = todayKey()
        if (me.lastInterest === key) return reply('⏳ Flower ho chuka diklaim din ye.')
        const bunga = Math.floor((me.bank || 0) * bankCfg.interestRate)
        if (bunga <= 0) return reply('😅 Tabungan bohot chota hai ke liye Flower.')
        me.bank += bunga
        me.lastInterest = key
        pushLog(me, `FLOWER +${fmt(bunga)} (tabungan: ${fmt(me.bank)})`)
        saveRpg()
        return reply(`🏦 Flower Daily +${fmt(bunga)} coin shamil kiya gaya. Tabungan: ${fmt(me.bank)}.`)
    }

    // ROB (HEIST)
    if (aksi === 'rampok') {
        if (!tagJid) return reply(`⚠️ Tag Victim: *${prefix}bank rob @user*`)
        if (tagJid === sender) return reply('😆 Robbing diri khud?')

        const korban = initRpgUser(tagJid, 'Player')
        ensureBankFields(korban)

        const now = Date.now()
        if (me.lastHeist && now - me.lastHeist < bankCfg.heistCooldownMs)
            return reply(`⏳ Cooldown heist. Intezar karein ${hms(bankCfg.heistCooldownMs - (now - me.lastHeist))}.`)

        me.lastHeist = now

        if ((korban.bank || 0) <= 0) return reply('😅 Tabungan Victim khali.')

        const sukses = Math.random() < bankCfg.heistSuccess
        if (sukses) {
            let hasil = Math.max(1, Math.floor(korban.bank * bankCfg.heistCut))
            if (korban.insurance) {
                const lindung = Math.floor(hasil * bankCfg.insuranceCoverage)
                hasil -= lindung
            }
            hasil = Math.min(hasil, korban.bank)
            korban.bank -= hasil
            me.bank += hasil

            pushLog(me, `HEIST Kamyab +${fmt(hasil)} se @${who(tagJid)}`)
            pushLog(korban, `KENA HEIST -${fmt(hasil)} ki taraf se @${who(sender)}${korban.insurance ? ' (asuransi Active)' : ''}`)
            saveRpg()
            return reply(`💥 Heist kamyab! Sakta hai ${fmt(hasil)} coin se @${who(tagJid)}.`, { mentions: [tagJid] })
        } else {
            const denda = Math.max(10, Math.floor((me.coin || 0) * 0.10))
            me.coin = Math.max(0, me.coin - denda)
            global.bankCentral += denda
            pushLog(me, `HEIST Nakaam Fine -${fmt(denda)} (dompet: ${fmt(me.coin)})`)
            saveRpg()
            return reply(`🚨 Heist nakaam! Fine ${fmt(denda)} coin.`)
        }
    }

    // POLIS
    if (aksi === 'polis') {
        const sub = (args[1] || '').toLowerCase()
        if (!sub) {
            return reply(`🛡️ *ASURANSI BANK*
• ${prefix}bank polis khareedein → Fee ${fmt(bankCfg.insurancePremium)}
• ${prefix}bank polis delete karein → off karein polis
Status: ${me.insurance ? 'ACTIVE' : 'Maujood nahi hai'}`)
        }
        if (sub === 'beli') {
            if (me.insurance) return reply('✅ Polis ho chuka on.')
            if (me.coin < bankCfg.insurancePremium) return reply('❌ Coin nahi sirf ke liye premi.')
            me.coin -= bankCfg.insurancePremium
            me.insurance = true
            pushLog(me, `Khareedein POLIS -${fmt(bankCfg.insurancePremium)} (on)`)
            saveRpg()
            return reply(`🛡️ Polis on. Loss heist kam kiya gaya ${Math.round(bankCfg.insuranceCoverage * 100)}%.`)
        }
        if (sub === 'hapus') {
            if (!me.insurance) return reply('⚠️ Nahi ke paas hai polis.')
            me.insurance = false
            pushLog(me, `POLIS DISABLED`)
            saveRpg()
            return reply('🛡️ Polis turned OFF.')
        }
        return reply(`Chunein: *${prefix}bank polis khareedein* ya *${prefix}bank polis delete karein*`)
    }

    // LOG
    if (aksi === 'log') {
        const list = (me.bankLog || []).slice(0, 10)
        return reply(`🧾 *HISTORY TRANSACTION*\n${list.length ? list.map((x, i) => `${i + 1}. ${x}`).join('\n') : 'Abhi nahi maujood hai Transaction.'}`)
    }

    return reply('❓ Command bank nahi recognized.')
}, { tags: 'rpg', desc: 'Menu bank (check karein, save karein, withdraw karein, transfer, pinjam, Pay karein, Flower, rob, polis, log)' })

// ek command = naam file
export default oneCommand(cmd, 'bank')
