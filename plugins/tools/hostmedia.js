// cr: Abdul MD
// tools/hostmedia — ek file: metadata + code feature (gabungan se engine7/plugins/tools/hostmedia.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hostmedia",
  "command": [
    "hostmedia",
    "serverhostmedia",
    "hostmed"
  ],
  "category": "tools",
  "desc": "Nampilin List server host media beserta Limit maksimalnya",
  "usage": "hostmedia",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/hostmedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hostmedia.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'hostmedia',
      alias: ['serverhostmedia', 'hostmedia', 'hostmed'],
      category: 'tools',
      description: 'Nampilin list server host media beserta limit maksimalnya',
      usage: 'hostmedia',
      example: 'hostmedia',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const text = `Server host media
  
  - uguu.se [max 128mb]
  - upload karein.web.id/ [max 350mb]
  - cdn.nekohime.site
  - qu.ax [max 256mb]
  - leopard.hosting.pecon.us [max 100mb]
  - e.top4top.io
  - www.upload.ee [max 100mb]
  - tmpfiles.org [max 100mb]
  - kappa.lol [max 100mb]
  - pone.rs [max 1GB]`
  
      return m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
