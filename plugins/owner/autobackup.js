// cr: Abdul MD
'use strict'
const backup = require('../../lib/backup.js')

module.exports = {
  name: 'backupdb',
  command: ['backupdb', 'dbbackup'],
  category: 'owner',
  emoji: '💾',
  desc: 'Referrals, Premium aur ForceJoin database ka foran backup Download karein',
  usage: '',
  owner: true,
  run: async ({ sock, from, msg, reply }) => {
    try {
      const buf = backup.buildBackupBuffer()
      const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
      await sock.sendMessage(from, {
        document: buf,
        mimetype: 'application/json',
        fileName: `Abdul_MD_Backup_${stamp}.json`,
        caption: '💾 *Abdul MD Database Backup* — Referrals, Premium, ForceJoin & Users.'
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ Backup banane mein masla aa gaya: ' + e.message)
    }
  }
}
