// cr: Abdul MD
// ───────── poker-top ─────────
// .poker-top — rank Profit Biggest Group mein
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'top')

handler.command = ['poker-top']
handler.help = ['poker-top']
handler.tags = ['poker']
handler.group = true

export default handler
