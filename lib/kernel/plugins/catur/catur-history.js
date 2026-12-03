// cr: Abdul MD
// ───────── Chess-history ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-history"], (A) => caturRun(A, 'history'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-history')
