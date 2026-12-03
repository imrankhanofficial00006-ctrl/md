// cr: Abdul MD
// group/getppgc — ek file: metadata + code feature (gabungan se engine7/plugins/group/getppgc.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "getppgc",
  "command": [
    "getppgc",
    "ppgc"
  ],
  "category": "group",
  "desc": "Fetch kar raha hai Photo profile group",
  "usage": ".getppgc",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/getppgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getppgc.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'getppgc',
      alias: ['ppgc'],
      category: 'group',
      description: 'Fetch kar raha hai Photo profile group',
      usage: '.getppgc',
      example: '.getppgc',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 3,
      isEnabled: true
  }
  
  async function handler(m, { sock, config }) {
  
      const group = await sock.groupMetadata(m.chat)
      const sender = m.sender
  
      const admins = group.participants
          .filter(v => v.admin)
          .map(v => v.id)
  
      const ownerNumbers = config.owner?.number || []
  
      const isAdmin = admins.includes(sender)
      const isCreator = ownerNumbers.some(num => sender.includes(num))
  
      if (!isAdmin && !isCreator) {
          return m.reply(`👿 *Ara ara~*
 
 Feature ye sirf sakta hai istemal hota hai ki taraf se *Admin Group* ya *Creator Bot* ya darling 💗`)
      }
  
      await m.reply(`💗 *Ready darling~*
 Thora intezar karein ya...
 Main lein pehle Photo group ye 👀`)
  
      let pp
  
      try {
          pp = await sock.profilePictureUrl(m.chat, 'image')
      } catch {
          pp = 'https://cdn.gimita.id/download/pp%20kosong%20wa%20default%20(1)_1769506608569_52b57f5b.jpg'
      }
  
      const caption = `👿 *GROUP PROFILE DETECTED*
 
 Ara ara~ ye wo Photo group aap sab darling 📸
 
 Jaga bilkul theek group ye ya~
 Abdul MD hamesha mengawasi group ye 👀💗`
  
      await sock.sendMessage(m.chat, {
          image: { url: pp },
          caption
      }, { quoted: m.raw })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
