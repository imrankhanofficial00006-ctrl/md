// cr: Abdul MD
// ───────── esport-bootcamp ─────────
// Folder game naya (World role-play permanen). Engine: lib/games/world.js, Config: lib/games/themes/esport.js
// Data Saved database mein game (database/rpg.json → arcade.esport); Coins = Coins RPG.

import { cmd } from '../../lib/games/common.js'
import { worldRun } from '../../lib/games/world.js'
import THEME from '../../lib/games/themes/esport.js'

// ek command = naam file
export default cmd('esport', 'esport-bootcamp', (A) => worldRun(THEME, A, 'bootcamp'), "Bootcamp Intensif")
