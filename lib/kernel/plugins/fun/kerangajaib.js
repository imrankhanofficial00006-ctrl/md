// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text }) => {
    if (!text) return m.reply('🐚 Puja Shell ajaib! Chahte hain Ask kya Sweet? Misaal: *.kerangajaib bolehkah main eat abhi?*')
    const answers = ['Mungkin suatu hari nanti.', 'Nahi bhi.', 'Tidak.', 'Iya.', 'Try karein Ask dobara.', 'Makan saja.']
    const res = answers[Math.floor(Math.random() * answers.length)]
    await m.reply(`╭─── ୨୧ SHELL AJAIB ୨୧ ───╮\n│ 🐚 Puja Shell Ajaib!\n╰──────────────────────────╯\n\n୨ৎ Sawal: ${text}\n୨ৎ Jawab: *${res}*`)
  }
  handler.help = ['kerangajaib <pertanyaan>']
  handler.tags = ['fun']
  handler.command = ['kerangajaib']
  return handler
}

rbRegister("fun/kerangajaib", feature)

let handler = (m, ctx) => rbRun("fun/kerangajaib", m, ctx)

handler.command = ['kerangajaib']
handler.help = ["kerangajaib <pertanyaan>"]
handler.tags = ['fun']

export default handler
