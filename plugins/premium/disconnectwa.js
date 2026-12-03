// cr: Abdul MD
// Disconnect user's active 2-day WhatsApp Connect session
'use strict'
const subbot = require('../../lib/subbot.js')

module.exports = {
  name: 'disconnectwa',
  command: ['disconnectwa', 'stopconnect'],
  category: 'premium',
  emoji: '🔌',
  desc: 'Apna active 2-din WhatsApp Connect session band karein',
  usage: '',
  run: async ({ sender, reply }) => {
    const ok = subbot.stopSession(sender)
    if (!ok) return reply('ℹ️ Aap ka koi active WhatsApp Connect session nahi chal raha.')
    return reply('✅ Aap ka WhatsApp Connect session kamyabi se disconnect kar diya gaya hai.')
  }
}
