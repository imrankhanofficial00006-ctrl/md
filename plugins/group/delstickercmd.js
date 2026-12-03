// cr: Abdul MD
// group/delstickercmd — ek file: metadata + code feature (gabungan se engine3/plugins/group/delstickercmd.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "delstickercmd",
  "command": [
    "delstickercmd",
    "delcmdsticker",
    "removesticker",
    "unsticker"
  ],
  "category": "group",
  "desc": "delete karein sticker command",
  "usage": ".delstickercmd <command> ya reply sticker",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/delstickercmd", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delstickercmd.js'
  const __hmExports = {};
  const { getQuotedStickerHash, deleteStickerCommand, listStickerCommands, findByCommand } = require("../../lib/ext/src/lib/haimiya-sticker-command.js");
  const pluginConfig = {
      name: 'delstickercmd',
      alias: ['delcmdsticker', 'removesticker', 'unsticker'],
      category: 'group',
      description: 'Delete karein sticker command',
      usage: '.delstickercmd <command> ya reply sticker',
      example: '.delstickercmd menu',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      isAdmin: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const commandName = args[0]
      if (!commandName && !m.quoted) {
          const existingCmds = listStickerCommands()
          if (existingCmds.length === 0) {
              return m.reply(
                  `🖼️ *sᴛɪᴄᴋᴇʀ ᴄᴏᴍᴍᴀɴᴅs*\n\n` +
                  `> Nahi maujood hai sticker command jo Registered.\n` +
                  `> Add karein ke sath \`.addcmdsticker\``
              )
          }
          
          let txt = `🖼️ *sᴛɪᴄᴋᴇʀ ᴄᴏᴍᴍᴀɴᴅs*\n\n`
          txt += `╭┈┈⬡「 📋 *ᴅᴀꜰᴛᴀʀ* 」\n`
          
          for (const cmd of existingCmds) {
              txt += `┃ 🖼️ → \`.${cmd.command}\`\n`
          }
          txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
          
          txt += `*Delete karein ke sath:*\n`
          txt += `> \`.delstickercmd <command>\`\n`
          txt += `> ya reply sticker + \`.delstickercmd\``
          
          return m.reply(txt)
      }
      
      let deleted = false
      let deletedCmd = ''
      if (m.quoted) {
          const stickerHash = getQuotedStickerHash(m)
          if (stickerHash) {
              const success = deleteStickerCommand(stickerHash)
              if (success) {
                  deleted = true
                  deletedCmd = 'sticker jo mein-reply'
              }
          }
      }
      if (!deleted && commandName) {
          const cleanCmd = commandName.toLowerCase().replace(/^\./, '')
          const found = findByCommand(cleanCmd)
          
          if (found) {
              const success = deleteStickerCommand(found.hash)
              if (success) {
                  deleted = true
                  deletedCmd = cleanCmd
              }
          } else {
              return m.reply(
                  `❌ Sticker command \`${cleanCmd}\` nahi mila!\n\n` +
                  `> Dekhein list ke sath \`.delstickercmd\``
              )
          }
      }
      
      if (deleted) {
          await m.react('✅')
          await m.reply(
              `✅ *sᴛɪᴄᴋᴇʀ ᴄᴏᴍᴍᴀɴᴅ ᴅɪʜᴀᴘᴜs*\n\n` +
              `> 🗑️ \`${deletedCmd}\` ho chuka delete kiya gaya.`
          )
      } else {
          await m.reply(
              `❌ Nakaam delete kar raha!\n\n` +
              `> Reply sticker jo chahte hain delete kiya gaya, ya\n` +
              `> Type karein naam command: \`.delstickercmd menu\``
          )
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
