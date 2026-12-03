// cr: Abdul MD
// ───────── redeemcode ─────────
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

const redeemcode = rpgCmd(['redeemcode'], async (A) => {
    const { reply, args, sender, XReaction } = A
    await XReaction()

    const code = args[0]
    if (!code) return reply('Codenya')
    if (code !== code.toLowerCase()) return reply('*Code Redeem* mandatory Letter chota sab!')

    const settings = codes(A)
    if (settings.hadiahkadaluwarsa.includes(code)) return reply('*Code* wo ho chuka istemal hota hai!')
    const index = settings.hadiah.indexOf(code)
    if (index < 0) return reply('*Code* ghalat hai!')

    settings.hadiahkadaluwarsa.push(code)
    settings.hadiah.splice(index, 1)

    const bonus = A.randomNumber(10, 20)
    const user = A.botUser()
    user.limit = (Number(user.limit) || 0) + bonus
    A.saveBot()

    return reply(`Mubarak ko @${sender.split('@')[0]} 🎉\n\nAapko mila *${bonus} Limit* se *Code Redeem "${code}"*`)
}, { tags: 'economy', desc: 'Exchange karein code Reward toh limit' })

// ek command = naam file
export default oneCommand(redeemcode, 'redeemcode')
