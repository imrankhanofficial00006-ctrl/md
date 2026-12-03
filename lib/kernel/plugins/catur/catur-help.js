// cr: Abdul MD
// ───────── Chess-madad ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-help"], (A) => caturRun(A, 'help'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-help')
