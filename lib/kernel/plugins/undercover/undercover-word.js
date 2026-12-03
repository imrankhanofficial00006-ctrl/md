// cr: Abdul MD
// ───────── undercover-word ─────────
// Folder game naya. Engine: lib/games/undercover.js, data Saved database mein game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// ek command = naam file
export default cmd('undercover', 'undercover-word', (A) => undercoverRun(A, 'word'), "Word rahasiamu (chat Private)", { group: false })
