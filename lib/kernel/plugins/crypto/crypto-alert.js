// cr: Abdul MD
// ───────── crypto-alert ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-alert"], (A) => cryptoRun(A, 'alert'), { tags: 'crypto' })

// ek command = naam file
export default oneCommand(cmd, 'crypto-alert')
