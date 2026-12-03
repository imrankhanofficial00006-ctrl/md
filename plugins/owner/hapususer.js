// cr: Abdul MD
// owner/hapususer — ek file: metadata + code feature (gabungan se engine7/plugins/owner/hapususer.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hapususer",
  "command": [
    "hapususer",
    "deluser",
    "deleteuser"
  ],
  "category": "owner",
  "desc": "delete karein user se database",
  "usage": ".hapususer",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/hapususer", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapususer.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'hapususer',
      alias: ['deluser','deleteuser'],
      category: 'owner',
      description: 'Delete karein user se database',
      usage: '.hapususer',
      isOwner: true,
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
  
      const db = getDatabase()
      const args = m.args || []
  
      // ✅ CONFIRM Delete karein
      if (args[0] === '--confirm' && args[1]) {
  
          const target = args[1]
          const user = db.data.users[target]
  
          if (!user) {
              return m.reply(`❌ User nahi mila.`)
          }
  
          delete db.data.users[target]
          db.save()
  
          return m.reply(
  `╭━━━〔 💔 Abdul MD DELETE 💔 〕━━━⬣
  ┃
  ┃ Ara ara~ user kamyab delete kiya gaya 😈
  ┃
  ┃ 👤 Target : ${target}
 ┃ 💣 Status : *Deleted*
 ┃
 ┃ Mat naughty dobara ya darling...
 ┃ ya aap agla / Next 😏
 ┃
 ╰━━━━━━━━━━━━━━━━━━⬣`
          )
      }
  
      // 📋 LEIN USER LIST
      const users = Object.entries(db.data.users || {})
  
      if (users.length === 0) {
          return m.reply(`❌ Nahi maujood hai user database mein.`)
      }
  
      // 🔽 FORMAT LIST
      const rows = users.slice(0, 50).map(([jid, user]) => ({
          title: user.name || 'No Name',
          description: `💰 Coins: ${user.koin || 0}`,
          id: `${m.prefix}hapususer --confirm ${jid}`
      }))
  
      // 💗 UI Abdul MD
      await sock.sendMessage(m.chat, {
          text:
  `╭━━━〔 💗 Abdul MD SYSTEM 💗 〕━━━⬣
  ┃
  ┃ Hai ${m.pushName || 'Darling'} 😋
 ┃ Chahte hain delete karein kaun ye?
 ┃
 ┃ Chunein user neeche ya~
 ┃ Mat ghalat chunein 😈
 ┃
 ╰━━━━━━━━━━━━━━━━━━⬣`,
          footer: 'Abdul MD 💗',
          interactiveButtons: [
              {
                  name: 'single_select',
                  buttonParamsJson: JSON.stringify({
                      title: '💀 Chunein Target',
                      sections: [
                          {
                              title: 'List User',
                              rows
                          }
                      ]
                  })
              }
          ]
      }, { quoted: m })
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
