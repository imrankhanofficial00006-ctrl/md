// cr: Abdul MD
// ───────── uno-pass ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-pass"], (A) => unoRun(A, 'pass'), { tags: 'uno', group: true, desc: 'Lewati Turn' })

// ek command = naam file
export default oneCommand(cmd, 'uno-pass')
