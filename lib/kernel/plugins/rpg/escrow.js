// cr: Abdul MD
// ───────── escrow ─────────
// Dipecah se plugins/rpg/Economy.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdEscrow = rpgCmd(["escrow"], async (A) => {
    const { initRpgUser, sender, m, rpgDb, ensureBankFields, text, reply, bankCfg, fmt, pushLog, saveRpg } = A
    switch (0) {
        default:
            {
              initRpgUser(sender, m.pushName)
              const me = rpgDb[sender]; ensureBankFields(me)

              const args = (text||'').trim().split(/\s+/)
              const aksi = (args[0]||'').toLowerCase()
              const jumlah = parseInt(args[1],10)
              const tagJid = (m.mentionedJid && m.mentionedJid[0]) || null

              if (!aksi) {
                return reply(
            `🤝 *ESCROW (Titipan Safe)*
 escrow banayein <jumlah> @user → tahan dana se tabungan aap
 escrow check karein → dekhein escrow on (punyamu)
 escrow confirm → LIQUID ke Receiver (sakta hai ki taraf se Sender ya Receiver)
 escrow cancel → cancel karein & paise wapis ke tabungan Sender`)
              }

              if (aksi === 'buat') {
                if (!Number.isInteger(jumlah) || jumlah < bankCfg.minAmount) return reply(`⚠️ Min escrow ${fmt(bankCfg.minAmount)}.`)
                if (!tagJid) return reply('⚠️ Tag Receiver: *escrow banayein <jumlah> @user*')
                if (me.bank < jumlah) return reply('❌ Tabungan nahi sirf.')

                initRpgUser(tagJid, 'Player')
                const you = rpgDb[tagJid]; ensureBankFields(you)

                if (me.escrow) return reply('⚠️ Aap abhi bhi ke paas hai escrow on. Complete karein pehle.')
                me.bank -= jumlah
                me.escrow = { amount: jumlah, target: tagJid, by: sender, confirmed: false }
                pushLog(me, `ESCROW Banayein -${fmt(jumlah)} → @${tagJid.split('@')[0]}`)
                saveRpg()
                return reply(`✅ Escrow ${fmt(jumlah)} coin banaya gaya ke liye @${tagJid.split('@')[0]}.`, { mentions: [tagJid] })
              }

              if (aksi === 'cek') {
                if (!me.escrow) return reply('ℹ️ Nahi maujood hai escrow on.')
                const e = me.escrow
                return reply(`💼 Escrow: ${fmt(e.amount)} → @${(e.target||'').split('@')[0]}\nStatus: ${e.confirmed ? 'Complete' : 'Waiting confirm'}`)
              }

              if (aksi === 'konfirmasi') {
                // Confirm sakta hai kiya jata hai ki taraf se SENDER (owner escrow) ya RECEIVER
                // Agar command aaya se Receiver, talash karein escrow ka Sender jo targetnya = sender (Receiver)
                let ownerId = sender
                let escrowOwner = rpgDb[ownerId]
                let isReceiverConfirm = false

                if (!escrowOwner.escrow) {
                  // koshish karein talash karein escrow se shakhs doosra jo menargetkan 'sender' (Receiver)
                  const ownerEntry = Object.entries(rpgDb).find(([,u]) => u && u.escrow && u.escrow.target === sender)
                  if (!ownerEntry) return reply('❌ Nahi maujood hai escrow jo menujumu ya milikmu.')
                  ownerId = ownerEntry[0]
                  escrowOwner = rpgDb[ownerId]
                  isReceiverConfirm = true
                }

                const e = escrowOwner.escrow
                if (!e) return reply('❌ Nahi maujood hai escrow on.')
                if (e.target !== (isReceiverConfirm ? sender : e.target)) {
                  // safety, chahiye always pass above
                }

                initRpgUser(e.target, 'Player'); ensureBankFields(rpgDb[e.target])
                rpgDb[e.target].bank += e.amount
                pushLog(escrowOwner, `ESCROW LIQUID -${fmt(e.amount)} → @${e.target.split('@')[0]}`)
                pushLog(rpgDb[e.target], `ESCROW ACCEPT +${fmt(e.amount)} se @${ownerId.split('@')[0]}`)
                escrowOwner.escrow = null
                saveRpg()
                return reply(`🤝 Escrow khatam. ${fmt(e.amount)} coin liquid ke @${e.target.split('@')[0]}.`, { mentions: [e.target] })
              }

              if (aksi === 'batal') {
                if (!me.escrow) return reply('❌ Nahi maujood hai escrow on.')
                const e = me.escrow
                me.bank += e.amount
                pushLog(me, `ESCROW Cancel +${fmt(e.amount)} (wapis ke tabungan)`)
                me.escrow = null
                saveRpg()
                return reply('❌ Escrow cancelled. Coin returned ke tabungan.')
              }

              return reply('❓ Command escrow nahi recognized.')
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdEscrow, 'escrow')
