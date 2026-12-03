// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text }) => {
    const choices = ['batu', 'Scissors', 'kertas']
    if (!text || !choices.includes(text.toLowerCase().trim())) {
      return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Select karein pilihanmu Sweet: *Stone*, *Scissors*, ya *Paper*!\nExample: *.suit Stone*')
    }
    const userChoice = text.toLowerCase().trim()
    const botChoice = choices[Math.floor(Math.random() * choices.length)]
    let result = ''
    if (userChoice === botChoice) result = 'Seri! Hum sehati ♡'
    else if (
      (userChoice === 'batu' && botChoice === 'gunting') ||
      (userChoice === 'gunting' && botChoice === 'kertas') ||
      (userChoice === 'kertas' && botChoice === 'batu')
    ) result = 'Aap Win kar gaye! Hebat bohot (˶ᵔ ᵕ ᵔ˶)'
    else result = `${global.namebot} Jeet gaye! Mat rona yaa ><`

    await m.reply(`╭─── ୨୧ SUIT PVP ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა suit game!\n╰──────────────────────╯\n\n୨ৎ Options Aap : *${userChoice}*\n୨ৎ Options ${global.namebot}: *${botChoice}*\n\n୨ৎ Nateeja: *${result}*`)
  }
  handler.help = ['suit <batu/gunting/kertas>']
  handler.tags = ['fun']
  handler.command = ['suit']
  return handler
}

rbRegister("fun/suit", feature)

let handler = (m, ctx) => rbRun("fun/suit", m, ctx)

handler.command = ['suit']
handler.help = ["suit <batu/gunting/kertas>"]
handler.tags = ['fun']

export default handler
