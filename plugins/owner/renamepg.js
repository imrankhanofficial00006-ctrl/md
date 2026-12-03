// cr: Abdul MD
// owner/renamepg — ek file: metadata + code feature (gabungan se engine1/plugins/owner/renamepg.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "renamepg",
  "command": [
    "renamepg",
    "renamepl",
    "renameplugin",
    "renamapl"
  ],
  "category": "owner",
  "desc": "change karein Name file plugin",
  "usage": ".renamepg <namalama.js> <namabaru.js>",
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
module.exports = __hm.plugin("owner/renamepg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/renamepg.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const { hotReloadPlugin } = require("../../lib/ext/src/lib/plugins.js")
  
  const pluginConfig = {
      name: 'renamepg',
      alias: ['renamepl', 'renameplugin', 'renamapl'],
      category: 'owner',
      description: 'Badlein naam file plugin',
      usage: '.renamepg <namalama.js> <namabaru.js>',
      example: '.renamepg bliblidl.js shopeedl.js',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function findPluginFile(pluginsDir, targetName) {
      // Normalisasi + lowercase, biar konsisten sama addplugin.js/ganticode.js
      // aur case-insensitive kayak findPluginFile di ganticode.js
      const normalizedInput = (targetName.endsWith('.js') ? targetName : `${targetName}.js`).toLowerCase()
  
      const folders = fs.readdirSync(pluginsDir).filter(f =>
          fs.statSync(path.join(pluginsDir, f)).isDirectory()
      )
  
      for (const folder of folders) {
          const folderPath = path.join(pluginsDir, folder)
          const files = fs.readdirSync(folderPath)
          const match = files.find(f => f.toLowerCase() === normalizedInput)
          if (match) {
              return {
                  folder,
                  folderPath,
                  filePath: path.join(folderPath, match),
                  fileName: match
              }
          }
      }
      return null
  }
  
  async function handler(m, { sock }) {
      const args = m.args
  
      if (args.length < 2) return m.reply(
  `📝 *ʀᴇɴᴀᴍᴇ ᴘʟᴜɢɪɴ*
  
  > Istemal karein format:
  > \`${m.prefix}renamepg <namalama.js> <namabaru.js>\`
  
  *Misaal:*
  > \`${m.prefix}renamepg bliblidl.js shopeedl.js\`
  > \`${m.prefix}renamepg bliblidl shopeedl\`
  > \`${m.prefix}renamepg wa-me wa-me-v2\`
  
  > ℹ️ Ekstensi .js ijazat disertakan ya nahi`
      )
  
      const oldNameRaw = args[0]
      const newNameRaw = args[1]
  
      // Validasi + normalisasi naam naya: lowercase, ijazat Letter/number/hyphen
      // (disamain sama convention addplugin.js & ganticode.js, nahi maujood hai underscore)
      const newNameClean = newNameRaw.replace(/\.js$/i, '').toLowerCase().replace(/[^a-z0-9-]/g, '')
  
      if (!newNameClean || newNameClean.startsWith('-') || newNameClean.endsWith('-'))
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Naam naya ghalat hai\n> Sirf ijazat Letter chota, number, aur strip (nahi mein start/end)`)
  
      const pluginsDir = path.join(process.cwd(), 'plugins')
  
      if (!fs.existsSync(pluginsDir))
          return m.reply(`❌ *Gomen ne~* ✦\n\n> Folder plugins nahi mila~ 🥺`)
  
      // Talash karein file purana
      const found = findPluginFile(pluginsDir, oldNameRaw)
      if (!found)
          return m.reply(`❌ *Gomen ne~* ✦\n\n> File *${oldNameRaw}* nahi mila mein sab folder plugins~ 🥺`)
  
      const newFileName = `${newNameClean}.js`
      const newFilePath = path.join(found.folderPath, newFileName)
  
      // Check karein naam naya ho chuka maujood hai (case-insensitive bhi, biar konsisten)
      const existingFiles = fs.readdirSync(found.folderPath)
      if (existingFiles.some(f => f.toLowerCase() === newFileName.toLowerCase()))
          return m.reply(`❌ *Gomen ne~* ✦\n\n> File *${newFileName}* ho chuka maujood hai folder mein *${found.folder}*~ 🥺`)
  
      m.react('🕕')
  
      // Rename
      try {
          fs.renameSync(found.filePath, newFilePath)
      } catch (e) {
          m.react('❌')
          return m.reply(`❌ *Gomen ne~* ✦\n\n> Nakaam rename: ${e.message} 🥺`)
      }
  
      // Hot reload file naya
      let reloadInfo = '⚠️ Pending (restart manual)'
      try {
          // Delete karein cache require file purana agar abhi bhi maujood hai
          const oldCacheKey = Object.keys(require.cache).find(k => k.endsWith(found.fileName) && k.includes(found.folder))
          if (oldCacheKey) delete require.cache[oldCacheKey]
  
          const reloadResult = hotReloadPlugin(newFilePath)
          reloadInfo = reloadResult.success ? '✅ Success' : '⚠️ Pending (restart manual)'
      } catch (e) {
          reloadInfo = '⚠️ Pending (restart manual)'
      }
  
      m.react('✅')
      return m.reply(
  `✅ *Plugin kamyab mein-rename*
 ╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」
 ┃ 📁 Folder: ${found.folder}
  ┃ 🔴 Purana: ${found.fileName}
  ┃ 🟢 Naya: ${newFileName}
  ┃ 🔄 Hot reload: ${reloadInfo}
  ╰┈┈⬡
  
  > Plugin naya ho chuka on!`
      )
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
