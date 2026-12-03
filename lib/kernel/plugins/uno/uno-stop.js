// cr: Abdul MD
// ───────── uno-stop ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-stop"], (A) => unoRun(A, 'stop'), { tags: 'uno', group: true, desc: 'Stop karein Game UNO' })

// ek command = naam file
export default oneCommand(cmd, 'uno-stop')
