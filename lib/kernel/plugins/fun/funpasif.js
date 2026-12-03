// cr: Abdul MD
import { dioBefore } from '../../lib/engine/plugins.js'

// Plugin pasif: dipanggil ke liye paigham normal (baghair command) aur sirf processing
// agar maujood hai game fun jo ho raha walking chat mein ye (Guess karein, cepatketik, hilo, hitungbenda, topik, mastermind).
const handler = (m, ctx) => dioBefore(m, ctx)

handler.tags = ['fun']
handler.customPrefix = /^[\s\S]+$/

export default handler
