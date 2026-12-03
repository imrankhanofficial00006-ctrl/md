// cr: Abdul MD
// info/buildml — ek file: metadata + code feature (gabungan se engine7/plugins/info/buildml.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "buildml",
  "command": [
    "buildml"
  ],
  "category": "info",
  "desc": "Build hero Mobile Legends",
  "usage": ".buildml <hero>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/buildml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/buildml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
    name: 'buildml',
    alias: [],
    category: 'info',
    description: 'Build hero Mobile Legends',
    usage: '.buildml <hero>',
    example: '.buildml gusion',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true
  }
  
  async function handler(m, { sock }) {
    let text = m.args?.join(" ")
    if (!text) {
      return m.reply(
        `📚 *BUILD ML*\n\n> Feedback naam Character\n\nMisaal: ${m.prefix}buildml gusion`
      )
    }
  
    m.react("⏱️")
  
    try {
      const { data } = await axios.get(
        `https://api.apocalypse.web.id/search/buildml?hero=${encodeURIComponent(text)}`
      )
  
      const heroes = data.builds
      if (!heroes || !heroes.length) {
        return m.reply("❌ Build nahi mila")
      }
  
      const pickRandom = heroes[Math.floor(Math.random() * heroes.length)]
      const title = pickRandom.title
  
      const itemnya = pickRandom.items?.map(v => {
        return `*ITEM NYA*
  🌿 \`Naam\`: ${v.name}
  🔮 \`Type\`: ${v.type}
  💵 \`Qeemat\`: ${v.price}
  
  *STATS*
  🚧 \`Magic Power\`: ${v.stats?.magic_power || "-"}
  👻 \`Movement Speed\`: ${v.stats?.movement_speed || "-"}
  🎗️ \`Magic Penetration\`: ${v.stats?.magic_penetration || "-"}
  
  *PASSIVE*
  ${v.passive_description || "-"}`
      }).join("\n\n")
  
      m.reply(`*BUILD ${text.toUpperCase()}*
  
  🍯 *Title*
  ${title}
  
  ${itemnya}`)
  
    } catch (error) {
      console.error('BuildML Error:', error)
      await m.reply(`❌ *Nakaam*
  
  > ${error.message}`)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
