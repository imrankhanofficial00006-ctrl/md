// cr: Abdul MD
// ───────── mafia-vote ─────────
// Folder game naya. Engine: lib/games/mafia.js, data Saved database mein game (database/rpg.json → arcade.mafia).

import { cmd } from '../../lib/games/common.js'
import { mafiaRun } from '../../lib/games/mafia.js'

// ek command = naam file
export default cmd('mafia', 'mafia-vote', (A) => mafiaRun(A, 'vote'), "Voting afternoon", { group: true })
