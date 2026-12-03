// cr: Abdul MD
// ───────── ludo-join ─────────
// Folder game naya. Engine: lib/games/ludo.js, data Saved database mein game (database/rpg.json → arcade.ludo).

import { cmd } from '../../lib/games/common.js'
import { ludoRun } from '../../lib/games/ludo.js'

// ek command = naam file
export default cmd('ludo', 'ludo-join', (A) => ludoRun(A, 'join'), "Join karein Ludo", { group: true })
