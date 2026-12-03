// cr: Abdul MD
// ───────── storyquest ─────────
// Dipecah se plugins/rpg/Story.js (pehle digabung ke sath feature doosra mein ek file)

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmdStoryquest = rpgCmd(["storyquest"], async (A) => {
    const { initRpgUser, sender, rpgDb, reply } = A
    switch (0) {
        default:
            {
              initRpgUser(sender)
              let user = rpgDb[sender]

              let story = user.story || 0
              let list = [
                '🌄 Kamu terbangun di desa terpencil...',
                '🧙 Ek penyihir boodha memanggilmu ke liye Mission suci...',
                '🐉 Aap sun raha hai rumor ke bare mein Dragon mein Mountain North...',
                '🏰 Ek Kingdom needs pertolonganmu...',
                '☠️ Ek makhluk andhera mengintai World ye...'
              ]
              let teks = `📜 *STORY QUEST*\n\n${list[story % list.length]}\n\nType karein *nextquest* ke liye aage barhein Story.`
              return reply(teks)
            }
    }
}, { tags: 'rpg' })

// ek command = naam file
export default oneCommand(cmdStoryquest, 'storyquest')
