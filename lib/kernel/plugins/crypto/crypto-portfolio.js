// cr: Abdul MD
// ───────── crypto-portfolio ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-portfolio"], (A) => cryptoRun(A, 'portfolio'), { tags: 'crypto' })

// ek command = naam file
export default oneCommand(cmd, 'crypto-portfolio')
