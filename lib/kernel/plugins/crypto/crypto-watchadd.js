// cr: Abdul MD
// ───────── crypto-watchadd ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-watchadd"], (A) => cryptoRun(A, 'watchadd'), { tags: 'crypto' })

// ek command = naam file
export default oneCommand(cmd, 'crypto-watchadd')
