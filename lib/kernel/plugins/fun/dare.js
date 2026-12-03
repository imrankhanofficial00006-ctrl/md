// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const dares = [
    'Kirim voice note bernyanyi lagu anak-anak ke grup ini selama 15 detik!',
    'Photo change karein Profile WhatsApp aap toh Photo Cartoon funny dauran 1 jam!',
    'Chat log Number 1 mein kontakmu ke sath Text "Main yaad aa rahi hai aap" phir send karein screenshotnya!',
    `Type karein Sentence "Main pyaar ${global.namebot}" di status WhatsApp aap!`,
    'Telepon temanmu lalu pura-pura menangis minta tolong!'
  ]
  const handler = async (m) => {
    const d = dares[Math.floor(Math.random() * dares.length)]
    await m.reply(`╭─── ୨୧ DARE CHALLENGE ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა brave challenge?\n╰────────────────────────────╯\n\n୨ৎ Challenge: *${d}*`)
  }
  handler.help = ['dare']
  handler.tags = ['fun']
  handler.command = ['dare']
  return handler
}

rbRegister("fun/dare", feature)

let handler = (m, ctx) => rbRun("fun/dare", m, ctx)

handler.command = ['dare']
handler.help = ["dare"]
handler.tags = ['fun']

export default handler
