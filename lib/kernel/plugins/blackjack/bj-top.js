// cr: Abdul MD
// ───────── bj-top ─────────
// .bj-top — rank Profit Biggest Group mein
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'top')

handler.command = ['bj-top']
handler.help = ['bj-top']
handler.tags = ['blackjack']
handler.group = true

export default handler
