// cr: Abdul MD
// ───────── poker-hand ─────────
// .poker-hand — bhejein repeat Card Private (ijazat istemal hota hai chat mein Private bot)
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'hand')

handler.command = ['poker-hand']
handler.help = ['poker-hand']
handler.tags = ['poker']
handler.group = false

export default handler
