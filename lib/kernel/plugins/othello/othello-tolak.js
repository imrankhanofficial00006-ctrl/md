// cr: Abdul MD
// ───────── othello-reject karein ─────────
// Folder game naya. Engine: lib/games/othello.js, data Saved database mein game (database/rpg.json → arcade.othello).

import { cmd } from '../../lib/games/common.js'
import { othelloRun } from '../../lib/games/othello.js'

// ek command = naam file
export default cmd('othello', 'othello-tolak', (A) => othelloRun(A, 'reject karein'), "Reject karein/cancel karein challenge", { group: true })
