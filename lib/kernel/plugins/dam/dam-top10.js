// cr: Abdul MD
// ───────── dam-top10 ─────────
// Folder game naya. Engine: lib/games/dam.js, data Saved database mein game (database/rpg.json → arcade.dam).

import { cmd } from '../../lib/games/common.js'
import { damRun } from '../../lib/games/dam.js'

// ek command = naam file
export default cmd('dam', 'dam-top10', (A) => damRun(A, 'top10'), "Top 10 Player", { group: true })
