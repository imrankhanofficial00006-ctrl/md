// cr: Abdul MD
// ───────── claimquest ─────────
// Installed se menu RPG Abdul MD (.claimquest). Use karta hai rpgDb jo tersambung Account mein user Abdul MD
// (coin = paise, bank = bank, exp = exp), toh datanya sama ke sath tamam feature RPG doosra.

import { rpgCmd } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'
import { questRun } from '../../lib/db/database.js'

const cmd = rpgCmd(["claimquest"], async (A) => {
    return questRun(A)
}, { tags: 'rpg', desc: 'Klaim Reward quest Daily' })

// ek command = naam file
export default oneCommand(cmd, 'claimquest')
