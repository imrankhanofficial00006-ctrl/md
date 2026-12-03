// cr: Abdul MD
// ───────── uno-play ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-play"], (A) => unoRun(A, 'play'), { tags: 'uno', group: true, desc: 'Mainkan Card: .uno-play <number>' })

// ek command = naam file
export default oneCommand(cmd, 'uno-play')
