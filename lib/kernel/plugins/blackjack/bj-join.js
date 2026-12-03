// cr: Abdul MD
// ───────── bj-join ─────────
// .bj-join — shamil hon Table blackjack
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'join')

handler.command = ['bj-join']
handler.help = ['bj-join']
handler.tags = ['blackjack']
handler.group = true

export default handler
