// cr: Abdul MD
// owner/groupreact — Switch Reaction automatic par Notification member dakhil hon / bahir niklein group (logika reaksinya: plugins/group/groupreact.hook.js)
const COMMANDS = {
  joinreact: { property: 'joinReact', title: 'JOIN REACT', emoji: '👋 🎉 💗', description: 'reaction automatic par Notification waqt member dakhil hon group' },
  leavereact: { property: 'leaveReact', title: 'LEAVE REACT', emoji: '😢 👋 🚶‍♂️', description: 'reaction automatic par Notification waqt member bahir niklein/nikala gaya' }
}

module.exports = {
  name: 'groupreact',
  command: ['joinreact', 'leavereact'],
  category: 'owner',
  desc: 'Reaction automatic waqt member dakhil hon / bahir niklein group',
  usage: 'on / off / status',
  owner: true,
  run: async ({ command, args, prefix, settings, saveSettings, reply }) => {
    const cfg = COMMANDS[command]
    if (!cfg) return
    if (!settings || typeof settings !== 'object') return reply('✗ Settings bot nahi mila.')

    const action = String(args?.[0] || '').trim().toLowerCase()
    if (action === 'on' || action === 'off') {
      settings[cfg.property] = action === 'on'
      try { saveSettings() } catch (err) {
        console.log('[GROUP AUTO REACT] Nakaam save kar raha hai settings:', err?.message || err)
        return reply('✗ Nakaam save kar raha hai settings reaction database mein.')
      }
    } else if (action && action !== 'status') {
      return reply(`Format: ${prefix}${command} on/off\nStatus: ${settings[cfg.property] === false ? 'OFF' : 'ON'}`)
    }

    const enabled = settings[cfg.property] !== false
    return reply(
      `╭─「 ${cfg.title} 」\n` +
      `│ Status : ${enabled ? 'ON' : 'OFF'}\n` +
      `│ Emoji  : ${cfg.emoji}\n` +
      `│ Function : ${cfg.description}\n` +
      `│\n` +
      `│ ${prefix}${command} on\n` +
      `│ ${prefix}${command} off\n` +
      `╰────────────────`
    )
  }
}
