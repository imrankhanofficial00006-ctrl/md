// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * .tema — list Theme Card rich + Theme jo Active hai
 * .tema <nama> — Theme change karein (seedha valid hai, baghair restart) — example: .tema brutal / .tema aurora
 * Sirf owner. Options Saved mein lib/database/uitheme.json
 */
'use strict'
const theme = require('../../lib/rich/theme.cjs')

let handler = async (m, { text, Reply, isCreator, prefix }) => {
  if (!isCreator) return Reply(global.mess?.owner || 'Ye Feature sirf Owner ke liye hai.')
  const p = prefix || '.'
  const arg = String(text || '').trim()
  const cur = theme.richId()

  if (!arg) {
    const list = Object.entries(theme.RICH)
      .map(([id, t]) => `${id === cur ? '▶' : '•'} *${id}* — ${t.name}${id === cur ? ' _(aktif)_' : ''}`)
      .join('\n')
    return Reply(`🎨 *THEME CARD RICH*\n\n${list}\n\nChange karein: *${p}Theme <naam>*\nMisaal: *${p}Theme brutal*`)
  }

  const id = theme.setRich(arg)
  if (!id) return Reply(`Theme *${arg}* nahi mila.\nType karein *${p}Theme* ke liye dekh raha hai list.`)
  return Reply(`✅ Theme change kiya ja sakta hai ke *${theme.RICH[id].name}* (${id}).\nSend karein *${p}menu* ke liye dekh raha hai hasilnya.`)
}

handler.command = ['tema', 'theme']
handler.help = ['tema']
handler.tags = ['owner']

module.exports = handler
