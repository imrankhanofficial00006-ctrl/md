// cr: Abdul MD
// ───────── crypto-qeemat ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-price"], (A) => cryptoRun(A, 'price'), { tags: 'crypto' })

// ek command = naam file
export default oneCommand(cmd, 'crypto-price')
