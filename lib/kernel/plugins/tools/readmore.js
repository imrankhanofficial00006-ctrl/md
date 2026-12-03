// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text, usedPrefix, command, reply }) => {
    if (!text) return reply(`*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} text start|text selengkapnya`)

    let [left, ...right] = text.split('|')
    if (!right.length) return reply(`❌ Istemal karein pemisah Sign *|*\n*ᴄᴏɴᴛᴏʜ:* ${usedPrefix}${command} Salam|Ye text sembunyi`)

    const readmore = '\u200e'.repeat(4001)
    reply(`${left.trim()}${readmore}\n${right.join('|').trim()}`)
  }

  handler.help = ['readmore <teks|teks>']
  handler.tags = ['tools']
  handler.command = ['readmore']

  handler.limit = true;
  return handler
}

rbRegister("tools/readmore", feature)

let handler = (m, ctx) => rbRun("tools/readmore", m, ctx)

handler.command = ['readmore']
handler.help = ["readmore <teks|teks>"]
handler.tags = ['tools']

export default handler
