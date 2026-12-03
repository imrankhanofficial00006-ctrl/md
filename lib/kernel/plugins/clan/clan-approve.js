// cr: Abdul MD
// ───────── clan-approve ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-approve"], (A) => clanGameRun(A, 'approve'), { tags: 'clan', group: true, desc: 'Setujui Request join (Leader): .clan-approve [all|number]' })

// ek command = naam file
export default oneCommand(cmd, 'clan-approve')
