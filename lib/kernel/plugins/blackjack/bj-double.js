// cr: Abdul MD
// ───────── bj-double ─────────
// .bj-double — Bet x2, lein 1 Card phir stand (sirf mein 2 Card pehla)
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'double')

handler.command = ['bj-double']
handler.help = ['bj-double']
handler.tags = ['blackjack']
handler.group = true

export default handler
