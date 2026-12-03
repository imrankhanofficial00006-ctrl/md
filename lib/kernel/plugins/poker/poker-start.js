// cr: Abdul MD
// ───────── poker-start ─────────
// .poker-start — shuru karein Game (Creator Table / admin, min 2 Player)
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'start')

handler.command = ['poker-start']
handler.help = ['poker-start']
handler.tags = ['poker']
handler.group = true

export default handler
