// cr: Abdul MD
// ───────── uno ─────────
// data Saved database mein game (database/rpg.json).
// `.uno` bana raha Game Group mein; `.uno draw` fetch kar raha hai Card; `.uno join` wagera. Fixed Road, Version pisahnya `.uno-join` wagera.

import { rpgCmd, unoRun } from '../../lib/rpg/bridge.js'
import { oneCommand } from '../../lib/engine/plugins.js'

const SUBS = ['info', 'join', 'start', 'stop', 'hand', 'card', 'play', 'draw', 'pass', 'color']

const cmd = rpgCmd(["uno"], (A) => {
    const first = String(A.args[0] || '').toLowerCase()
    if (SUBS.includes(first)) { A.args.shift(); A.text = A.args.join(' '); return unoRun(A, first) }
    return unoRun(A, 'create')
}, { tags: 'uno', group: true, desc: 'Banayein Game UNO Group mein (sub: draw)' })

// ek command = naam file
export default oneCommand(cmd, 'uno')
