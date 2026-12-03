// cr: Abdul MD
// ───────── Chess ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur"], (A) => caturRun(A, 'challenge'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'Chess')
