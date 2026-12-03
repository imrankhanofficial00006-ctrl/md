// cr: Abdul MD
const owners = require('../../lib/owners')

module.exports = {
  name: 'claimowner',
  command: ['claimowner', 'jadiowner'],
  category: 'owner',
  desc: 'Register karein akunmu ke taur par owner ke sath code se konsol bot (chat Private)',
  usage: '<kode>',
  run: async ({ sender, isGroup, isOwner, args, prefix, reply }) => {
    if (isGroup) return reply('Istemal karein command ye chat mein Private ke sath bot, mat Group mein.')
    if (isOwner) return reply('Aap ho chuka Registered ke taur par owner. ✅')
    if (!args[0]) return reply(`Dekhein code mein konsol/Terminal bot (likha hua waqt bot executed), phir bhejein:\n${prefix}claimowner <kode>`)
    const r = owners.tryClaim(sender, args[0])
    if (r.error) return reply(`❌ ${r.error}`)
    await reply(`✅ Account ye abhi Registered ke taur par *owner* (ID ${r.id}).\nFeature .addfitur, .join, wagera ho chuka sakta hai istemal hota hai. Delete karein paigham contains code abhi thori der pehle.`)
  }
}
