// cr: Abdul MD
// ───────── Chess-board ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-board"], (A) => caturRun(A, 'board'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-board')
