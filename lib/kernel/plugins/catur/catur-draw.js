// cr: Abdul MD
// ───────── Chess-draw ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-draw"], (A) => caturRun(A, 'draw'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-draw')
