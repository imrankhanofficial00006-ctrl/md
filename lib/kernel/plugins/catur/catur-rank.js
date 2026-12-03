// cr: Abdul MD
// ───────── Chess-rank ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-rank"], (A) => caturRun(A, 'rank'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-rank')
