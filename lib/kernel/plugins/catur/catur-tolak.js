// cr: Abdul MD
// ───────── Chess-reject karein ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-tolak"], (A) => caturRun(A, 'reject karein'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-tolak')
