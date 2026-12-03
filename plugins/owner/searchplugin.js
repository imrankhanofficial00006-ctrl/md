// cr: Abdul MD
// owner/searchplugin — ek file: metadata + code feature (gabungan se engine1/plugins/owner/searchplugin.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "searchplugin",
  "command": [
    "searchplugin",
    "splugin",
    "findplugin",
    "infoplugin"
  ],
  "category": "owner",
  "desc": "search karein aur show karein info plugin",
  "usage": ".splugin <nama>",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/searchplugin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/searchplugin.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const { getAllPlugins } = require("../../lib/ext/src/lib/plugins.js")
  
  const pluginConfig = {
      name: 'searchplugin',
      alias: ['splugin', 'findplugin', 'infoplugin'],
      category: 'owner',
      description: 'Talash karein aur dikhayein info plugin',
      usage: '.splugin <naam>',
      example: '.splugin sticker',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function findPluginInfo(name) {
      const allPlugins = getAllPlugins()
      
      for (const plugin of allPlugins) {
          if (!plugin.config) continue
          
          const rawName = plugin.config.name
          const pName = (Array.isArray(rawName) ? rawName[0] : rawName)?.toLowerCase()
          const aliases = plugin.config.alias || []
          
          if (pName === name.toLowerCase() || aliases.map(a => a?.toLowerCase()).includes(name.toLowerCase())) {
              return {
                  ...plugin.config,
                  filePath: plugin.filePath
              }
          }
      }
      
      return null
  }
  
  function findPluginFromFile(pluginsDir, name) {
      const folders = fs.readdirSync(pluginsDir, { withFileTypes: true })
          .filter(d => d.isDirectory())
          .map(d => d.name)
      
      for (const folder of folders) {
          const folderPath = path.join(pluginsDir, folder)
          const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))
          
          for (const file of files) {
              const baseName = file.replace('.js', '')
              if (baseName.toLowerCase() === name.toLowerCase()) {
                  const filePath = path.join(folderPath, file)
                  try {
                      delete require.cache[require.resolve(filePath)]
                      const mod = require(filePath)
                      return {
                          ...mod.config,
                          folder,
                          file,
                          filePath
                      }
                  } catch (e) {
                      return { folder, file, filePath, error: e.message }
                  }
              }
          }
      }
      
      return null
  }
  
  async function handler(m, { sock }) {
      const name = m.text?.trim()
      
      if (!name) {
          return m.reply(
              `🔍 *sᴇᴀʀᴄʜ ᴘʟᴜɢɪɴ*\n\n` +
              `> Talash karein aur dikhayein info plugin\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> \`${m.prefix}splugin sticker\`\n` +
              `> \`${m.prefix}splugin menu\``
          )
      }
      
      m.react('🔍')
      
      try {
          let info = findPluginInfo(name)
          
          if (!info) {
              const pluginsDir = path.join(process.cwd(), 'plugins')
              info = findPluginFromFile(pluginsDir, name)
          }
          
          if (!info) {
              m.react('❌')
              return m.reply(`❌ *ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n> Plugin \`${name}\` nahi mila`)
          }
          
          if (info.error) {
              m.react('⚠️')
              return m.reply(
                  `⚠️ *ᴘʟᴜɢɪɴ ᴇʀʀᴏʀ*\n\n` +
                  `> File: \`${info.file}\`\n` +
                  `> Folder: \`${info.folder}\`\n` +
                  `> Error: \`${info.error}\``
              )
          }
          
          const aliases = info.alias?.join(', ') || '-'
          const isEnabled = info.isEnabled !== false ? '✅ Ya' : '❌ Nahi'
          const isOwner = info.isOwner ? '✅ Ya' : '❌ Nahi'
          const isPremium = info.isPremium ? '✅ Ya' : '❌ Nahi'
          const isGroup = info.isGroup ? '✅ Ya' : '❌ Nahi'
          const isAdmin = info.isAdmin ? '✅ Ya' : '❌ Nahi'
          
          m.react('✅')
          return m.reply(
              `📋 *ɪɴꜰᴏ ᴘʟᴜɢɪɴ*\n\n` +
              `╭┈┈⬡「 📝 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📛 ɴᴀᴍᴀ: \`${info.name || '-'}\`\n` +
              `┃ 🏷️ ᴀʟɪᴀs: \`${aliases}\`\n` +
              `┃ 📁 ᴄᴀᴛᴇɢᴏʀʏ: \`${info.category || '-'}\`\n` +
              `┃ 📄 ᴅᴇsᴄ: ${info.description || '-'}\n` +
              `┃ 📝 ᴜsᴀɢᴇ: \`${info.usage || '-'}\`\n` +
              `┃ 📌 ᴇxᴀᴍᴘʟᴇ: \`${info.example || '-'}\`\n` +
              `╰┈┈⬡\n\n` +
              `╭┈┈⬡「 ⚙️ *sᴇᴛᴛɪɴɢs* 」\n` +
              `┃ 🔓 ᴇɴᴀʙʟᴇᴅ: ${isEnabled}\n` +
              `┃ 👑 ᴏᴡɴᴇʀ ᴏɴʟʏ: ${isOwner}\n` +
              `┃ 💎 ᴘʀᴇᴍɪᴜᴍ: ${isPremium}\n` +
              `┃ 👥 ɢʀᴏᴜᴘ ᴏɴʟʏ: ${isGroup}\n` +
              `┃ 🛡️ ᴀᴅᴍɪɴ ᴏɴʟʏ: ${isAdmin}\n` +
              `┃ ⏱️ ᴄᴏᴏʟᴅᴏᴡɴ: \`${info.cooldown || 0}s\`\n` +
              `┃ 🎫 ʟɪᴍɪᴛ: \`${info.limit || 0}\`\n` +
              `╰┈┈⬡`
          )
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
