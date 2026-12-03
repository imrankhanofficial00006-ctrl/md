// cr: Abdul MD
// ───────── Chess-next ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-next"], (A) => caturRun(A, 'next'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-next')
