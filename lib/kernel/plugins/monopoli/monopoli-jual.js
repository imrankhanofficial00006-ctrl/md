// cr: Abdul MD
// ───────── Monopoly-bechein ─────────
// Folder game naya. Engine: lib/games/Monopoly.js, data Saved database mein game (database/rpg.json → arcade.Monopoly).

import { cmd } from '../../lib/games/common.js'
import { monopoliRun } from '../../lib/games/monopoli.js'

// ek command = naam file
export default cmd('Monopoly', 'monopoli-jual', (A) => monopoliRun(A, 'Sell karein'), "Sell karein petak Bank mein", { group: true })
