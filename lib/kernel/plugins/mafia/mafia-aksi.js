// cr: Abdul MD
// ───────── mafia-Action ─────────
// Folder game naya. Engine: lib/games/mafia.js, data Saved database mein game (database/rpg.json → arcade.mafia).

import { cmd } from '../../lib/games/common.js'
import { mafiaRun } from '../../lib/games/mafia.js'

// ek command = naam file
export default cmd('mafia', 'mafia-aksi', (A) => mafiaRun(A, 'Action'), "Action night (chat Private)", { group: false })
