// cr: Abdul MD
// group/addcmdsticker — ek file: metadata + code feature (gabungan se engine7/plugins/group/addcmdsticker.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addcmdsticker",
  "command": [
    "addcmdsticker",
    "addstickercmd",
    "setsticker",
    "stickeradd"
  ],
  "category": "group",
  "desc": "Jadikan sticker ke taur par shortcut command",
  "usage": ".addcmdsticker <command> (reply sticker)",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/addcmdsticker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addcmdsticker.js'
  const __hmExports = {};
  const { getQuotedStickerHash, addStickerCommand, listStickerCommands } = require("../../lib/ext/src/lib/haimiya-sticker-command.js");
  const { getPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.e7.js");
  const pluginConfig = {
      name: 'addcmdsticker',
      alias: ['addstickercmd', 'setsticker', 'stickeradd'],
      category: 'group',
      description: 'Jadikan sticker ke taur par shortcut command',
      usage: '.addcmdsticker <command> (reply sticker)',
      example: '.addcmdsticker menu',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      isAdmin: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const commandName = args[0]
      
      // Validasi command name
      if (!commandName) {
          const existingCmds = listStickerCommands()
          
          let txt = `🖼️ *sᴛɪᴄᴋᴇʀ ᴛᴏ ᴄᴏᴍᴍᴀɴᴅ*\n\n`
          txt += `> Reply sticker + type karein command jo chahte hain banaya gaya shortcut.\n\n`
          txt += `*Contoh:*\n`
          txt += `> Reply sticker, phir type karein:\n`
          txt += `> \`.addcmdsticker menu\`\n\n`
          
          if (existingCmds.length > 0) {
              txt += `╭┈┈⬡「 📋 *ᴀᴋᴛɪꜰ* 」\n`
              for (const cmd of existingCmds.slice(0, 10)) {
                  txt += `┃ 🖼️ → \`${cmd.command}\`\n`
              }
              if (existingCmds.length > 10) {
                  txt += `┃ ... aur ${existingCmds.length - 10} lainnya\n`
              }
              txt += `╰┈┈┈┈┈┈┈┈⬡`
          }
          
          return m.reply(txt)
      }
      
      // Validasi reply sticker
      if (!m.quoted) {
          return m.reply('⚠️ *Reply sticker* jo chahte hain banaya gaya command!')
      }
      
      const stickerHash = getQuotedStickerHash(m)
      if (!stickerHash) {
          return m.reply('⚠️ Paigham jo di-reply nahi hai *sticker*!')
      }
      
      // Validasi command exists
      const cleanCmd = commandName.toLowerCase().replace(/^\./, '')
      const plugin = getPlugin(cleanCmd)
      
      if (!plugin) {
          return m.reply(
              `❌ Command \`${cleanCmd}\` nahi mila!\n\n` +
              `> Make sure karein command jo chahte hain banaya gaya shortcut valid.`
          )
      }
      
      // Add sticker command
      const success = addStickerCommand(stickerHash, cleanCmd, m.sender)
      
      if (success) {
          await m.react('✅')
          await m.reply(
              `✅ *sᴛɪᴄᴋᴇʀ ᴄᴏᴍᴍᴀɴᴅ ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ*\n\n` +
              `> 🖼️ Sticker → \`.${cleanCmd}\`\n\n` +
              `_Kirim sticker wo ke liye running command!_`
          )
      } else {
          await m.reply('❌ Nakaam save kar raha hai sticker command!')
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
