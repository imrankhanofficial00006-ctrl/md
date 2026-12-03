// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const truths = [
    'Kapan terakhir kali kamu menangis dan karena apa?',
    'Kaun log is Group mein jo chupke se aap kagumi?',
    'Kya secret sab se memalukan jo abhi nahi kabhi aap batayein ke koi bhi?',
    'Agar sakta playing Time, hal kya jo chahte hain aap change karein?',
    'Berapa kali kamu stalking akun mantan dalam seminggu?'
  ]
  const handler = async (m) => {
    const t = truths[Math.floor(Math.random() * truths.length)]
    await m.reply(`╭─── ୨୧ TRUTH CHALLENGE ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა honest yaa!\n╰─────────────────────────────╯\n\n୨ৎ Sawal: *${t}*`)
  }
  handler.help = ['truth']
  handler.tags = ['fun']
  handler.command = ['truth']
  return handler
}

rbRegister("fun/truth", feature)

let handler = (m, ctx) => rbRun("fun/truth", m, ctx)

handler.command = ['truth']
handler.help = ["truth"]
handler.tags = ['fun']

export default handler
