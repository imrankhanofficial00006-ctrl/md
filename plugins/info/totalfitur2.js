// cr: Abdul MD
// info/totalfitur2 — ek file: metadata + code feature (gabungan se engine7/plugins/info/totalfitur2.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "totalfitur2",
  "command": [
    "totalfitur2",
    "totalfeature2",
    "totalcmd2",
    "countplugin2",
    "distribusi2"
  ],
  "category": "info",
  "desc": "dekhein total Feature/command bot taur par automatic",
  "usage": ".totalfitur2",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/totalfitur2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/totalfitur2.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const { getAllPlugins, getCommandsByCategory } = require("../../lib/ext/src/lib/haimiya-plugins.e7.js");
  const { getCaseCount } = require("../../lib/ext/case/haimiya.js");
  
  const pluginConfig = {
    name: "totalfitur2",
    alias: ["totalfeature2", "totalcmd2", "countplugin2", "distribusi2"],
    category: "info",
    description: "Dekhein total feature/command bot taur par automatic",
    usage: ".totalfitur2",
    example: ".totalfitur2",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  }
  
  async function handler(m) {
    try {
      const plugins = getAllPlugins().filter(p => p?.config?.isEnabled !== false)
      const commandsByCategory = getCommandsByCategory()
      const totalCommand = Object.values(commandsByCategory)
        .reduce((sum, commands) => sum + commands.length, 0)
      const totalCase = getCaseCount()
      const totalFitur = totalCommand + totalCase
      const totalKategori = Object.values(commandsByCategory)
        .filter(commands => commands.length > 0).length
  
      await m.reply(
        `📊 *TOTAL Feature BOT*\n\n` +
        `🔌 Total Plugin On : *${plugins.length}*\n` +
        `⚡ Total Command      : *${totalCommand}*\n` +
        `🧩 Total Case         : *${totalCase}*\n` +
        `✨ Total Feature        : *${totalFitur}*\n` +
        `📁 Total Category     : *${totalKategori}*`
      )
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : String(error ?? "Unknown error")
      console.error("[TotalFitur]", error)
      return m.reply(`❌ Nakaam calculating total feature.\n> ${errorMessage}`)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
