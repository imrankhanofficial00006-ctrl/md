// cr: Abdul MD
// owner/addlevel — ek file: metadata + code feature (gabungan se engine3/plugins/owner/addlevel.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addlevel",
  "command": [
    "addlevel",
    "tambahlevel",
    "givelevel",
    "addlvl"
  ],
  "category": "owner",
  "desc": "add karein level user (via exp)",
  "usage": ".addlevel <jumlah> @user",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addlevel", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addlevel.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { calculateLevel, getRole, checkAndNotifyLevelUp } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
      name: 'addlevel',
      alias: ['tambahlevel', 'givelevel', 'addlvl'],
      category: 'owner',
      description: 'Add karein level user (via exp)',
      usage: '.addlevel <jumlah> @user',
      example: '.addlevel 5 @user',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  function extractTarget(m) {
      if (m.quoted) return m.quoted.sender
      if (m.mentionedJid?.length) return m.mentionedJid[0]
      return null
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args
      
      const numArg = args.find(a => !isNaN(a) && !a.startsWith('@'))
      let levels = parseInt(numArg) || 0
      
      let targetJid = extractTarget(m)
      
      if (!targetJid && levels > 0) {
          targetJid = m.sender
      }
      
      if (!targetJid || levels <= 0) {
          return m.reply(
              `📊 *ADD LEVEL*\n\n` +
              `System ke liye add kar raha hai level ko member taur par instan.\n\n` +
              `*PENGGUNAAN:*\n` +
              `- *${m.prefix}addlevel <jumlah>* — (ke diri khud)\n` +
              `- *${m.prefix}addlevel <jumlah> @user* — (ke shakhs doosra)\n\n` +
              `*USAGE EXAMPLE:*\n` +
              `- *${m.prefix}addlevel 5*\n` +
              `- *${m.prefix}addlevel 10 @user*`
          )
      }
      
      await m.react('🕕')
      
      const user = db.getUser(targetJid) || db.setUser(targetJid, {})
      if (!user.rpg) user.rpg = {}
      
      const expToAdd = levels * 10000
      
      const oldExp = user.exp || 0
      const newExp = db.updateExp(targetJid, expToAdd)
      user.exp = newExp
      
      const mockM = { ...m, sender: targetJid, pushName: m.pushName }
      const addResult = await checkAndNotifyLevelUp(sock, mockM, db, user, oldExp, newExp)
      
      db.setUser(targetJid, user)
      
      await m.react('✅')
      
      const finalLevel = addResult.newLevel || calculateLevel(user.exp)
      
      await m.reply(
          `✅ *Kamyab Add kar raha LEVEL*\n\n` +
          `Level ka *@${targetJid.split('@')[0]}* ho chuka kamyab shamil kiya gaya sebanyak *${levels} Level*.\n\n` +
          `*Aadad-o-shumar Terkini:*\n` +
          `- Level Abhi: *${finalLevel}*\n` +
          `- Role Waqt Ye: *${getRole(finalLevel)}*\n` +
          `- Total XP: *${user.exp.toLocaleString()}* XP`,
          { mentions: [targetJid] }
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
