// cr: Abdul MD
// ───────── clan-task ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-task"], (A) => clanGameRun(A, 'task'), { tags: 'clan', group: true, desc: 'Task clan' })

// ek command = naam file
export default oneCommand(cmd, 'clan-task')
