// cr: Abdul MD
// group/kick-all-member — ek file: metadata + code feature (gabungan se engine7/plugins/group/kick-all-member.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kickall",
  "command": [
    "kickall",
    "kicksemua",
    "cleargrup"
  ],
  "category": "group",
  "desc": "Kick tamam member (non-admin)",
  "usage": ".kickall member",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/kick-all-member", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kick-all-member.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'kickall',
      alias: ['kicksemua','cleargrup'],
      category: 'group',
      description: 'Kick sab member (non-admin)',
      usage: '.kickall member',
      example: '.kickall member',
      isGroup: true,
      isAdmin: true,
      isBotAdmin: true,
      cooldown: 10,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
  
      const args = m.args?.[0]
  
      if (!args || args !== 'member') {
          return m.reply(
  `╭━━〔 ❤️ Abdul MD MASS KICK 〕━━⬣
  ┃
  ┃ ⚔️ *MODE PEMBERSIHAN*
  ┃
  ┃ Istemal karein:
  ┃ • .kickall member
 ┃
 ┃ ⚠️ Hoga delete kar raha sab
 ┃ member non-admin
 ┃
 ╰━━━━━━━━━━━━━━━━⬣`
          )
      }
  
      m.react("⏳")
  
      try {
  
          const group = await sock.groupMetadata(m.chat)
  
          const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net'
  
          const members = group.participants.filter(p => 
              !p.admin && p.id !== botNumber
          )
  
          if (members.length === 0) {
              return m.reply("❌ Nahi maujood hai member ke liye di kick")
          }
  
          for (let user of members) {
              await sock.groupParticipantsUpdate(m.chat, [user.id], 'remove')
          }
  
          m.react("✅")
  
          return m.reply(
  `╭━━〔 ❤️ Abdul MD SYSTEM 〕━━⬣
  ┃
  ┃ 💀 *MASS CLEAN Kamyab*
  ┃
  ┃ 👥 Member delete kiya gaya:
  ┃ ${members.length} shakhs
 ┃
 ┃ ⚡ Group abhi zyada saaf
 ┃
 ╰━━━━━━━━━━━━━━━━⬣`
          )
  
      } catch (e) {
          m.react("❌")
          return m.reply(
  `╭━━〔 ❌ ERROR SYSTEM 〕━━⬣
  ┃
  ┃ ${e.message}
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
