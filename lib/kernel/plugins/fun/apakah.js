// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text }) => {
    if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Chahte hain Ask kya kya Sweet? Misaal: *.apakah main handsome?*')
    const answers = ['Iya banget! ♡', 'Lagta hai iya (˶ᵔ ᵕ ᵔ˶)', 'Ho sakta hai iya ho sakta hai nahi~', 'Shayad nahi ..', 'Zaroor nahi ! ><', 'Coba tanya lagi nanti yaa ♡']
    const res = answers[Math.floor(Math.random() * answers.length)]
    await m.reply(`╭─── ୨୧ KYA ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა Ask ${global.namebot}!\n╰─────────────────────╯\n\n୨ৎ Sawal: ${text}\n୨ৎ Jawab: *${res}*`)
  }
  handler.help = ['apakah <pertanyaan>']
  handler.tags = ['fun']
  handler.command = ['apakah']
  return handler
}

rbRegister("fun/apakah", feature)

let handler = (m, ctx) => rbRun("fun/apakah", m, ctx)

handler.command = ['apakah']
handler.help = ["apakah <pertanyaan>"]
handler.tags = ['fun']

export default handler
