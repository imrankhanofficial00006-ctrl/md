// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const jokes = [
    'Kenapa superman bajunya ketat?\nKarena kalau longgar namanya super jumbo! 🦸‍♂️',
    'Fish kya jo matanya bohot?\nFish teri sekilo! 🐟',
    'Duck kya jo jalannya muter left lagatar?\nDuck locked hai stang! 🦆',
    'Minyak apa yang bikin mabuk?\nMinyaksikan senyum manismu! (˶ᵔ ᵕ ᵔ˶)'
  ]
  const handler = async (m) => {
    const j = jokes[Math.floor(Math.random() * jokes.length)]
    await m.reply(`╭─── ୨୧ JOKES FATHER-FATHER ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ketawa pehle chalein!\n╰──────────────────────────────╯\n\n${j}`)
  }
  handler.help = ['jokes']
  handler.tags = ['fun']
  handler.command = ['jokes']
  return handler
}

rbRegister("fun/jokes", feature)

let handler = (m, ctx) => rbRun("fun/jokes", m, ctx)

handler.command = ['jokes']
handler.help = ["jokes"]
handler.tags = ['fun']

export default handler
