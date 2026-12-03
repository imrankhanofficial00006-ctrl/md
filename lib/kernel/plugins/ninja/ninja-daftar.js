// cr: Abdul MD
// ───────── ninja-list ─────────
// Folder game naya (World role-play permanen). Engine: lib/games/world.js, Config: lib/games/themes/ninja.js
// Data Saved database mein game (database/rpg.json → arcade.ninja); Coins = Coins RPG.

import { cmd } from '../../lib/games/common.js'
import { worldRun } from '../../lib/games/world.js'
import THEME from '../../lib/games/themes/ninja.js'

// ek command = naam file
export default cmd('ninja', 'ninja-daftar', (A) => worldRun(THEME, A, 'list'), "List & select karein Role")
