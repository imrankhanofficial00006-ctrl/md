// cr: Abdul MD
// ───────── poker-join ─────────
// .poker-join — shamil hon Table poker
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'join')

handler.command = ['poker-join']
handler.help = ['poker-join']
handler.tags = ['poker']
handler.group = true

export default handler
