// cr: Abdul MD
// ───────── listhadiah ─────────
// Dipecah se plugins/economy/Reward.js (pehle digabung ke sath feature doosra mein ek file)
// Code Reward (redeem) ke liye limit:
//   .buathadiah <jumlah> owner bana raha code Random
//   .listhadiah owner dekh raha hai code jo abhi nahi istemal hota hai
//   .redeemcode <code> user exchanging code toh 10-20 limit
// Data Saved mein settings RPG bot (settings.Reward & settings.hadiahkadaluwarsa).

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

function codes(A) {
    const settings = A.botStore().settings
    if (!Array.isArray(settings.hadiah)) settings.hadiah = []
    if (!Array.isArray(settings.hadiahkadaluwarsa)) settings.hadiahkadaluwarsa = []
    return settings
}

const listhadiah = rpgCmd(['listhadiah'], async (A) => {
    const { reply } = A
    const { hadiah } = codes(A)
    if (hadiah.length < 1) return reply('Nahi maujood hai code Reward')

    let tek = `*乂 LIST CODE REWARD*\n\nTotal : *${hadiah.length}*\n\n`
    for (const e of hadiah) tek += ` ◦ ${e}\n`
    return reply(tek)
}, { tags: 'economy', desc: 'Dekhein list code Reward (owner)', owner: true })

// ek command = naam file
export default oneCommand(listhadiah, 'listhadiah')
