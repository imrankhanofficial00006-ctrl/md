// cr: Abdul MD
// ───────── Chess-accept ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-terima"], (A) => caturRun(A, 'accept'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-terima')
