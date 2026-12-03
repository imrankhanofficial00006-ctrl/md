// cr: Abdul MD
// ───────── clan-leave ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-leave"], (A) => clanGameRun(A, 'leave'), { tags: 'clan', group: true, desc: 'Bahir niklein se clan' })

// ek command = naam file
export default oneCommand(cmd, 'clan-leave')
