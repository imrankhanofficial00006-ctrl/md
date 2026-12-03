// cr: Abdul MD
// owner/templateplugin — ek file: metadata + code feature (gabungan se engine3/plugins/owner/templateplugin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "templateplugin",
  "command": [
    "templateplugin",
    "tplplugin",
    "plugin-template"
  ],
  "category": "owner",
  "desc": "Generate plugin template (Owner Only)",
  "usage": ".templateplugin",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/templateplugin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/templateplugin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'templateplugin',
      alias: ['tplplugin', 'plugin-template'],
      category: 'owner',
      description: 'Generate plugin template (Owner Only)',
      usage: '.templateplugin',
      example: '.templateplugin',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  function handler(m, { sock }) {
      const template = `
  const pluginConfig = {
      name: 'misaal',
      alias: ['ex'],
      category: 'info',
      description: 'Misaal plugin',
      usage: '.misaal',
      misaal: '.misaal',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      taqat: 1,
      isEnabled: true
  }
  async function handler(m, { sock }) {
      try {
          await m.reply('This is an misaal plugin!')
      } catch (error) {
          console.error('Misaal Plugin Error:', error)
          await m.reply('❌ *Nakaam*\\n\\n> ' + error.paigham)
      }
  }
  export { pluginConfig as config, handler }
  `
      m.reply(`\`\`\`${template}\`\`\``)
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
