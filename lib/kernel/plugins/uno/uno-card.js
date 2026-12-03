// cr: Abdul MD
// ───────── uno-card ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-card"], (A) => unoRun(A, 'card'), { tags: 'uno', group: true, desc: 'Dekhein tasveer Card: .uno-card <number>' })

// ek command = naam file
export default oneCommand(cmd, 'uno-card')
