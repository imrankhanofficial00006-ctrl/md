// cr: Abdul MD
// owner/delfiledb — ek file: metadata + code feature (gabungan se engine1/plugins/owner/delfiledb.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "delfiledb",
  "command": [
    "delfiledb",
    "dbdel",
    "hapusdb"
  ],
  "category": "owner",
  "desc": "delete karein file JSON se database",
  "usage": ".delfiledb [namafile] [folder]",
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
module.exports = __hm.plugin("owner/delfiledb", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delfiledb.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  
  const DATABASE_DIR = '/home/container/database/'
  
  const pluginConfig = {
      name: 'delfiledb',
      alias: ['dbdel', 'hapusdb'],
      category: 'owner',
      description: 'Delete karein file JSON se database',
      usage: '.delfiledb [namafile] [folder]',
      example: '.delfiledb userdata users',
      isOwner: true,
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m) {
      const args = m.args
      const fileName = args[0]?.toLowerCase().replace(/[^a-z0-9]/g,'')
      const folderName = (args[1]?.toLowerCase().replace(/[^a-z0-9]/g,'') || 'other')
  
      if (!fileName) return m.reply('❌ *Ehh~* Naam likhein file ke liye delete kiya gaya~ 🥺')
  
      const filePath = path.join(DATABASE_DIR, folderName, `${fileName}.json`)
      if (!fs.existsSync(filePath)) return m.reply(`❌ *Ehh~* File ${fileName}.json nahi mila~ 🥺`)
  
      fs.unlinkSync(filePath)
      m.react('✅')
      return m.reply(`✅ *Yatta~* File ${fileName}.json kamyab delete kiya gaya se folder ${folderName} ✨`)
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
