// cr: Abdul MD
// ───────── zombie-evakuasi ─────────
// Folder game naya (World role-play permanen). Engine: lib/games/world.js, Config: lib/games/themes/zombie.js
// Data Saved database mein game (database/rpg.json → arcade.zombie); Coins = Coins RPG.

import { cmd } from '../../lib/games/common.js'
import { worldRun } from '../../lib/games/world.js'
import THEME from '../../lib/games/themes/zombie.js'

// ek command = naam file
export default cmd('zombie', 'zombie-evakuasi', (A) => worldRun(THEME, A, 'evakuasi'), "Mission Evakuasi")
