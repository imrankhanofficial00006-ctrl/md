// cr: Abdul MD
// ───────── uno-info ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-info"], (A) => unoRun(A, 'info'), { tags: 'uno', group: true, desc: 'Guide playing UNO' })

// ek command = naam file
export default oneCommand(cmd, 'uno-info')
