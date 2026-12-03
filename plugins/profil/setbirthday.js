// cr: Abdul MD
// user/setbirthday — ek file: metadata + code feature (gabungan se engine3/plugins/user/setbirthday.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setbirthday",
  "command": [
    "setbirthday",
    "setbday",
    "settgl"
  ],
  "category": "profil",
  "desc": "Set Date Birthday",
  "usage": ".setbirthday <DD-MM>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/user").split('\\').join('/')
module.exports = __hm.plugin("user/setbirthday", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setbirthday.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
      name: 'setbirthday',
      alias: ['setbday', 'setultah', 'settgl'],
      category: 'profil',
      description: 'Set tareekh repeat saal',
      usage: '.setbirthday <DD-MM>',
      example: '.setbirthday 25-12',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const input = m.args?.[0]?.trim()
      const userJid = m.sender
      const cleanJid = userJid.replace(/@.+/g, '')
      
      if (!input) {
          const user = db.getUser(userJid)
          const currentBday = user?.birthday
          
          let text = `🎂 *sᴇᴛ ʙɪʀᴛʜᴅᴀʏ*\n\n`
          
          if (currentBday) {
              text += `> Birthday aap: *${currentBday}*\n\n`
          }
          
          text += `╭┈┈⬡「 📋 *ғᴏʀᴍᴀᴛ* 」\n`
          text += `┃ ${m.prefix}setbirthday DD-MM\n`
          text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
          text += `*Contoh:*\n`
          text += `> ${m.prefix}setbirthday 25-12\n`
          text += `> ${m.prefix}setbirthday 01-01`
          
          return m.reply(text)
      }
      
      const dateRegex = /^(\d{1,2})[-\/](\d{1,2})$/
      const match = input.match(dateRegex)
      
      if (!match) {
          return m.reply(`❌ Format ghalat hai! Istemal karein: DD-MM\n\n> Misaal: ${m.prefix}setbirthday 25-12`)
      }
      
      const day = parseInt(match[1])
      const month = parseInt(match[2])
      
      if (month < 1 || month > 12) {
          return m.reply(`❌ Mahina ghalat hai! (1-12)`)
      }
      
      const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
      if (day < 1 || day > daysInMonth[month - 1]) {
          return m.reply(`❌ Tareekh ghalat hai ke liye mahina ${month}!`)
      }
      
      const formattedDate = `${day.toString().padStart(2, '0')}-${month.toString().padStart(2, '0')}`
      
      db.setUser(m.sender, { 
          birthday: formattedDate 
      })
      
      await db.save()
      
      const months = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']
      
      await m.reply(
          `✅ *ʙɪʀᴛʜᴅᴀʏ ᴅɪsɪᴍᴘᴀɴ!*\n\n` +
          `╭┈┈⬡「 🎂 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 📅 Tareekh: *${day} ${months[month - 1]}*\n` +
          `┃ 👤 User: @${cleanJid}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `> Bot hoga mengucapkan Mubarak\n` +
          `> repeat saal mein din spesialmu! 🎉`,
          { mentions: [userJid] }
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
