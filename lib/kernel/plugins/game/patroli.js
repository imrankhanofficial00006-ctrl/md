// cr: Abdul MD
import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdPatroli = rpgCmd(["patroli"], async (A) => {
    const { m, XRG, isBan, XRB, XReaction, Bot, reply } = A
    switch (0) {
        default:
            {
            if (!m.isGroup) return XRG()
            if (isBan) return XRB()
            await XReaction()
              const participants = (await Bot.groupMetadata(m.chat)).participants
              if (participants.length < 4) return reply('Min 4 member Group mein ke liye running game ye!')
              const memberIDs = participants
                .map(p => p.id)
                .filter(id => id !== Bot.user.jid)
              const shuffled = memberIDs.sort(() => Math.random() - 0.5)
              const polisi = shuffled[0]
              const pencuri = shuffled[1]
              const tahun = Math.floor(Math.random() * 3) + 1;
              const hasil = `🚨 *Patroli Kamyab, Maling Ho chuka Mila!!*\n\n` +
                `👮 Police: @${polisi.split('@')[0]}\n` +
                `🕵 Thief: @${pencuri.split('@')[0]}\n\n` +
                `!!Pencuri Caught! Aur Dipenjara Dauran ${tahun} Year`

              Bot.sendMessage(m.chat, {
                text: hasil,
                mentions: [polisi, pencuri]
              }, { quoted: m })
            }
            break
    }
}, { tags: 'game' })

const __plugin = cmdPatroli

// ek command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'patroli', { subs: false })
