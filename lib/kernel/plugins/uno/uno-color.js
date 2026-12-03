// cr: Abdul MD
// ───────── uno-color ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["uno-color"], (A) => unoRun(A, 'color'), { tags: 'uno', group: true, desc: 'Chunein Color baad wild: .uno-color <red|yellow|green|blue>' })

// ek command = naam file
export default oneCommand(cmd, 'uno-color')
