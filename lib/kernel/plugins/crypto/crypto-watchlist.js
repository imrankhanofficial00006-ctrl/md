// cr: Abdul MD
// ───────── crypto-watchlist ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, cryptoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["crypto-watchlist"], (A) => cryptoRun(A, 'watchlist'), { tags: 'crypto' })

// ek command = naam file
export default oneCommand(cmd, 'crypto-watchlist')
