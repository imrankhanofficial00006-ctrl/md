// cr: Abdul MD
// ───────── Chess-timer ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-timer"], (A) => caturRun(A, 'timer'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-timer')
