// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { buttonsToText } from '../../lib/platform/wa.js'
import { sukses, gagal } from '../../lib/core/data.js'

const quick = (text, id) => ({ type: 'reply', text, id })

let handler = async (m, { args, usedPrefix, conn }) => {
  const users = global.kdb.data.users
  const user = users[m.sender]

  if (!user.registered) return m.reply(gagal('Aapne abhi nahi Registered.'))

  const sendBtn = async (body, buttons) => {
    try {
      return await conn.sendButtons(m.chat, { text: body, footer: global.namebot || 'Abdul MD', buttons }, { quoted: m })
    } catch {
      const extra = buttonsToText(buttons)
      return m.reply(extra ? `${body}\n\n${extra}` : body)
    }
  }

  // request karein confirm pehle
  if (!args[0]) {
    return sendBtn(
      `⚠️ *Confirm Unregister*\n\n` +
      `Sab datamu (level, paise, item, wagera) hoga *delete kiya gaya se database* aur nahi sakta hai returned. ` +
      `Aap sakta hai list dobara kab sirf, lekin shuru karein se start.\n\nContinue karein?`,
      [quick('✅ Ya, Data delete karein', `${usedPrefix}unreg yes`), quick('❌ Cancel', `${usedPrefix}list`)]
    )
  }
  if (args[0].toLowerCase() !== 'yes') return m.reply(gagal('Unregister cancelled.'))

  // user jo nahi Registered nahi save hota hai database mein, toh datanya delete kiya gaya abhi bhi
  delete users[m.sender]

  return sendBtn(sukses('Unregister Success, datamu ho chuka deleted.'), [quick('📝 List Dobara', `${usedPrefix}list`)])
}

handler.help = ['xp-unregister']
handler.tags = ['user']
handler.command = ['xp-unregister', 'unreg']
handler.register = true

export default adapt(handler, { category: 'user' })
