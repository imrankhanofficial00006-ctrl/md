// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text }) => {
    if (!text) {
      return m.reply(
        `🧮 *KALKULATOR SMART ${global.namebot}*\n\n` +
        `Istemal ki misaal:\n` +
        `• *.calc 50 * 20*\n` +
        `• *.calc 1000 / 4 + 150*\n` +
        `• *.kalkulator (25 + 75) * 5*`
      )
    }

    const clean = text.replace(/[^0-9+\-*/().\s]/g, '')
    if (!clean.trim()) return m.reply('❌ Format Calculation Math ghalat hai!')

    try {
      const result = Function(`'use strict'; return (${clean})`)()
      await m.reply(
        `╭─── ୨୧ KALKULATOR ୨୧ ───╮\n` +
        `│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა nateeja calculate karein!\n` +
        `╰─────────────────────────╯\n\n` +
        `୨ৎ Question : *${clean.trim()}*\n` +
        `୨ৎ Nateeja : *${result.toLocaleString('id-ID')}*`
      )
    } catch {
      await m.reply('❌ Nakaam calculating ekspresi Math wo!')
    }
  }

  handler.help = ['calc <ekspresi>', 'kalkulator <ekspresi>']
  handler.tags = ['tools']
  handler.command = ['calc']
  return handler
}

rbRegister("tools/calc", feature)

let handler = (m, ctx) => rbRun("tools/calc", m, ctx)

handler.command = ['calc']
handler.help = ["calc <ekspresi>", "kalkulator <ekspresi>"]
handler.tags = ['tools']

export default handler
