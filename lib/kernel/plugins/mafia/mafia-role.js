// cr: Abdul MD
// ───────── mafia-role ─────────
// Folder game naya. Engine: lib/games/mafia.js, data Saved database mein game (database/rpg.json → arcade.mafia).

import { cmd } from '../../lib/games/common.js'
import { mafiaRun } from '../../lib/games/mafia.js'

// ek command = naam file
export default cmd('mafia', 'mafia-role', (A) => mafiaRun(A, 'role'), "Yaad perananmu (chat Private)", { group: false })
