// cr: Abdul MD
// ───────── poker ─────────
// .poker <khareedein-in> — banayein Table poker Texas Hold'em Group mein (misaal: .poker 10000). Sub-command bhi Road: .poker join, .poker raise 400, wagera.
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'create')

handler.command = ['poker']
handler.help = ['poker']
handler.tags = ['poker']
handler.group = true

export default handler
