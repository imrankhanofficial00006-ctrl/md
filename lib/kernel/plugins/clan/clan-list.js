// cr: Abdul MD
// ───────── clan-list ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-list"], (A) => clanGameRun(A, 'list'), { tags: 'clan', group: true, desc: 'List sab clan' })

// ek command = naam file
export default oneCommand(cmd, 'clan-list')
