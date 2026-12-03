// cr: Abdul MD
// ───────── uno-start ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-start"], (A) => unoRun(A, 'start'), { tags: 'uno', group: true, desc: 'Shuru karein Game UNO (min. 2 Player)' })

// ek command = naam file
export default oneCommand(cmd, 'uno-start')
