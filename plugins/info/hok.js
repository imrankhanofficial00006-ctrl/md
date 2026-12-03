// cr: Abdul MD
// info/hok — ek file: metadata + code feature (gabungan se engine7/plugins/info/hok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hok",
  "command": [
    "hok",
    "hokinfo",
    "honorofkings"
  ],
  "category": "info",
  "desc": "Info Character Honor of Kings",
  "usage": ".hok <nama karakter>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/hok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hok.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const scrapeHokCharacter = __hmDef(require("../../lib/ext/src/scraper/hokinfo.e4.js"));
  const pluginConfig = {
      name: 'hok',
      alias: ['hokinfo', 'honorofkings'],
      category: 'info',
      description: 'Maloomat Character Honor of Kings',
      usage: '.hok <naam karakter>',
      example: '.hok Dyadia',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const name = m.args.join(' ')
      if (!name) {
          return m.reply(`🎮 *ʜᴏɴᴏʀ ᴏꜰ ᴋɪɴɢs*\n\n> Naam likhein Character\n\n\`Misaal: ${m.prefix}hok Dyadia\``)
      }
      
      m.react('🔍')
      
      try {
          const data = await scrapeHokCharacter(name)
          
          if (!data || !data.title) {
              m.react('❌')
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Character "${name}" nahi mila`)
          }
          
          m.react('🎮')
          
          const profile = data.profile || {}
          let caption = `🎮 *ʜᴏɴᴏʀ ᴏꜰ ᴋɪɴɢs*\n\n`
          caption += `╭┈┈⬡「 👤 *${data.title.toUpperCase()}* 」\n`
          
          if (profile.Class) caption += `┃ ⚔️ ᴄʟᴀss: \`${profile.Class}\`\n`
          if (profile.Focus) caption += `┃ 🎯 ꜰᴏᴄᴜs: \`${profile.Focus}\`\n`
          if (profile.Specialty) caption += `┃ ✨ sᴘᴇᴄɪᴀʟᴛʏ: \`${profile.Specialty}\`\n`
          if (profile.Lanes) caption += `┃ 🛤️ ʟᴀɴᴇs: \`${profile.Lanes}\`\n`
          if (profile.Price) caption += `┃ 💰 ᴘʀɪᴄᴇ: \`${profile.Price}\`\n`
          if (profile.Species) caption += `┃ 🧬 sᴘᴇᴄɪᴇs: \`${profile.Species}\`\n`
          if (profile.Height) caption += `┃ 📏 ʜᴇɪɢʜᴛ: \`${profile.Height}\`\n`
          if (profile.Region) caption += `┃ 🌍 ʀᴇɢɪᴏɴ: \`${profile.Region}\`\n`
          if (profile.Faction) caption += `┃ 🏰 ꜰᴀᴄᴛɪᴏɴ: \`${profile.Faction}\`\n`
          
          caption += `╰┈┈⬡\n\n`
          
          if (data.skills?.length) {
              caption += `⚡ *sᴋɪʟʟs*\n> \`${data.skills.join(', ')}\`\n\n`
          }
          
          if (data.lore) {
              const shortLore = data.lore.length > 500 ? data.lore.substring(0, 500) + '...' : data.lore
              caption += `📜 *ʟᴏʀᴇ*\n> ${shortLore}\n\n`
          }
          
          caption += `> 🔗 \`${data.url}\``
          
          if (data.image) {
              await sock.sendMessage(m.chat, {
                  image: { url: data.image },
                  caption
              }, { quoted: m })
          } else {
              await m.reply(caption)
          }
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
