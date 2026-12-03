// cr: Abdul MD
// ───────── poker-table ─────────
// .poker-table — dekhein Table, pot, aur chip Player
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'table')

handler.command = ['poker-table']
handler.help = ['poker-table']
handler.tags = ['poker']
handler.group = true

export default handler
