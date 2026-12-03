// cr: Abdul MD
// ───────── clan-create ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-create"], (A) => clanGameRun(A, 'create'), { tags: 'clan', group: true, desc: 'Banayein clan: .clan-create <naam>' })

// ek command = naam file
export default oneCommand(cmd, 'clan-create')
