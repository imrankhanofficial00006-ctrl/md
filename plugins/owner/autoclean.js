// cr: Abdul MD
// owner/autoclean — ek file: metadata + code feature (gabungan se engine7/plugins/owner/autoclean.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autoclean",
  "command": [
    "autoclean",
    "autoclear",
    "cleanstore",
    "hapusstore"
  ],
  "category": "owner",
  "desc": "Auto delete karein file baileys_store.json agar Size > 50MB (sakta on/off)",
  "usage": ".autoclean [on/off/status]",
  "owner": true,
  "group": false,
  "private": true,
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
module.exports = __hm.plugin("owner/autoclean", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autoclean.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  // plugins/autoclean.js
  const pluginConfig = {
      name: 'autoclean',
      alias: ['autoclear', 'cleanstore', 'hapusstore'],
      category: 'owner',
      description: 'Auto delete karein file baileys_store.json agar Size > 50MB (sakta hai on/off)',
      usage: '.autoclean [on/off/status]',
      example: '.autoclean on\n.autoclean off\n.autoclean status',
      isOwner: true,      // Sirf owner
      isPremium: false,
      isGroup: false,
      isPrivate: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Path file baileys_store.json
  const storePath = path.join(process.cwd(), 'store', 'baileys_store.json')
  const storeDir = path.join(process.cwd(), 'store')
  
  // Setting auto clean (save hota hai mein memory, sakta hai move database mein agar chahte hain)
  let autoCleanEnabled = true  // Default ON
  const MAX_SIZE_MB = 50
  const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024
  
  // Function check karein Size file
  function getFileSizeMB(filePath) {
      try {
          if (!fs.existsSync(filePath)) return 0
          const stats = fs.statSync(filePath)
          return stats.size / (1024 * 1024)
      } catch (e) {
          console.error('[AutoClean] Nakaam read karein Size file:', e)
          return 0
      }
  }
  
  // Function delete karein file
  function deleteStoreFile() {
      try {
          if (!fs.existsSync(storePath)) {
              return { success: false, message: 'File nahi mila' }
          }
          
          const oldSize = getFileSizeMB(storePath)
          fs.unlinkSync(storePath)
          
          // Banayein file naya khali
          fs.writeFileSync(storePath, JSON.stringify({ credentials: {}, state: {} }, null, 2))
          
          return { 
              success: true, 
              message: `✅ File kamyab delete kiya gaya!\n📦 Size purana: ${oldSize.toFixed(2)} MB\n📄 File naya ho chuka banaya gaya.`,
              oldSize: oldSize
          }
      } catch (e) {
          return { success: false, message: `❌ Nakaam delete karein file: ${e.message}` }
      }
  }
  
  // Function auto clean (sakta hai dipanggil berkala)
  function autoClean() {
      if (!autoCleanEnabled) return false
      
      const sizeMB = getFileSizeMB(storePath)
      
      if (sizeMB > MAX_SIZE_MB) {
          console.log(`[AutoClean] Size file ${sizeMB.toFixed(2)}MB melebihi limit ${MAX_SIZE_MB}MB, delete kar raha...`)
          const result = deleteStoreFile()
          if (result.success) {
              console.log(`[AutoClean] ${result.message}`)
          }
          return result.success
      }
      
      return false
  }
  
  // Function check karein status
  function getStatus() {
      const sizeMB = getFileSizeMB(storePath)
      const exists = fs.existsSync(storePath)
      const isOverlimit = sizeMB > MAX_SIZE_MB
      
      return {
          enabled: autoCleanEnabled,
          fileExists: exists,
          sizeMB: sizeMB.toFixed(2),
          maxSizeMB: MAX_SIZE_MB,
          isOverlimit: isOverlimit,
          filePath: storePath
      }
  }
  
  // Handler bunyadi
  async function handler(m, { sock }) {
      const args = m.text?.trim().toLowerCase() || ''
      
      // Banayein folder store agar abhi nahi maujood hai
      if (!fs.existsSync(storeDir)) {
          fs.mkdirSync(storeDir, { recursive: true })
      }
      
      // Auto clean manual via command
      if (args === 'clean' || args === 'hapus' || args === 'delete') {
          await m.react('⏳')
          
          const sizeBefore = getFileSizeMB(storePath)
          
          if (sizeBefore === 0) {
              return m.reply(`📂 *File nahi mila ya khali*\n\nPath: ${storePath}\n\nNahi maujood hai jo zaroorat hai delete kiya gaya darling~ 🗿`)
          }
          
          const result = deleteStoreFile()
          
          if (result.success) {
              await m.react('✅')
          } else {
              await m.react('❌')
          }
          
          return m.reply(result.message)
      }
      
      // ON / OFF
      if (args === 'on') {
          autoCleanEnabled = true
          await m.react('✅')
          return m.reply(`✅ *AUTO CLEAN On*\n\n📂 File: baileys_store.json\n📍 Location: ${storePath}\n📦 Limit Size: ${MAX_SIZE_MB} MB\n\nFile hoga automatic delete kiya gaya agar melebihi ${MAX_SIZE_MB} MB.\n\n🦋 *Abdul MD:* Ho chuka on ya darling~`)
      }
      
      if (args === 'off') {
          autoCleanEnabled = false
          await m.react('✅')
          return m.reply(`❌ *AUTO CLEAN Off*\n\nFeature auto delete karein ho chuka turned OFF.\n\nUse karein \`.autoclean on\` ke liye enabling dobara.\n\n🦋 *Abdul MD:* Ready darling~`)
      }
      
      // Dikhayein status (default)
      const status = getStatus()
      
      let statusText = `📂 *AUTO CLEAN STATUS*\n\n`
      statusText += `🔘 *Status:* ${status.enabled ? '✅ ACTIVE' : '❌ INACTIVE'}\n`
      statusText += `📦 *Size file:* ${status.sizeMB} MB / ${status.maxSizeMB} MB\n`
      statusText += `⚠️ *Melebihi limit:* ${status.isOverlimit ? 'YA 🚨' : 'Nahi ✅'}\n`
      statusText += `📁 *Location:* ${status.filePath}\n`
      statusText += `📄 *File exists:* ${status.fileExists ? '✅ Maujood hai' : '❌ Maujood nahi hai'}\n\n`
      
      if (status.isOverlimit && status.enabled) {
          statusText += `🚨 *Warning!* File melebihi limit! Bot hoga foran menghapusnya.\n\n`
      }
      
      statusText += `📌 *Command:*\n`
      statusText += `• \`.autoclean on\` - On karein auto delete karein\n`
      statusText += `• \`.autoclean off\` - Off karein\n`
      statusText += `• \`.autoclean clean\` - Delete karein manual abhi\n`
      statusText += `• \`.autoclean status\` - Dekhein status ye\n\n`
      statusText += `🦋 *Abdul MD:* Chahte hain configured kaise darling~?`
      
      await m.reply(statusText)
  }
  
  // Auto check har 30 minute
  setInterval(() => {
      if (autoCleanEnabled) {
          const result = autoClean()
          if (result) {
              console.log('[AutoClean] Auto cleanup executed')
          }
      }
  }, 30 * 60 * 1000) // 30 minute
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
