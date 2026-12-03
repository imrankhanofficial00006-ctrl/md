// cr: Abdul MD
// ───────── Chess-Surrender ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-menyerah"], (A) => caturRun(A, 'Surrender'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-menyerah')
