// cr: Abdul MD
// ───────── poker-check ─────────
// .poker-check — ke zariye baghair add kar raha Bet
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'check')

handler.command = ['poker-check']
handler.help = ['poker-check']
handler.tags = ['poker']
handler.group = true

export default handler
