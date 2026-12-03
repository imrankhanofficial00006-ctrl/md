// cr: Abdul MD
// owner/listpluginv2 — ek file: metadata + code feature (gabungan se engine1/plugins/owner/listpluginv2.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "listplugin",
  "command": [
    "listplugin",
    "listpl",
    "pluginlist2",
    "daftarplugin"
  ],
  "category": "owner",
  "desc": "show karein tamam plugin mein folder khaas taur par detail",
  "usage": ".listplugin <folder>",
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
module.exports = __hm.plugin("owner/listpluginv2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/listpluginv2.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  
  const pluginConfig = {
      name: 'listplugin',
      alias: ['listpl', 'pluginlist2', 'daftarplugin'],
      category: 'owner',
      description: 'Dikhayein sab plugin mein folder khaas taur par detail',
      usage: '.listplugin <folder>',
      example: '.listplugin owner\n.listplugin downloader',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function getPluginMeta(filePath) {
      try {
          delete require.cache[require.resolve(filePath)]
          const mod = require(filePath)
          const raw = mod.config || mod.pluginConfig || null
          if (!raw || typeof raw !== 'object') return null
          // Normalize sab field ke Type jo sahi
          return {
              name: typeof raw.name === 'string' ? raw.name : null,
              description: typeof raw.description === 'string' ? raw.description : null,
              alias: Array.isArray(raw.alias) ? raw.alias.filter(a => typeof a === 'string') : [],
              usage: typeof raw.usage === 'string' ? raw.usage : null,
              cooldown: typeof raw.cooldown === 'number' ? raw.cooldown : null,
              isEnabled: raw.isEnabled !== false,
              isOwner: !!raw.isOwner,
              isPremium: !!raw.isPremium,
              isGroup: !!raw.isGroup,
              isPrivate: !!raw.isPrivate,
          }
      } catch {
          return null
      }
  }
  
  function formatSize(bytes) {
      if (bytes < 1024) return `${bytes}B`
      return `${(bytes / 1024).toFixed(1)}KB`
  }
  
  function formatDate(mtime) {
      const d = new Date(mtime)
      const dd = String(d.getDate()).padStart(2, '0')
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const yy = String(d.getFullYear()).slice(2)
      return `${dd}/${mm}/${yy}`
  }
  
  async function handler(m, { sock }) {
      const args = m.args
  
      if (!args[0]) return m.reply(
  `🌟 *ʟɪsᴛ ᴘʟᴜɢɪɴ*
 
 Haii~! Batayein naam foldernya pehle ~ ✨
 
 > *Format:* \`${m.prefix}listplugin <folder>\`
  > *Misaal:* \`${m.prefix}listplugin owner\`
 
 💡 Folder jo Available sakta hai checked ke zariye \`.listfolder\` ya~`
      )
  
      const folderName = args[0].toLowerCase()
      const pluginsDir = path.join(process.cwd(), 'plugins')
      const folderPath = path.join(pluginsDir, folderName)
  
      if (!fs.existsSync(pluginsDir))
          return m.reply(`❌ Aduh~ folder plugins- nahi maujood hai ye...`)
  
      if (!fs.existsSync(folderPath)) {
          // Dein suggestion folder jo milta julta
          const allFolders = fs.readdirSync(pluginsDir).filter(f =>
              fs.statSync(path.join(pluginsDir, f)).isDirectory()
          )
          const similar = allFolders.filter(f => f.includes(folderName) || folderName.includes(f))
          const saranText = similar.length > 0
              ? `\n\n💡 Meaning aap shayad: *${similar.join(', ')}*~?`
              : `\n\n📁 Folder Available: ${allFolders.map(f => `*${f}*`).join(', ')}`
  
          return m.reply(`❌ Folder *${folderName}* nahi maujood hai ye~${saranText}`)
      }
  
      const files = fs.readdirSync(folderPath)
          .filter(f => f.endsWith('.js'))
          .sort()
  
      if (files.length === 0)
          return m.reply(`📭 Folder *${folderName}* abhi bhi khali ye~\nAbhi nahi maujood hai plugin bilkul!`)
  
      // Kumpulin sab data plugin
      const pluginList = []
      let totalEnabled = 0
      let totalDisabled = 0
      let totalSize = 0
  
      for (const file of files) {
          const filePath = path.join(folderPath, file)
          const stat = fs.statSync(filePath)
          const meta = getPluginMeta(filePath)
  
          totalSize += stat.size
  
          const isEnabled = meta ? (meta.isEnabled !== false) : true
          if (isEnabled) totalEnabled++
          else totalDisabled++
  
          pluginList.push({
              file,
              meta,
              size: stat.size,
              mtime: stat.mtime,
              isEnabled
          })
      }
  
      // Build output style Abdul MD
      let out = ''
      out += `╔══「 ✦ *PLUGIN LIST* ✦ 」\n`
      out += `║ 📁 Folder : *${folderName.toUpperCase()}*\n`
      out += `║  🗂️ Total  : *${files.length} plugin*\n`
      out += `║  ✅ On  : *${totalEnabled}*  ❌ Off: *${totalDisabled}*\n`
      out += `║  💾 Size   : *${formatSize(totalSize)}*\n`
      out += `╚══════════════════════\n\n`
  
      pluginList.forEach((p, i) => {
          const num = String(i + 1).padStart(2, '0')
          const statusIcon = p.isEnabled ? '🟢' : '🔴'
          const name = String(p.meta?.name || p.file.replace('.js', ''))
          const desc = String(p.meta?.description || 'Maujood nahi hai Description')
          const alias = p.meta?.alias?.length ? p.meta.alias.join(', ') : '-'
          const usage = String(p.meta?.usage || '-')
          const cooldown = p.meta?.cooldown ?? '-'
          const isOwner = p.meta?.isOwner ? '👑 Owner' : ''
          const isPremium = p.meta?.isPremium ? '💎 Premium' : ''
          const isGroup = p.meta?.isGroup ? '👥 Group' : ''
          const tags = [isOwner, isPremium, isGroup].filter(Boolean).join(' · ') || '🌐 Public'
  
          out += `┌─「 ${statusIcon} *${num}. ${name.toUpperCase()}* 」\n`
          out += `│ 📄 File    : ${p.file}\n`
          out += `│ 📝 Desc    : ${desc}\n`
          out += `│ 🔖 Alias   : ${alias}\n`
          out += `│ 📌 Usage   : ${usage}\n`
          out += `│ ⏱️ Cooldown : ${cooldown}s\n`
          out += `│ 🏷️ Access : ${tags}\n`
          out += `│ 💾 Size    : ${formatSize(p.size)}  📅 ${formatDate(p.mtime)}\n`
          out += `└──────────────────\n`
  
          // Pause har 5 plugin taake nahi kepanjangan mein 1 blok
          if ((i + 1) % 5 === 0 && i + 1 < pluginList.length) {
              out += `\n`
          }
      })
  
      out += `\n★ _Semua jo bersinar zaroor ke paas hai Reason ke liye bersinar~_ ✨`
  
      return m.reply(out)
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
