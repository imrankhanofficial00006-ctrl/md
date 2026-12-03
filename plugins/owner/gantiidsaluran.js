// cr: Abdul MD
// owner/gantiidsaluran — ek file: metadata + code feature (gabungan se engine7/plugins/owner/gantiidsaluran.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gantiidsaluran",
  "command": [
    "gantiidsaluran",
    "setidsaluran"
  ],
  "category": "owner",
  "desc": "Change kar raha hai tamam ID Channel mein SC",
  "usage": ".gantiidsaluran|id",
  "owner": true,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/gantiidsaluran", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gantiidsaluran.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'gantiidsaluran',
      alias: ['setidsaluran'],
      category: 'owner',
      description: 'Change kar raha hai sab ID Channel mein SC',
      usage: '.gantiidsaluran|id',
      example: '.gantiidsaluran|120363xxxx@newsletter',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
  
      let msg = m.text || ""
      let input = msg.split("|")[1]
  
      if (!input) {
          return m.reply("Example:\n.gantiidsaluran|120363xxxx@newsletter")
      }
  
      const newId = input.trim()
  
      function scan(dir){
          const files = fs.readdirSync(dir)
  
          for (let file of files){
              const full = path.join(dir, file)
              const stat = fs.statSync(full)
  
              if (stat.isDirectory()){
                  scan(full)
              } else if (file.endsWith(".js")){
                  let data = fs.readFileSync(full, "utf8")
  
                  let replaced = data.replace(/\d+@newsletter/g, newId)
  
                  fs.writeFileSync(full, replaced)
              }
          }
      }
  
      scan("./")
  
      await m.reply(`╭━━〔 ❤️ Abdul MD SYSTEM ❤️ 〕━━⬣
 ┃ ✅ ID Channel kamyab change kiya ja sakta hai
 ┃
 ┃ ID Naya :
 ┃ ${newId}
 ┃
 ┃ 🔄 Bot hoga restart mein 5 second...
 ╰━━━━━━━━━━━━━━━━⬣`)
  
      setTimeout(() => {
          process.exit()
      }, 5000)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
