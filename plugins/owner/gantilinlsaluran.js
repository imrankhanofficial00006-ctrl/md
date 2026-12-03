// cr: Abdul MD
// owner/gantilinlsaluran — ek file: metadata + code feature (gabungan se engine7/plugins/owner/gantilinlsaluran.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gantilinksaluran",
  "command": [
    "gantilinksaluran",
    "setlinksaluran"
  ],
  "category": "owner",
  "desc": "Change kar raha hai tamam link Channel mein SC",
  "usage": ".gantilinksaluran|link",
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
module.exports = __hm.plugin("owner/gantilinlsaluran", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gantilinlsaluran.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'gantilinksaluran',
      alias: ['setlinksaluran'],
      category: 'owner',
      description: 'Change kar raha hai sab link Channel mein SC',
      usage: '.gantilinksaluran|link',
      example: '.gantilinksaluran|https://whatsapp.com/channel/xxxxxxxxxxxx',
      isOwner: true,
      cooldown: 3,
      isEnabled: true
  }
  
  async function handler(m) {
  
      let msg = m.text || ""
      let input = msg.split("|")[1]
  
      if (!input) {
          return m.reply(`Misaal:
  .gantilinksaluran|https://whatsapp.com/channel/xxxxxxxxxxxx`)
      }
  
      const newLink = input.trim()
  
      function scan(dir){
          const files = fs.readdirSync(dir)
  
          for (let file of files){
              const full = path.join(dir, file)
              const stat = fs.statSync(full)
  
              if (stat.isDirectory()){
                  scan(full)
              } else if (file.endsWith(".js")){
                  let data = fs.readFileSync(full, "utf8")
  
                  // regex badlein sab link channel WA
                  let replaced = data.replace(/https:\/\/whatsapp\.com\/channel\/[a-zA-Z0-9]+/g, newLink)
  
                  fs.writeFileSync(full, replaced)
              }
          }
      }
  
      scan("./")
  
      await m.reply(`╭━━〔 💗 Abdul MD SYSTEM 💗 〕━━⬣
 ┃ ✅ Link Channel kamyab change kiya ja sakta hai
 ┃
 ┃ 🔗 Link Naya :
 ┃ ${newLink}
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
