// cr: Abdul MD
// .uimode — chunein Display bot: rich (Card RICH HTML asli, show automatic) ya text (Reply text normal)
const uimode = require('../../lib/uimode')
const theme = require('../../lib/theme')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'uimode',
  command: ['uimode', 'modetampilan', 'tampilanbot'],
  category: 'info',
  emoji: '🎛️',
  desc: 'Dekhein / badlein Display bot: rich (Card HTML) ya text',
  usage: 'rich | text',
  run: async ({ args, prefix, reply, isOwner }) => {
    const now = uimode.get()
    const sub = (args[0] || '').toLowerCase()

    if (!sub) {
      return reply(
        panel('MODE DISPLAY', [
          {
            head: '🎛️ *IS WAQT*',
            lines: [
              `Mode: ${now.toUpperCase()}${uimode.isNative() ? ' (rich HTML asli, baghair Image)' : ''}`,
              `Theme Card: ${theme.rich().emoji} ${theme.rich().name}`
            ]
          },
          {
            head: '📖 *OPTIONS*',
            lines: [
              `${prefix}uimode rich — sab Reply & menu toh Card RICH HTML (show automatic, baghair Button Download karein)`,
              `${prefix}uimode text — Reply text normal`,
              `${prefix}Theme — badlein Theme Color Card (default: Koboy Noir)`
            ],
            plain: true
          }
        ])
      )
    }

    if (!isOwner) return reply('Sirf owner jo ijazat change kar raha hai mode Display.')
    const m = uimode.set(sub)
    if (!m) return reply(`Options nahi known "${sub}". Istemal karein: ${prefix}uimode rich  ya  ${prefix}uimode text`)
    return reply(
      panel('MODE DISPLAY CHANGED', [
        { head: '✅ *ACTIVE*', lines: [m === 'rich' ? 'RICH — Card HTML asli, show automatic' : 'TEXT — balasan teks biasa'] },
        { head: '💡 *STEP*', lines: [`Type karein ${prefix}menu ke liye dekh raha hai hasilnya`, 'Berlaku langsung, tanpa restart'] }
      ])
    )
  }
}
