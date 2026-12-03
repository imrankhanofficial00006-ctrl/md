// cr: Abdul MD
// ───────── bj-start ─────────
// .bj-start — shuru karein Round (Creator Table / admin)
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'start')

handler.command = ['bj-start']
handler.help = ['bj-start']
handler.tags = ['blackjack']
handler.group = true

export default handler
