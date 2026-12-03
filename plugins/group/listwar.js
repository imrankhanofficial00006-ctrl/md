// cr: Abdul MD
// group/listwar — ek file: metadata + code feature (gabungan se engine1/plugins/group/listwar.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "listwar",
  "command": [
    "listwar",
    "triggerlist",
    "autolist"
  ],
  "category": "group",
  "desc": "Active/disable karein trigger list Group (type karein",
  "usage": ".listwar <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/listwar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/listwar.js'
  const module = { exports: {} }; const exports = module.exports;
  const GL = require("../../lib/ext/src/lib/listWar.js")
  
  const pluginConfig = {
      name: 'listwar',
      alias: ['triggerlist', 'autolist'],
      category: 'group',
      description: 'Active/disable karein trigger list Group (type karein "war" / "list" baghair prefix)',
      usage: '.listwar <on/off>',
      example: '.listwar on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: false
  }
  
  async function handler(m, { sock, db }) {
      const action = (m.args || [])[0]?.toLowerCase()
      const group = db.getGroup(m.chat) || {}
  
      if (!action) {
          const on = GL.isEnabled(m.chat)
          return m.reply(
              `📋 *ʟɪsᴛ ᴛʀɪɢɢᴇʀ*\n\n` +
              `> Status: *${on ? '✅ Active' : '❌ Inactive'}*\n` +
              `> Amount list: *${Object.keys(GL.getLists(m.chat)).length}*\n\n` +
              `> \`${m.prefix}listwar on\` / \`${m.prefix}listwar off\`\n` +
              `> Agar on, type karein naam list (misaal: *war*) ya *list* baghair prefix, bot seedha reply kar raha hai.`
          )
      }
  
      if (action === 'on') {
          db.setGroup(m.chat, { ...group, listWar: 'on' })
          try { await db.save() } catch {}
          m.react('✅')
          return m.reply(`✅ *List trigger enabled*\n\n> Type karein *list* ke liye dekh raha hai list list group ye.`)
      }
  
      if (action === 'off') {
          db.setGroup(m.chat, { ...group, listWar: 'off' })
          try { await db.save() } catch {}
          m.react('❌')
          return m.reply(`❌ *List trigger disabled*\n\n> List Fixed Saved, aur command \`${m.prefix}list\` abhi bhi sakta hai istemal hota hai.`)
      }
  
      return m.reply(`❌ *Ehh~* Istemal karein \`${m.prefix}listwar on\` ya \`${m.prefix}listwar off\``)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
