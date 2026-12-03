// cr: Abdul MD
// ───────── Chess-delete karein ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-hapus"], (A) => caturRun(A, 'delete karein'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-hapus')
