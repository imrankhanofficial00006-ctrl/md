// cr: Abdul MD
// random/couple — ek file: metadata + code feature (gabungan se engine3/plugins/random/couple.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ppcouple",
  "command": [
    "ppcouple",
    "cp",
    "ppcp"
  ],
  "category": "fun",
  "desc": "Random Image pp couple",
  "usage": ".ppcouple",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/random").split('\\').join('/')
module.exports = __hm.plugin("random/couple", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/couple.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { downloadMediaMessage } = require("../../lib/ext/src/lib/baileys.js");
  const fs = __hmDef(require("fs"));
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'ppcouple',
      alias: ['cp', 'ppcp'],
      category: 'fun',
      description: 'Random tasveer pp couple',
      usage: '.ppcouple',
      isGroup: true,
      isBotAdmin: false,
      isAdmin: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  };
  
  async function handler(m, { sock }) {
     try {
          const res = await axios.get(`https://api.deline.web.id/random/ppcouple`)
          const data = res.data.result
          const cowo = data.cowo
          const cewe = data.cewe
          await sock.sendMessage(m.chat, {
              albumMessage: [
                  {
                      image: { url: cowo },
                  },
                  {
                      image: { url: cewe },
                  }
              ]
          }, { quoted: m })
     } catch (error) {
      m.reply(te(m.prefix, m.command, m.pushName))
     }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
