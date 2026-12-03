// cr: Abdul MD
// owner/getfiledb — ek file: metadata + code feature (gabungan se engine1/plugins/owner/getfiledb.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "getfiledb",
  "command": [
    "getfiledb",
    "dbget",
    "ambildb"
  ],
  "category": "owner",
  "desc": "Lein file JSON se database",
  "usage": ".getfiledb [namafile] [folder]",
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
module.exports = __hm.plugin("owner/getfiledb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getfiledb.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  
  const DATABASE_DIR = '/home/container/database/'
  
  const pluginConfig = {
      name: 'getfiledb',
      alias: ['dbget', 'ambildb'],
      category: 'owner',
      description: 'Lein file JSON se database',
      usage: '.getfiledb [namafile] [folder]',
      example: '.getfiledb userdata users',
      isOwner: true,
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args
      const fileName = args[0]?.toLowerCase().replace(/[^a-z0-9]/g,'')
      const folderName = (args[1]?.toLowerCase().replace(/[^a-z0-9]/g,'') || 'other')
  
      if (!fileName) return m.reply('❌ *Ehh~* Naam likhein file ke liye taken~ 🥺')
  
      const filePath = path.join(DATABASE_DIR, folderName, `${fileName}.json`)
      if (!fs.existsSync(filePath)) return m.reply(`❌ *Ehh~* File ${fileName}.json nahi mila~ 🥺`)
  
      await sock.sendMessage(m.chat, { 
          document: fs.readFileSync(filePath), 
          fileName: `${fileName}.json`, 
          mimetype: 'application/json' 
      })
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
