// cr: Abdul MD
// ───────── Chess-step ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-langkah"], (A) => caturRun(A, 'step'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-langkah')
