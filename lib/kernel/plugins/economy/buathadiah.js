// cr: Abdul MD
// ───────── buathadiah ─────────
// Dipecah se plugins/economy/Reward.js (pehle digabung ke sath feature doosra mein ek file)
// Code Reward (redeem) ke liye limit:
//   .buathadiah <jumlah> owner bana raha code Random
//   .listhadiah owner dekh raha hai code jo abhi nahi istemal hota hai
//   .redeemcode <code> user exchanging code toh 10-20 limit
// Data Saved mein settings RPG bot (settings.Reward & settings.hadiahkadaluwarsa).

import crypto from 'crypto'
import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const MAX_BUAT = 100

function codes(A) {
    const settings = A.botStore().settings
    if (!Array.isArray(settings.hadiah)) settings.hadiah = []
    if (!Array.isArray(settings.hadiahkadaluwarsa)) settings.hadiahkadaluwarsa = []
    return settings
}

const buathadiah = rpgCmd(['buathadiah'], async (A) => {
    const { reply, args } = A
    const jumlah = Number(args[0])
    if (!Number.isInteger(jumlah) || jumlah < 1) return reply('Amount Code Reward')
    if (jumlah > MAX_BUAT) return reply(`Max ${MAX_BUAT} code bohot banayein.`)

    const { hadiah } = codes(A)
    const baru = []
    for (let i = 0; i < jumlah; i++) {
        const code = crypto.randomBytes(4).toString('hex')
        hadiah.push(code)
        baru.push(code)
    }
    A.saveBot()

    let teks = '\n'
    for (const e of baru) teks += `◦ ${e}\n`
    return reply(teks)
}, { tags: 'economy', desc: 'Banayein code Reward (owner)', owner: true })

// ek command = naam file
export default oneCommand(buathadiah, 'buathadiah')
