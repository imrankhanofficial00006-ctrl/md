// cr: Abdul MD
// ───────── blackjack ─────────
// .bj <taruhan> — banayein Table blackjack Group mein (misaal: .bj 5000). Sub-command doosra bhi Road: .bj join, .bj hit, wagera.
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'create')

handler.command = ['blackjack', 'bj']
handler.help = ['blackjack']
handler.tags = ['blackjack']
handler.group = true

export default handler
