// cr: Abdul MD
// ───────── tycoon-produksi ─────────
// Folder game naya (World role-play permanen). Engine: lib/games/world.js, Config: lib/games/themes/tycoon.js
// Data Saved database mein game (database/rpg.json → arcade.tycoon); Coins = Coins RPG.

import { cmd } from '../../lib/games/common.js'
import { worldRun } from '../../lib/games/world.js'
import THEME from '../../lib/games/themes/tycoon.js'

// ek command = naam file
export default cmd('tycoon', 'tycoon-produksi', (A) => worldRun(THEME, A, 'produksi'), "Produksi Massal")
