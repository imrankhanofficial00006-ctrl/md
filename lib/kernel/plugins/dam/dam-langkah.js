// cr: Abdul MD
// ───────── dam-step ─────────
// Folder game naya. Engine: lib/games/dam.js, data Saved database mein game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// ek command = naam file
export default cmd('dam', 'dam-langkah', (A) => damRun(A, 'step'), "Run karein step", { group: true })
