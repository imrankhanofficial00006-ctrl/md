// cr: Abdul MD
// ───────── uno-hand ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-hand"], (A) => unoRun(A, 'hand'), { tags: 'uno', group: true, desc: 'Bhejein Card milikmu chat mein Private' })

// ek command = naam file
export default oneCommand(cmd, 'uno-hand')
