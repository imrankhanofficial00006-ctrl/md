// cr: Abdul MD
// main/benefitowner — ek file: metadata + code feature (gabungan se engine7/plugins/main/benefitowner.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "benefitowner",
  "command": [
    "benefitowner",
    "ownerbenefits",
    "ownerfitur"
  ],
  "category": "info",
  "desc": "dekhein Explanation aur List Feature sirf Owner",
  "usage": ".benefitowner",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/benefitowner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/benefitowner.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAllPlugins } = require("../../lib/ext/src/lib/haimiya-plugins.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'benefitowner',
      alias: ['ownerbenefits', 'ownerfitur'],
      category: 'info',
      description: 'Dekhein Explanation aur list feature sirf Owner',
      usage: '.benefitowner',
      isOwner: false,
      isGroup: false,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const plugins = getAllPlugins()
      const ownerCommands = plugins.filter(p => p.config.isOwner && p.config.isEnabled)
      
      const seen = new Set()
      const commandList = []
      for (const p of ownerCommands) {
          const names = Array.isArray(p.config.name) ? p.config.name : [p.config.name]
          for (const name of names) {
              if (!name || seen.has(name)) continue
              seen.add(name)
              commandList.push(`• *${config.command?.prefix || '.'}${name}*`)
          }
      }
      commandList.sort()
      
      const totalCommands = commandList.length
      
      const message = 
          `👑 *ᴀᴘᴀ ɪᴛᴜ ᴏᴡɴᴇʀ?*\n\n` +
          `Owner hai *Bot Owner* jo rakhta hai Access bhara hua ke sab feature aur kontrol System.\n\n` +
          `╭┈┈⬡「 🔐 *ᴋᴇɪꜱᴛɪᴍᴇᴡᴀᴀɴ ᴏᴡɴᴇʀ* 」\n` +
          `┃ ✦ \`\`\`Access sab command baghair batasan\`\`\`\n` +
          `┃ ✦ \`\`\`Limit nahi Limited (-1)\`\`\`\n` +
          `┃ ✦ \`\`\`Bypass sab cooldown\`\`\`\n` +
          `┃ ✦ \`\`\`Kontrol bhara hua System bot\`\`\`\n` +
          `┃ ✦ \`\`\`Manajemen user & group\`\`\`\n` +
          `┃ ✦ \`\`\`Manajemen VPS & server\`\`\`\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `╭┈┈⬡「 ⚙️ *ᴄᴀʀᴀ ᴋᴇʀᴊᴀ* 」\n` +
          `┃ \`Owner shamil kiya gaya ke zariye:\`\n` +
          `┃ • \`\`\`${config.command?.prefix || '.'}addowner <number>\`\`\`\n` +
          `┃ • Ya seedha mein config.js\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴀꜰᴛᴀʀ ᴄᴏᴍᴍᴀɴᴅ ᴏᴡɴᴇʀ* 」\n` +
          `┃ \`Total: ${totalCommands} command\`\n` +
          `┃\n` +
          commandList.map(cmd => `┃ ${cmd}`).join('\n') +
          `\n╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `> Owner se rabta karein ke liye hasil kar raha hai Access!`
      
      await m.reply(message)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
