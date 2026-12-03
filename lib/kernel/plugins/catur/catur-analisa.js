// cr: Abdul MD
// ───────── Chess-analisa ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-analisa"], (A) => caturRun(A, 'analisa'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-analisa')
