// cr: Abdul MD
// ───────── Chess-skorreset ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-skorreset"], (A) => caturRun(A, 'skorreset'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-skorreset')
