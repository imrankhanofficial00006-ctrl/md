// cr: Abdul MD
// ───────── Chess-notif ─────────
// data Saved database mein game (database/rpg.json).

import { rpgCmd, caturRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const cmd = rpgCmd(["catur-notif"], (A) => caturRun(A, 'notif'), { tags: 'catur' })

// ek command = naam file
export default oneCommand(cmd, 'catur-notif')
