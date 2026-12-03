// cr: Abdul MD
// owner/autopost — ek file: metadata + code feature (gabungan se engine7/plugins/owner/autopost.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autopost",
  "command": [
    "autopost",
    "apost",
    "autopostchannel"
  ],
  "category": "owner",
  "desc": "Auto post Image random ke channel/Channel (NEWSLETTER)",
  "usage": ".autopost <on/off/set>",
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
module.exports = __hm.plugin("owner/autopost", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autopost.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const { getRandomCaption, addCaption, getCaptionCount, getAllCaptions } = require("../../lib/ext/src/lib/haimiyaCaption.js");
  const pluginConfig = {
      name: 'autopost',
      alias: ['apost', 'autopostchannel'],
      category: 'owner',
      description: 'Auto post tasveer random ke channel/Channel (NEWSLETTER)',
      usage: '.autopost <on/off/set>',
      example: '.autopost on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      isAdmin: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // ========== CONFIG FOLDER ==========
  // Folder tasveer lo (ke mutabiq screenshot)
  const IMAGES_FOLDER = path.join(process.cwd(), 'assets', 'foto-haimiya-random')
  
  let intervalId = null
  
  // Function banayein dapetin tasveer random se folder
  function getRandomImage() {
      try {
          console.log(`[AUTOPOST] Talash kar raha tasveer di: ${IMAGES_FOLDER}`)
          
          if (!fs.existsSync(IMAGES_FOLDER)) {
              console.error(`[AUTOPOST] Folder Nahi Maujood hai: ${IMAGES_FOLDER}`)
              console.error(`[AUTOPOST] CWD: ${process.cwd()}`)
              return null
          }
          
          const files = fs.readdirSync(IMAGES_FOLDER)
          console.log(`[AUTOPOST] Total file folder mein: ${files.length}`)
          
          const imageFiles = files.filter(file => {
              const ext = path.extname(file).toLowerCase()
              return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)
          })
          
          console.log(`[AUTOPOST] Total tasveer: ${imageFiles.length}`)
          
          if (imageFiles.length === 0) {
              console.error('[AUTOPOST] Nahi Maujood hai Tasveer!')
              return null
          }
          
          const randomIndex = Math.floor(Math.random() * imageFiles.length)
          const imagePath = path.join(IMAGES_FOLDER, imageFiles[randomIndex])
          
          console.log(`[AUTOPOST] Chunein tasveer: ${imageFiles[randomIndex]}`)
          
          return {
              path: imagePath,
              filename: imageFiles[randomIndex]
          }
      } catch (err) {
          console.error('[AUTOPOST] Error:', err.message)
          return null
      }
  }
  
  // Function bhejein tasveer ke channel
  async function sendRandomImage(sock, channelId) {
      try {
          const image = getRandomImage()
          if (!image) {
              console.log('[AUTOPOST] Nakaam dapetin tasveer')
              return false
          }
          
          const caption = getRandomCaption()
          const imageBuffer = fs.readFileSync(image.path)
          
          await sock.sendMessage(channelId, {
              image: imageBuffer,
              caption: caption,
              mimetype: 'image/jpeg'
          })
          
          console.log(`[AUTOPOST] ✅ Kamyab!`)
          console.log(`   📡 Channel: ${channelId}`)
          console.log(`   📷 Tasveer: ${image.filename}`)
          console.log(`   💬 Caption: ${caption.substring(0, 50)}...`)
          return true
      } catch (err) {
          console.error('[AUTOPOST] Nakaam bhejein:', err.message)
          return false
      }
  }
  
  // Function start auto post
  function startAutoPost(sock, db) {
      if (intervalId) {
          clearInterval(intervalId)
          intervalId = null
      }
      
      const channelId = db.data.autopost?.channelId
      const intervalHours = db.data.autopost?.interval || 2
      const intervalMs = intervalHours * 60 * 60 * 1000
      
      if (!channelId) {
          console.log('[AUTOPOST] Channel ID abhi nahi diset!')
          return
      }
      
      console.log(`[AUTOPOST] ====================`)
      console.log(`[AUTOPOST] AutoPost Started!`)
      console.log(`[AUTOPOST] 📡 Channel: ${channelId}`)
      console.log(`[AUTOPOST] ⏰ Interval: ${intervalHours} jam`)
      console.log(`[AUTOPOST] 📁 Folder: ${IMAGES_FOLDER}`)
      console.log(`[AUTOPOST] ====================`)
      
      // Seedha bhejein pehli baar (delay 3 second)
      setTimeout(() => sendRandomImage(sock, channelId), 3000)
      
      // Set interval
      intervalId = setInterval(() => {
          const isEnabled = db.data.autopost?.enabled
          if (isEnabled) {
              sendRandomImage(sock, channelId)
          }
      }, intervalMs)
  }
  
  // Stop auto post
  function stopAutoPost() {
      if (intervalId) {
          clearInterval(intervalId)
          intervalId = null
          console.log('[AUTOPOST] AutoPost Stopped!')
      }
  }
  
  // Handler command
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const sub = args[0]?.toLowerCase()
      
      // Initialize data
      if (!db.data.autopost) {
          db.data.autopost = {
              enabled: false,
              channelId: '',
              interval: 2
          }
      }
      
      // ========== ON ==========
      if (sub === 'on') {
          if (!db.data.autopost.channelId) {
              return m.reply(
                  `❌ *CHANNEL Abhi nahi DISET*\n\n` +
                  `> Type karein: ${m.prefix}autopost set 120363xxxxxx@newsletter\n\n` +
                  `📌 *Method sakta hai JID Channel:*\n` +
                  `> 1. Kholein Channel lo\n` +
                  `> 2. Type karein ${m.prefix}getjid\n` +
                  `> 3. Copy JID jo appeared (format @newsletter)\n\n` +
                  `🦋 *Abdul MD:* "Set pehle darling~ 🎐"`
              )
          }
          
          // Check karein folder aur tasveer
          if (!fs.existsSync(IMAGES_FOLDER)) {
              return m.reply(
                  `❌ *FOLDER Nahi Mila*\n\n` +
                  `📁 Folder: \`${IMAGES_FOLDER}\`\n\n` +
                  `💡 *Solution:*\n` +
                  `> 1. Banayein folder: \`assets/haimiya-random/\`\n` +
                  `> 2. Daalein tasveer ke dalamnya\n` +
                  `> 3. Koshish karein dobara\n\n` +
                  `🦋 *Abdul MD:* "Banayein pehle folder darling~ 🎐"`
              )
          }
          
          const files = fs.readdirSync(IMAGES_FOLDER)
          const imageFiles = files.filter(f => {
              const ext = path.extname(f).toLowerCase()
              return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)
          })
          
          if (imageFiles.length === 0) {
              return m.reply(
                  `❌ *Nahi Maujood hai Tasveer*\n\n` +
                  `📁 Folder: \`${IMAGES_FOLDER}\`\n` +
                  `📊 Total file: ${files.length} file\n` +
                  `🖼️ Tasveer: 0 file\n\n` +
                  `💡 *Daalein tasveer* (jpg/png/gif/webp) folder mein wo.\n\n` +
                  `🦋 *Abdul MD:* "Fill karein pehle gambarnya darling~ 🎐"`
              )
          }
          
          db.data.autopost.enabled = true
          db.save()
          
          startAutoPost(sock, db)
          
          const channelType = db.data.autopost.channelId.includes('@newsletter') ? 'CHANNEL (NEWSLETTER)' : 'GROUP'
          
          return m.reply(
              `✅ *AUTOPOST On*\n\n` +
              `📡 Channel: ${db.data.autopost.channelId}\n` +
              `📌 Type: ${channelType}\n` +
              `⏰ Interval: ${db.data.autopost.interval} ghanta bohot\n` +
              `🖼️ Tasveer: ${imageFiles.length} file mila\n` +
              `📁 Folder: assets/haimiya-random/\n` +
              `💬 Caption: ${getCaptionCount()} caption Available\n\n` +
              `> ${m.prefix}autopost off → band karein\n` +
              `> ${m.prefix}autopost test → bhejein manual\n\n` +
              `🦋 *Abdul MD:* "Ready darling~ Channel lo bakal rame! 🎐"`
          )
      }
      
      // ========== OFF ==========
      if (sub === 'off') {
          db.data.autopost.enabled = false
          db.save()
          
          stopAutoPost()
          
          return m.reply(
              `❌ *AUTOPOST Off*\n\n` +
              `> Bot stop bhejein tasveer automatic.\n` +
              `> Type karein ${m.prefix}autopost on ke liye on karein dobara.\n\n` +
              `🦋 *Abdul MD:* "Yaudah darling, agli baar dobara ya~ 🎐"`
          )
      }
      
      // ========== SET ==========
      if (sub === 'set') {
          const value = args[1]
          
          // Set channel
          if (value && (value.includes('@g.us') || value.includes('@newsletter'))) {
              db.data.autopost.channelId = value
              db.save()
              
              const channelType = value.includes('@newsletter') ? 'CHANNEL (NEWSLETTER)' : 'GROUP'
              
              if (db.data.autopost.enabled) {
                  startAutoPost(sock, db)
              }
              
              return m.reply(
                  `✅ *CHANNEL DISET*\n\n` +
                  `📡 ID: ${value}\n` +
                  `📌 Type: ${channelType}\n` +
                  `> Type karein ${m.prefix}autopost on ke liye start kar raha hai.\n\n` +
                  `🦋 *Abdul MD:* "Oke darling, ho chuka Ready~ 🎐"`
              )
          }
          
          // Set interval
          const interval = parseInt(value)
          if (!isNaN(interval) && interval >= 1 && interval <= 24) {
              db.data.autopost.interval = interval
              db.save()
              
              if (db.data.autopost.enabled) {
                  startAutoPost(sock, db)
              }
              
              return m.reply(
                  `✅ *INTERVAL Tabdeel kiya gaya*\n\n` +
                  `⏰ Ban gaya ${interval} ghanta bohot\n` +
                  `> Hoga bhejein tasveer har ${interval} ghanta.\n\n` +
                  `🦋 *Abdul MD:* "Ready darling, nahi bakal khamosh dobara~ 🔥"`
              )
          }
          
          return m.reply(
              `⚠️ *METHOD SET:*\n\n` +
              `> Set channel: ${m.prefix}autopost set 120363xxxxxx@newsletter\n` +
              `> Set interval: ${m.prefix}autopost set 2 (ghanta)\n\n` +
              `🦋 *Abdul MD:* "Gitu darling~ 🎐"`
          )
      }
      
      // ========== STATUS ==========
      if (sub === 'status') {
          const enabled = db.data.autopost.enabled
          const channelId = db.data.autopost.channelId || 'Abhi set nahi hua'
          const interval = db.data.autopost.interval || 2
          const channelType = channelId.includes('@newsletter') ? 'CHANNEL' : (channelId.includes('@g.us') ? 'GROUP' : 'ABHI SET NAHI HUA')
          
          // Check karein folder
          let folderExists = fs.existsSync(IMAGES_FOLDER)
          let imageCount = 0
          let imageFiles = []
          
          if (folderExists) {
              const files = fs.readdirSync(IMAGES_FOLDER)
              imageFiles = files.filter(f => {
                  const ext = path.extname(f).toLowerCase()
                  return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'].includes(ext)
              })
              imageCount = imageFiles.length
          }
          
          const captionCount = getCaptionCount()
          
          let statusText = `📊 *STATUS AUTOPOST* 📊\n\n`
          statusText += `📡 Status: ${enabled ? '✅ ACTIVE' : '❌ INACTIVE'}\n`
          statusText += `🎯 Channel: ${channelId}\n`
          statusText += `📌 Type: ${channelType}\n`
          statusText += `⏰ Interval: ${interval} ghanta\n`
          statusText += `🖼️ Tasveer: ${imageCount} file\n`
          statusText += `💬 Caption: ${captionCount} buah\n`
          statusText += `📁 Folder: ${IMAGES_FOLDER}\n`
          statusText += `📁 Folder exist: ${folderExists ? '✅' : '❌'}\n\n`
          
          if (imageCount > 0) {
              statusText += `📋 *Preview tasveer:*\n`
              for (let i = 0; i < Math.min(imageFiles.length, 5); i++) {
                  statusText += `> ${i+1}. ${imageFiles[i]}\n`
              }
              if (imageFiles.length > 5) {
                  statusText += `> ...aur ${imageFiles.length - 5} lainnya\n`
              }
          }
          
          statusText += `\n> ${m.prefix}autopost test → bhejein manual\n`
          
          return m.reply(statusText)
      }
      
      // ========== TEST ==========
      if (sub === 'test') {
          const channelId = db.data.autopost.channelId
          if (!channelId) {
              return m.reply(`❌ Channel abhi nahi diset! Istemal karein ${m.prefix}autopost set <jid>`)
          }
          
          await m.reply(`🕹️ *TESTING...*\n> Talash kar raha tasveer folder mein: assets/haimiya-random/`)
          
          const success = await sendRandomImage(sock, channelId)
          
          if (success) {
              return m.reply(`✅ *TEST Kamyab*\n> Check karein channel/Channel lo darling~ 🦋`)
          } else {
              return m.reply(
                  `❌ *TEST Nakaam*\n\n` +
                  `📁 *Folder:* assets/haimiya-random/\n\n` +
                  `💡 *Solution:*\n` +
                  `> 1. Check karein kya folder \`assets/haimiya-random/\` maujood hai\n` +
                  `> 2. Check karein kya maujood hai tasveer (jpg/png/gif/webp) is ke andar\n` +
                  `> 3. Koshish karein upload repeat gambarnya\n\n` +
                  `🦋 *Abdul MD:* "Koshish karein check karein dobara darling~ 🎐"`
              )
          }
      }
      
      // ========== CAPTION ADD ==========
      if (sub === 'caption' && args[1] === 'add') {
          const newCaption = args.slice(2).join(' ')
          if (!newCaption) {
              return m.reply(`⚠️ Daalein caption: ${m.prefix}autopost caption add "Salam darling~"`)
          }
          
          addCaption(newCaption)
          return m.reply(`✅ *CAPTION Shamil kiya gaya*\n\n> "${newCaption}"\n> Total caption: ${getCaptionCount()} Fruit 🦋`)
      }
      
      // ========== CAPTION LIST ==========
      if (sub === 'caption' && args[1] === 'list') {
          const allCaptions = getAllCaptions()
          let text = `💬 *List CAPTION* 💬\n\n`
          
          for (let i = 0; i < Math.min(allCaptions.length, 20); i++) {
              text += `${i+1}. ${allCaptions[i].substring(0, 60)}${allCaptions[i].length > 60 ? '...' : ''}\n`
          }
          
          if (allCaptions.length > 20) {
              text += `\n> ...aur ${allCaptions.length - 20} caption baqi`
          }
          
          text += `\n\n📊 Total: ${allCaptions.length} caption`
          return m.reply(text)
      }
      
      // ========== MENU DEFAULT ==========
      return m.reply(
          `🦋 *AUTO POST CHANNEL* 🦋\n\n` +
          `> ${m.prefix}autopost on → on karein\n` +
          `> ${m.prefix}autopost off → off karein\n` +
          `> ${m.prefix}autopost set <jid> → set channel\n` +
          `> ${m.prefix}autopost set <ghanta> → tabdeel karein interval\n` +
          `> ${m.prefix}autopost status → dekhein status\n` +
          `> ${m.prefix}autopost test → bhejein manual\n` +
          `> ${m.prefix}autopost caption add "text" → add karein caption\n` +
          `> ${m.prefix}autopost caption list → dekhein caption\n\n` +
          `📁 *Folder tasveer:*\n` +
          `> assets/haimiya-random/\n\n` +
          `💫 *Abdul MD:* "Channel lo bakal rame darling~ 🎐"`
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "startAutoPost", { enumerable: true, get: () => startAutoPost });
  Object.defineProperty(__hmExports, "stopAutoPost", { enumerable: true, get: () => stopAutoPost });
  return __hmExports
})
