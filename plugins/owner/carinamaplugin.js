// cr: Abdul MD
// owner/carinamaplugin — ek file: metadata + code feature (gabungan se engine1/plugins/owner/carinamaplugin.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "carinamaplugin",
  "command": [
    "carinamaplugin",
    "cnp",
    "namafile"
  ],
  "category": "owner",
  "desc": "search karein Name file .js plugin ki bunyad par Name command ya alias",
  "usage": ".cnp <command/alias>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/carinamaplugin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/carinamaplugin.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  
  const pluginConfig = {
      name: 'carinamaplugin',
      alias: ['cnp', 'namafile'],
      category: 'owner',
      description: 'Talash karein naam file .js plugin ki bunyad par naam command ya alias',
      usage: '.cnp <command/alias>',
      example: '.cnp rvoown',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  function loadAllPluginsWithPath() {
      const results = []
      const pluginsDir = path.join(__dirname, '..')
  
      try {
          const categories = fs.readdirSync(pluginsDir).filter(f => {
              try {
                  return fs.statSync(path.join(pluginsDir, f)).isDirectory()
              } catch {
                  return false
              }
          })
  
          for (const category of categories) {
              const categoryPath = path.join(pluginsDir, category)
              const files = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'))
  
              for (const file of files) {
                  const filePath = path.join(categoryPath, file)
                  try {
                      const plugin = require(filePath)
                      if (plugin.config && plugin.config.name) {
                          results.push({
                              fileName: file,
                              filePath: `plugins/${category}/${file}`,
                              name: Array.isArray(plugin.config.name) ? plugin.config.name[0] : plugin.config.name,
                              alias: plugin.config.alias || [],
                              category: plugin.config.category || category,
                              description: plugin.config.description || 'Maujood nahi hai Description',
                              usage: plugin.config.usage || 'Maujood nahi hai',
                              example: plugin.config.example || 'Maujood nahi hai',
                              isEnabled: plugin.config.isEnabled !== false,
                              isPremium: plugin.config.isPremium || false,
                              isOwner: plugin.config.isOwner || false,
                              isGroup: plugin.config.isGroup || false,
                              isPrivate: plugin.config.isPrivate || false,
                              cooldown: plugin.config.cooldown || 0,
                              energi: plugin.config.energi || 0
                          })
                      }
                  } catch {}
              }
          }
      } catch {}
  
      return results
  }
  
  async function handler(m, { sock }) {
      const keyword = m.body.split(' ').slice(1).join(' ').trim().toLowerCase()
  
      if (!keyword) {
          return m.reply(
              `⭐ *Abdul MD - Talash karein Naam Plugin*\n\n` +
              `Fufu~ Dein keyword- pehle ya senpai~\n` +
              `Taake Ai sakta hai help karein cariin naam file plugin- ♡\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `*.cnp <naam command ya alias>*\n\n` +
              `_Misaal: .cnp rvoown_\n` +
              `_Misaal: .cnp sticker_\n\n` +
              `> _"Ai loves you~!"_ ⭐`
          )
      }
  
      m.react('⭐')
  
      try {
          const allPlugins = loadAllPluginsWithPath()
          const matches = []
  
          for (const plugin of allPlugins) {
              const nameMatch = plugin.name.toLowerCase() === keyword ||
                  plugin.name.toLowerCase().includes(keyword)
  
              const aliasMatch = plugin.alias.some(a =>
                  a.toLowerCase() === keyword ||
                  a.toLowerCase().includes(keyword)
              )
  
              const fileMatch = plugin.fileName.toLowerCase().replace('.js', '') === keyword ||
                  plugin.fileName.toLowerCase().includes(keyword)
  
              if (nameMatch || aliasMatch || fileMatch) {
                  matches.push({
                      ...plugin,
                      exactMatch: plugin.name.toLowerCase() === keyword || plugin.alias.some(a => a.toLowerCase() === keyword)
                  })
              }
          }
  
          matches.sort((a, b) => b.exactMatch - a.exactMatch)
  
          if (matches.length === 0) {
              m.react('❌')
              return m.reply(
                  `⭐ *Abdul MD - Talash karein Naam Plugin*\n\n` +
                  `Muu~ Nahi mila plugin ke sath keyword *"${keyword}"* senpai~\n` +
                  `Shayad naam ya alias- farq~ Koshish karein keyword doosra ya ♡\n\n` +
                  `> _"Ai loves you~!"_ ⭐`
              )
          }
  
          let text = `⭐ *Abdul MD - Nateeja Talash karein Plugin*\n\n`
          text += `Fufu~ Ai mila *${matches.length}* plugin ke liye keyword *"${keyword}"*~\n`
          text += `Ye dia info lengkapnya senpai ♡\n\n`
  
          for (let i = 0; i < matches.length; i++) {
              const p = matches[i]
  
              const badges = []
              if (p.isPremium) badges.push('💎 Premium')
              if (p.isOwner) badges.push('👑 Owner Only')
              if (!p.isEnabled) badges.push('🔴 Disabled')
  
              const restrictions = []
              if (p.isGroup) restrictions.push('Group Only')
              if (p.isPrivate) restrictions.push('Private Only')
              if (!p.isGroup && !p.isPrivate) restrictions.push('Tamam Chat')
  
              text += `*${i + 1}. Info Plugin*\n`
              text += `┌─────────────────\n`
              text += `│ 📄 *Naam File:* \`${p.fileName}\`\n`
              text += `│ 📂 *Path File:* \`${p.filePath}\`\n`
              text += `│ 🏷️ *Naam Command:* \`${p.name}\`\n`
              text += `│ 🔗 *Alias:* ${p.alias.length > 0 ? p.alias.map(a => `\`${a}\``).join(', ') : '_Tidak ada_'}\n`
              text += `│ 📁 *Category:* \`${p.category}\`\n`
              text += `│ 📝 *Tafseel:* ${p.description}\n`
              text += `│ 💡 *Istemal:* \`${p.usage}\`\n`
              text += `│ 📌 *Misaal:* \`${p.example}\`\n`
              text += `│ ⏱️ *Cooldown:* ${p.cooldown}s\n`
              text += `│ ⚡ *Taqat:* ${p.energi}\n`
              text += `│ 🔒 *Access:* ${badges.length > 0 ? badges.join(', ') : 'Tamam User'}\n`
              text += `│ 📍 *Restriksi:* ${restrictions.join(', ')}\n`
              text += `│ 🟢 *Status:* ${p.isEnabled ? 'Active' : 'Inactive'}\n`
              text += `└─────────────────\n\n`
          }
  
          text += `_Ditemukan ${matches.length} plugin ~ Umeed hai helping senpai!_\n\n`
          text += `> _"Nahi maujood hai jo tersembunyi se Ai~"_ ⭐`
  
          m.react('💛')
          await sock.sendMessage(m.chat, { text }, { quoted: m })
  
      } catch (error) {
          console.log('[cnp] error:', error.message)
          m.react('❌')
          m.reply(
              `❌ *Abdul MD Udas...*\n\n` +
              `Muu~ Ai nakaam cariin plugin-nya senpai~\n` +
              `Maujood hai jo ghalat ye ♡\n\n` +
              `*Error:* _${error.message}_\n\n` +
              `> _"Ai loves you~!"_ ⭐`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
