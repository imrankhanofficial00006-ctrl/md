// cr: Abdul MD
// ───────── gbank ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdGbank = rpgCmd(["gbank"], async (A) => {
    const { initRpgUser, sender, m, rpgDb, ensureBankFields, reply, rpgGuildDb, saveGuild, text, fmt, saveRpg, isGuildLeaderOrOfficer } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, m.pushName)
              const me = rpgDb[sender]; ensureBankFields(me)

              if (!me.guild) return reply('⚠️ Aap abhi nahi Joined guild.')

              // auto-init structure guild
              rpgGuildDb[me.guild] ??= { bank: 0, leader: null, officers: [], name: `Guild-${me.guild}` }
              const g = rpgGuildDb[me.guild]

              // fallback: agar abhi nahi maujood hai leader, tetapkan user pehla ke taur par leader
              if (!g.leader) { g.leader = sender; saveGuild() }

              const args = (text||'').trim().split(/\s+/)
              const aksi = (args[0]||'').toLowerCase()
              const jumlah = parseInt(args[1],10)

              if (!aksi) {
                return reply(
            `🏰 *GUILD BANK*
 gbank balance → check karein balance guild
 gbank deposit karein <jumlah> → deposit karein coin ke guild
 gbank withdraw karein <jumlah> → withdraw karein (Leader/officer sirf)`)
              }

              if (aksi === 'saldo') {
                return reply(`🏦 Balance Guild *${g.name}*: ${fmt(g.bank)}`)
              }

              if (aksi === 'setor') {
                if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('⚠️ Daalein Amount.')
                if (me.coin < jumlah) return reply('❌ Coin nahi sirf.')
                me.coin -= jumlah
                g.bank += jumlah
                saveRpg(); saveGuild()
                return reply(`✅ Deposit karein ${fmt(jumlah)} coin Bank mein guild.\nBalance guild: ${fmt(g.bank)}`)
              }

              if (aksi === 'tarik') {
                const allowed = isGuildLeaderOrOfficer(sender)
                if (!allowed) return reply('❌ Sirf Leader/officer jo ijazat withdraw karein.')
                if (!Number.isInteger(jumlah) || jumlah <= 0) return reply('⚠️ Daalein Amount.')
                if (g.bank < jumlah) return reply('❌ Balance guild nahi sirf.')
                g.bank -= jumlah
                me.coin += jumlah
                saveRpg(); saveGuild()
                return reply(`✅ Withdraw karein ${fmt(jumlah)} coin se bank guild.\nBalance guild: ${fmt(g.bank)}`)
              }

              return reply('❓ Command gbank nahi recognized.')
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdGbank, 'gbank')
