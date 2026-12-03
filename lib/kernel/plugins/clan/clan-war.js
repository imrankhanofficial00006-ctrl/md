// cr: Abdul MD
// ───────── clan-war ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-war"], (A) => clanGameRun(A, 'war'), { tags: 'clan', group: true, desc: 'Shuru karein war melawan clan Random' })

// ek command = naam file
export default oneCommand(cmd, 'clan-war')
