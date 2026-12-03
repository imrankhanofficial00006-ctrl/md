// cr: Abdul MD
// ───────── Chess-top10 ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-top10"], (A) => caturRun(A, 'top10'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-top10')
