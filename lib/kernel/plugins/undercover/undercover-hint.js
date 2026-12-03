// cr: Abdul MD
// ───────── undercover-hint ─────────
// Folder game naya. Engine: lib/games/undercover.js, data Saved database mein game (database/rpg.json → arcade.undercover).

import { cmd } from '../../lib/games/common.js'
import { undercoverRun } from '../../lib/games/undercover.js'

// ek command = naam file
export default cmd('undercover', 'undercover-hint', (A) => undercoverRun(A, 'hint'), "Dein Hint", { group: true })
