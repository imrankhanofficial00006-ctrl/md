// cr: Abdul MD
// talash/apkpure — ek file: metadata + code feature (gabungan se engine7/plugins/talash/apkpure.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "apkpure",
  "command": [
    "apkpure",
    "apkp"
  ],
  "category": "search",
  "desc": "search karein APK di ApkPure",
  "usage": ".apkpure <query>",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/apkpure", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/apkpure.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
      name: 'apkpure',
      alias: ['apkp'],
      category: 'search',
      description: 'Talash karein APK di ApkPure',
      usage: '.apkpure <query>',
      example: '.apkpure WhatsApp',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
      
      if (!query) {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}apkpure <query>\`\n\n` +
              `> Misaal:\n` +
              `> \`${m.prefix}apkpure WhatsApp\``
          )
      }
      
      try {
          const res = await axios.get(`https://api.nekolabs.web.id/dsc/apkpure/search?q=${encodeURIComponent(query)}`)
          
          if (!res.data?.success || !res.data?.result?.length) {
              return m.reply(`❌ Nahi mila nateeja ke liye: ${query}`)
          }
          
          const apps = res.data.result.slice(0, 5)
          
          let txt = `📱 *ᴀᴘᴋᴘᴜʀᴇ sᴇᴀʀᴄʜ*\n\n`
          txt += `> Query: *${query}*\n\n`
          
          apps.forEach((a, i) => {
              txt += `*${i + 1}.* \`\`\`${a.name}\`\`\`\n`
              txt += `   ├ 📦 \`${a.package}\`\n`
              txt += `   ├ 📥 \`${a.installed}\`\n`
              txt += `   ├ ⭐ \`${a.score}/10\`\n`
              txt += `   ├ 🏷️ \`v${a.version}\`\n`
              txt += `   └ 🔗 \`${a.url}\`\n\n`
          })
          
          return m.reply(txt.trim())
          
      } catch (err) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
