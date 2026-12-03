// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text }) => {
    if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Ask kab kya Sweet? Misaal: *.kapankah main Rich?*')
    const num = Math.floor(Math.random() * 50) + 1
    const units = ['detik lagi', 'minute dobara', 'jam dobara', 'Day dobara', 'Week dobara', 'Month dobara', 'Year dobara', 'abad lagi']
    const unit = units[Math.floor(Math.random() * units.length)]
    await m.reply(`╭─── ୨୧ KAB ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა Ask ${global.namebot}!\n╰─────────────────────╯\n\n୨ৎ Sawal: ${text}\n୨ৎ Jawab: *${num} ${unit}*`)
  }
  handler.help = ['kapankah <pertanyaan>']
  handler.tags = ['fun']
  handler.command = ['kapankah']
  return handler
}

rbRegister("fun/kapankah", feature)

let handler = (m, ctx) => rbRun("fun/kapankah", m, ctx)

handler.command = ['kapankah']
handler.help = ["kapankah <pertanyaan>"]
handler.tags = ['fun']

export default handler
