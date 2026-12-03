// cr: Abdul MD
// ───────── bj-stop ─────────
// .bj-stop — cancel karein Table (Creator / admin)
// Engine game maujood hai mein lib/group/sosial.js.
import { blackjackRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => blackjackRun(m, ctx, 'stop')

handler.command = ['bj-stop']
handler.help = ['bj-stop']
handler.tags = ['blackjack']
handler.group = true

export default handler
