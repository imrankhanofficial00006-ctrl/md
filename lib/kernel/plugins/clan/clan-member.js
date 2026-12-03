// cr: Abdul MD
// ───────── clan-member ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-member"], (A) => clanGameRun(A, 'member'), { tags: 'clan', group: true, desc: 'List member clan: .clan-member <naam>' })

// ek command = naam file
export default oneCommand(cmd, 'clan-member')
