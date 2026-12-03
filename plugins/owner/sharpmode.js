// cr: Abdul MD
// owner/sharpmode — ek file: metadata + code feature (gabungan se engine8/plugins/owner/sharpmode.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "sharpmode",
  "command": [
    "sharpmode",
    "sharpringan",
    "sharplight"
  ],
  "category": "owner",
  "desc": "Active/disable karein mode halka sharp (permanent)",
  "usage": ".sharpmode <on|off|status>",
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
module.exports = __hm.plugin("owner/sharpmode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sharpmode.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { sharp, getSharpMode, setSharpMode } = require("../../lib/ext/src/lib/haimiya-lazy.js");
  
  const pluginConfig = {
      name: 'sharpmode',
      alias: ['sharpringan', 'sharplight'],
      category: 'owner',
      description: 'On/off karein mode halka sharp (permanent)',
      usage: '.sharpmode <on|off|status>',
      example: '.sharpmode on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  function statusText() {
      const light = getSharpMode()
      let live = ''
      try {
          const c = sharp.cache()
          live = `\n> cache: ${c.memory.max === 0 ? 'off' : c.memory.max + ' MB / ' + c.items.max + ' item'}` +
                 `\n> thread: ${sharp.concurrency()}`
      } catch {}
      return `🖼️ *sʜᴀʀᴘ ᴍᴏᴅᴇ*\n\n> Status: ${light ? '✅ Halka (Active)' : '⛔ Standard bot (Inactive)'}${live}`
  }
  
  async function handler(m) {
      if (!config.isOwner(m.sender)) {
          return m.reply('❌ *Owner Only!*')
      }
  
      const arg = (m.args?.[0] || '').toLowerCase()
  
      if (['on', 'Active', 'enable', '1'].includes(arg)) {
          setSharpMode(true)
          return m.reply('✅ Sharp mode halka Active.\n> Permanen, Fixed Active ke baad restart.')
      }
      if (['off', 'Inactive', 'disable', '0'].includes(arg)) {
          setSharpMode(false)
          return m.reply('⛔ Sharp mode halka disabled.\n> Wapas ke tuning default bot (cache 16 MB, 1 thread).')
      }
      if (!arg || arg === 'status' || arg === 'cek') {
          return m.reply(statusText() + `\n\n*Istemal karein:* .sharpmode on / off`)
      }
      return m.reply('Istemal karein: .sharpmode on | off | status')
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
