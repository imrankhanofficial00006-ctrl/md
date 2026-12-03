// cr: Abdul MD
// ───────── clan-tournament ─────────
// data use karta hai store clan jo SAMA ke sath clancreate/clanjoin/wagera (db.data.clans, user.clanId).

import { rpgCmd, clanGameRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["clan-tournament"], (A) => clanGameRun(A, 'tournament'), { tags: 'clan', group: true, desc: 'Tournament clan: create | join | start | status' })

// ek command = naam file
export default oneCommand(cmd, 'clan-tournament')
