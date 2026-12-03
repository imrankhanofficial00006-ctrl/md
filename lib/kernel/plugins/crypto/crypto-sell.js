// cr: Abdul MD
// ───────── crypto-bechein ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-sell"], (A) => cryptoRun(A, 'sell'), { tags: 'crypto' })

// ek command = naam file
export default oneCommand(cmd, 'crypto-sell')
