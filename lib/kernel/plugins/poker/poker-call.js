// cr: Abdul MD
// ───────── poker-call ─────────
// .poker-call — samakan Bet
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'call')

handler.command = ['poker-call']
handler.help = ['poker-call']
handler.tags = ['poker']
handler.group = true

export default handler
