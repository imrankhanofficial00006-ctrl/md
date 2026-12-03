// cr: Abdul MD
// .tema — badlein Theme Display: Color Card rich aur mode Color
const theme = require('../../lib/theme')
const uimode = require('../../lib/uimode')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'tema',
  command: ['tema', 'theme', 'gayatampilan'],
  category: 'info',
  emoji: '🎨',
  desc: 'Dekhein & badlein Theme Display bot (rich)',
  usage: 'rich <naam> | Color <tema|category>',
  run: async ({ args, prefix, reply, isOwner }) => {
    const sub = (args[0] || '').toLowerCase()
    const val = args[1]
    const richList = Object.entries(theme.RICH).map(([id, t]) => `${t.emoji} ${id} — ${t.name}${id === theme.richId() ? ' ✅ Active' : ''}`)

    if (!sub) {
      return reply(
        panel('THEME DISPLAY', [
          { head: '🎛️ *MODE IS WAQT*', lines: [`Tampilan: ${uimode.get().toUpperCase()}`, `Color Card: ${theme.unify() ? 'shamil hon Theme' : 'per Category'}`] },
          { head: '🌈 *THEME RICH (Card HTML)*', lines: richList, plain: true },
          { head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}Theme rich sunset`, `${prefix}Theme Color Theme (sab Card ek Color)`, `${prefix}Theme Color category (Color farq har category)`, `${prefix}Theme reset`] }
        ])
      )
    }
    if (!isOwner) return reply('Sirf owner jo ijazat change kar raha hai Theme. Aap Fixed sakta hai dekh raha hai list ke sath ' + prefix + 'Theme')

    if (sub === 'reset') {
      theme.setRich('Ink'); theme.setUnify(true)
      return reply(panel('THEME DIRESET', [{ head: '✅ *COMPLETE*', lines: ['Rich: Tinta (putih dominan, hitam-putih komik)', 'Warna: satu tema'] }]))
    }
    if (sub === 'warna') {
      const v = String(val || '').toLowerCase()
      if (!['tema', 'kategori'].includes(v)) return reply(`Chunein: ${prefix}Theme Color Theme ya ${prefix}Theme Color category`)
      theme.setUnify(v === 'tema')
      return reply(panel('COLOR CARD', [{ head: '✅ *CHANGED*', lines: [v === 'tema' ? 'Tamam Card rich use karta hai Color Theme' : 'Warna kartu mengikuti kategori fitur'] }, { head: '💡 *STEP*', lines: [`Type karein ${prefix}menu ke liye dekh raha hai hasilnya`] }]))
    }
    if (sub === 'rich') {
      const id = theme.setRich(val)
      if (!id) return reply(`Naam nahi known "${val || ''}". Type karein ${prefix}Theme ke liye list.`)
      const label = `${theme.RICH[id].emoji} ${theme.RICH[id].name}`
      const hint = uimode.get() !== 'rich' ? `Theme rich show waqt ${prefix}uimode rich` : `Type karein ${prefix}menu ke liye dekh raha hai hasilnya`
      return reply(panel('THEME CHANGED', [{ head: '✅ *ACTIVE*', lines: [label] }, { head: '💡 *STEP*', lines: [hint, 'Berlaku langsung, tanpa restart'] }]))
    }
    return reply(`Command nahi known. Type karein ${prefix}Theme ke liye madad.`)
  }
}
