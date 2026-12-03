// cr: Abdul MD
// ───────── bj-hit ─────────
// .bj-hit — lein Card
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'hit')

handler.command = ['bj-hit']
handler.help = ['bj-hit']
handler.tags = ['blackjack']
handler.group = true

export default handler
