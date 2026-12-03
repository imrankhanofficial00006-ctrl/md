// cr: Abdul MD
// ───────── Chess-skip ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-skip"], (A) => caturRun(A, 'skip'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-skip')
