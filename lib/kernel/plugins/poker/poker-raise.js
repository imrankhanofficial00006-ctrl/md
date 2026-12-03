// cr: Abdul MD
// ───────── poker-raise ─────────
// .poker-raise <total> — raise karein Bet ban gaya total (misaal: .poker-raise 400)
// Engine game maujood hai mein lib/group/sosial.js.
import { pokerRun } from '../../lib/group/sosial.js'

let handler = (m, ctx) => pokerRun(m, ctx, 'raise')

handler.command = ['poker-raise']
handler.help = ['poker-raise']
handler.tags = ['poker']
handler.group = true

export default handler
