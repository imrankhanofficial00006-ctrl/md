// cr: Abdul MD
// ───────── uno-join ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-join"], (A) => unoRun(A, 'join'), { tags: 'uno', group: true, desc: 'Shamil hon Game UNO' })

// ek command = naam file
export default oneCommand(cmd, 'uno-join')
