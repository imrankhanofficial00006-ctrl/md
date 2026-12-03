// cr: Abdul MD
// ───────── clan-upgrade ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-upgrade"], (A) => clanGameRun(A, 'upgrade'), { tags: 'clan', group: true, desc: 'Upgrade level clan (Leader, Pay karein paise)' })

// ek command = naam file
export default oneCommand(cmd, 'clan-upgrade')
