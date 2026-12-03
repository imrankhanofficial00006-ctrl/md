// cr: Abdul MD
// ───────── Chess-status ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-status"], (A) => caturRun(A, 'status'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-status')
