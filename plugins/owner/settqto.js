// cr: Abdul MD
// owner/settqto — ek file: metadata + code feature (gabungan se engine1/plugins/owner/settqto.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "settqto",
  "command": [
    "settqto",
    "settq",
    "tqtoset"
  ],
  "category": "owner",
  "desc": "Setting Display tqto",
  "usage": ".settqto <v1/v2>",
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
module.exports = __hm.plugin("owner/settqto", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/settqto.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  
  const pluginConfig = {
      name: 'settqto',
      alias: ['settq', 'tqtoset'],
      category: 'owner',
      description: 'Setting Display tqto',
      usage: '.settqto <v1/v2>',
      example: '.settqto v2',
      isOwner: true,
      cooldown: 3
  }
  
  const VARIANTS = {
      v1: { id: 1, name: 'Aesthetic', desc: 'Display text lamba (default)' },
      v2: { id: 2, name: 'Table', desc: 'Display Table list member' }
  }
  
  async function handler(m, { db }) {
      const database = db || await getDatabase()
      const args = m.args || []
      const variant = args[0]?.toLowerCase()
  
      if (variant) {
          const selected = VARIANTS[variant]
  
          if (!selected) {
              return m.reply('❌ Variant valid nahi hai!\nUse karein: v1 ya v2')
          }
  
          database.setting('tqtoVariant', selected.id)
          await database.save()
  
          return m.reply(
              `✅ TQTO tabdeel kiya gaya ke *V${selected.id}*\n\n` +
              `> *${selected.name}*\n` +
              `> _${selected.desc}_`
          )
      }
  
      const current = database.setting('tqtoVariant') || 1
  
      let txt = `🎨 *SET TQTO STYLE*\n\n`
      txt += `> Variant on: *V${current}*\n`
      txt += `> _${VARIANTS[`v${current}`]?.name}_\n\n`
  
      for (const [key, val] of Object.entries(VARIANTS)) {
          const mark = val.id === current ? ' ✓' : ''
          txt += `• ${key.toUpperCase()}${mark} — ${val.desc}\n`
      }
  
      txt += `\nUse karein: .settqto v1 / v2`
  
      return m.reply(txt)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
