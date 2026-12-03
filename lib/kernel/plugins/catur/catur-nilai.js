// cr: Abdul MD
// ───────── Chess-score ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-nilai"], (A) => caturRun(A, 'score'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-nilai')
