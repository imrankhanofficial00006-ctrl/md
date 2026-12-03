// cr: Abdul MD
// ───────── clan-join ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-join"], (A) => clanGameRun(A, 'join'), { tags: 'clan', group: true, desc: 'Request karein join ho gaya ke clan: .clan-join <naam>' })

// ek command = naam file
export default oneCommand(cmd, 'clan-join')
