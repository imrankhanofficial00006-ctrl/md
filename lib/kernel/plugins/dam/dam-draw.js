// cr: Abdul MD
// ───────── dam-draw ─────────
// Folder game naya. Engine: lib/games/dam.js, data Saved database mein game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// ek command = naam file
export default cmd('dam', 'dam-draw', (A) => damRun(A, 'draw'), "Tawarkan/accept seri", { group: true })
