// cr: Abdul MD
// group/autoreply — ek file: metadata + code feature (gabungan se engine3/plugins/group/autoreply.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autoreply",
  "command": [
    "autoreply",
    "smarttrigger",
    "smarttriggers"
  ],
  "category": "group",
  "desc": "Setting autoreply/smart triggers per Group",
  "usage": ".autoreply on/off/add/del/list/private",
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
module.exports = __hm.plugin("group/autoreply", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autoreply.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'autoreply',
      alias: ['smarttrigger', 'smarttriggers', 'ar'],
      category: 'group',
      description: 'Setting autoreply/smart triggers per group',
      usage: '.autoreply on/off/add/del/list/private',
      example: '.autoreply on',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
      isAdmin: false,
      isBotAdmin: false
  }
  
  const AUTOREPLY_MEDIA_DIR = path.join(process.cwd(), 'database', 'autoreply_media')
  
  if (!fs.existsSync(AUTOREPLY_MEDIA_DIR)) {
      fs.mkdirSync(AUTOREPLY_MEDIA_DIR, { recursive: true })
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const action = args[0]?.toLowerCase()
      
      const privateAutoreply = db.setting('autoreplyPrivate') ?? false
      
      if (action === 'private') {
          if (!m.isOwner) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Sirf owner jo sakta hai setting autoreply private!`)
          }
          
          const subAction = args[1]?.toLowerCase()
          
          if (subAction === 'on') {
              db.setting('autoreplyPrivate', true)
              m.react('✅')
              return m.reply(`✅ *ᴀᴜᴛᴏʀᴇᴘʟʏ ᴘʀɪᴠᴀᴛᴇ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Bot hoga merespon automatic mein private chat`)
          }
          
          if (subAction === 'off') {
              db.setting('autoreplyPrivate', false)
              m.react('❌')
              return m.reply(`❌ *ᴀᴜᴛᴏʀᴇᴘʟʏ ᴘʀɪᴠᴀᴛᴇ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Bot nahi hoga merespon automatic mein private chat`)
          }
          
          const currentStatus = db.setting('autoreplyPrivate') ?? false
          return m.reply(
              `📱 *AUTOREPLY PRIVATE*\n\n` +
              `Status: *${currentStatus ? '✅ ACTIVE' : '❌ INACTIVE'}*\n\n` +
              `*Command AVAILABLE:*\n` +
              `• *${m.prefix}autoreply private on* — On karein private\n` +
              `• *${m.prefix}autoreply private off* — Off karein private`
          )
      }
      
      if (action === 'global') {
          if (!m.isOwner) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Sirf owner jo sakta hai setting global autoreply!`)
          }
          
          const subAction = args[1]?.toLowerCase()
          const globalCustomReplies = db.setting('globalCustomReplies') || []
          
          if (subAction === 'add') {
              const fullBody = m.body || ''
              const pipeIdx = fullBody.indexOf('|')
              if (pipeIdx === -1) {
                  return m.reply(
                      `❌ *ꜰᴏʀᴍᴀᴛ sᴀʟᴀʜ*\n\n` +
                      `> Istemal karein format: \`trigger|reply\`\n\n` +
                      `> Misaal:\n` +
                      `> \`${m.prefix}autoreply global add Salam|Hai {name}!\``
                  )
              }
              
              const triggerStart = fullBody.toLowerCase().indexOf('global add ') + 'global add '.length
              const triggerEnd = pipeIdx
              const trigger = fullBody.substring(triggerStart, triggerEnd).trim()
              const reply = fullBody.substring(pipeIdx + 1)
              
              if (!trigger.trim() || !reply) {
                  return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Trigger aur reply nahi ijazat khali!`)
              }
              
              const existingIndex = globalCustomReplies.findIndex(r => r.trigger.toLowerCase() === trigger.trim().toLowerCase())
              if (existingIndex !== -1) {
                  globalCustomReplies[existingIndex].reply = reply
              } else {
                  globalCustomReplies.push({ trigger: trigger.trim().toLowerCase(), reply: reply })
              }
              
              db.setting('globalCustomReplies', globalCustomReplies)
              await db.save()
              
              m.react('✅')
              return m.reply(
                  `✅ *GLOBAL AUTOREPLY Shamil kiya gaya*\n\n` +
                  `• Trigger: *${trigger.trim()}*\n` +
                  `• Total: *${globalCustomReplies.length}* replies\n\n` +
                  `_Aktif di sab group aur private chat_`
              )
          }
          
          if (subAction === 'del' || subAction === 'rm') {
              const trigger = args.slice(2).join(' ').toLowerCase().trim()
              if (!trigger) {
                  return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Daalein trigger jo chahte hain delete kiya gaya!`)
              }
              
              const index = globalCustomReplies.findIndex(r => r.trigger === trigger)
              if (index === -1) {
                  return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Trigger \`${trigger}\` nahi mila!`)
              }
              
              globalCustomReplies.splice(index, 1)
              db.setting('globalCustomReplies', globalCustomReplies)
              await db.save()
              
              m.react('🗑️')
              return m.reply(`🗑️ *GLOBAL AUTOREPLY Delete kiya gaya*\n\nTrigger *${trigger}* kamyab delete kiya gaya!`)
          }
          
          if (subAction === 'list' || !subAction) {
              if (globalCustomReplies.length === 0) {
                  return m.reply(
                      `📋 *GLOBAL AUTOREPLY*\n\n` +
                      `Status: *❌ Nahi Maujood hai DATA*\n\n` +
                      `*Command AVAILABLE:*\n` +
                      `• *${m.prefix}autoreply global add <trigger>|<reply>*`
                  )
              }
              
              let text = `📋 *GLOBAL AUTOREPLY*\n\n`
              text += `Total: *${globalCustomReplies.length}* replies\n`
              text += `Valid hai mein: *Sab Group & Private Chat*\n\n`
              text += `*List TRIGGER:*\n`
              globalCustomReplies.forEach((r, i) => {
                  const hasImage = r.image ? '🖼️' : ''
                  text += `${i + 1}. *${r.trigger}* ${hasImage}\n   ↳ ${r.reply.substring(0, 30)}${r.reply.length > 30 ? '...' : ''}\n\n`
              })
              return m.reply(text.trim())
          }
          
          return m.reply(
              `📱 *ɢʟᴏʙᴀʟ ᴀᴜᴛᴏʀᴇᴘʟʏ*\n\n` +
              `> \`${m.prefix}autoreply global add trigger|reply\`\n` +
              `> \`${m.prefix}autoreply global del trigger\`\n` +
              `> \`${m.prefix}autoreply global list\``
          )
      }
      
      if (!m.isGroup) {
          return m.reply(
              `📱 *SYSTEM AUTOREPLY*\n\n` +
              `Autoreply Private: *${privateAutoreply ? '✅ ACTIVE' : '❌ INACTIVE'}*\n\n` +
              `*Command AVAILABLE:*\n` +
              `• *${m.prefix}autoreply private on/off* — Toggle private\n` +
              `• *${m.prefix}autoreply global add/del/list* — Global triggers\n\n` +
              `_Catatan: Ke liye setting autoreply group, istemal karein command ye di mein group._`
          )
      }
      
      if (!m.isAdmin && !m.isOwner) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Sirf admin jo sakta hai setting autoreply Group mein!`)
      }
      
      const groupData = db.getGroup(m.chat) || {}
      const globalSmartTriggers = db.setting('smartTriggers') ?? config.features?.smartTriggers ?? false
      
      if (!action || action === 'status') {
          const groupStatus = groupData.autoreply
          const effectiveStatus = groupStatus ?? globalSmartTriggers
          const customReplies = groupData.customReplies || []
          
          let text = `🤖 *SYSTEM AUTOREPLY Group*\n\n`
          text += `Status Global: *${globalSmartTriggers ? '✅ ACTIVE' : '❌ INACTIVE'}*\n`
          text += `Status Group Ye: *${groupStatus === undefined ? 'DEFAULT' : (groupStatus ? '✅ ACTIVE' : '❌ INACTIVE')}*\n`
          text += `Status Private: *${privateAutoreply ? '✅ ACTIVE' : '❌ INACTIVE'}*\n`
          text += `Efektif Group mein: *${effectiveStatus ? '✅ ACTIVE' : '❌ INACTIVE'}*\n`
          text += `Total Custom Reply (Group): *${customReplies.length}*\n\n`
          text += `*MANAJEMEN Group:*\n`
          text += `• *${m.prefix}autoreply on* — On karein Group mein ye\n`
          text += `• *${m.prefix}autoreply off* — Off karein Group mein ye\n`
          text += `• *${m.prefix}autoreply add <trigger>|<reply>* — Add karein custom reply\n`
          text += `• *${m.prefix}autoreply del <trigger>* — Delete karein custom reply\n`
          text += `• *${m.prefix}autoreply list* — Dekhein sab trigger Group mein ye\n`
          text += `• *${m.prefix}autoreply reset* — Delete karein Sab custom Group mein ye\n\n`
          
          if (m.isOwner) {
              text += `*MANAJEMEN GLOBAL (Owner):*\n`
              text += `• *${m.prefix}autoreply global add <trigger>|<reply>*\n`
              text += `• *${m.prefix}autoreply global del <trigger>*\n`
              text += `• *${m.prefix}autoreply global list* — Trigger jo valid hai on\n`
              text += `• *${m.prefix}autoreply private on/off* — Toggle bot reply di DM\n\n`
          }
          
          text += `*METHOD PENAMBAHAN Tasveer:*\n`
          text += `1. Tasveer bhejein beserta caption: *${m.prefix}autoreply add trigger|reply*\n`
          text += `2. Ya reply tasveer ke sath: *${m.prefix}autoreply add trigger|reply*\n\n`
          text += `*Sakta hai USE KAR RAHA HAI PLACEHOLDER:*\n`
          text += `{name} • {tag} • {sender} • {botname} • {time} • {date}`
          
          return m.reply(text)
      }
      
      if (action === 'on') {
          db.setGroup(m.chat, { ...groupData, autoreply: true })
          m.react('✅')
          return m.reply(`✅ *ᴀᴜᴛᴏʀᴇᴘʟʏ ᴅɪᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Bot hoga merespon automatic Group mein ye`)
      }
      
      if (action === 'off') {
          db.setGroup(m.chat, { ...groupData, autoreply: false })
          m.react('❌')
          return m.reply(`❌ *ᴀᴜᴛᴏʀᴇᴘʟʏ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*\n\n> Bot nahi hoga merespon automatic Group mein ye`)
      }
      
      if (action === 'add') {
          const fullBody = m.body || ''
          const pipeIdx = fullBody.indexOf('|')
          
          if (pipeIdx === -1) {
              return m.reply(
                  `❌ *FORMAT Ghalat*\n\n` +
                  `Istemal karein format: *trigger|reply*\n\n` +
                  `*Text Only:*\n` +
                  `• ${m.prefix}ar add Salam|Hai {name}! 👋\n\n` +
                  `*Ke sath Tasveer:*\n` +
                  `1. Reply tasveer + ${m.prefix}ar add trigger|caption\n` +
                  `2. Tasveer bhejein + caption ${m.prefix}ar add trigger|caption\n\n` +
                  `*Placeholder:*\n` +
                  `• {name} - Naam user\n` +
                  `• {tag} - Tag @user\n` +
                  `• {sender} - Number user\n` +
                  `• {botname} - Naam bot\n` +
                  `• {time} - Waqt abhi\n` +
                  `• {date} - Tareekh abhi`
              )
          }
          
          const addIdx = fullBody.toLowerCase().indexOf('add ')
          const triggerStart = addIdx + 'add '.length
          const trigger = fullBody.substring(triggerStart, pipeIdx).trim()
          const reply = fullBody.substring(pipeIdx + 1)
          
          if (!trigger) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Trigger nahi ijazat khali!`)
          }
          
          let imageBuffer = null
          let imagePath = null
          
          const hasQuotedImage = m.quoted && (m.quoted.mtype === 'imageMessage' || m.quoted.type === 'image')
          const hasDirectImage = m.mtype === 'imageMessage' || m.type === 'image'
          
          if (hasQuotedImage) {
              try {
                  imageBuffer = await m.quoted.download()
              } catch (e) {
                  console.error('[Autoreply] Nakaam to download quoted image:', e.message)
              }
          } else if (hasDirectImage) {
              try {
                  imageBuffer = await m.download()
              } catch (e) {
                  console.error('[Autoreply] Nakaam to download direct image:', e.message)
              }
          }
          
          if (imageBuffer) {
              const filename = `${m.chat.replace('@g.us', '')}_${trigger.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.jpg`
              imagePath = path.join(AUTOREPLY_MEDIA_DIR, filename)
              fs.writeFileSync(imagePath, imageBuffer)
          }
          
          const customReplies = groupData.customReplies || []
          const existingIndex = customReplies.findIndex(r => r.trigger.toLowerCase() === trigger.toLowerCase())
          
          const replyData = {
              trigger: trigger.toLowerCase(),
              reply: reply || '',
              image: imagePath || null,
              createdAt: Date.now()
          }
          
          if (existingIndex !== -1) {
              if (customReplies[existingIndex].image && customReplies[existingIndex].image !== imagePath) {
                  try {
                      if (fs.existsSync(customReplies[existingIndex].image)) {
                          fs.unlinkSync(customReplies[existingIndex].image)
                      }
                  } catch {}
              }
              customReplies[existingIndex] = replyData
          } else {
              customReplies.push(replyData)
          }
          
          db.setGroup(m.chat, { ...groupData, customReplies })
          
          m.react('✅')
          
          let successMsg = `✅ *AUTOREPLY Shamil kiya gaya*\n\n`
          successMsg += `*DETAIL:*\n`
          successMsg += `• Trigger: *${trigger.trim()}*\n`
          if (reply) {
              successMsg += `• Reply: ${reply.substring(0, 50)}${reply.length > 50 ? '...' : ''}\n`
          }
          if (imagePath) {
              successMsg += `• Image: ✅ Saved\n`
          }
          successMsg += `\nTotal: *${customReplies.length}* replies Group mein ye`
          
          return m.reply(successMsg)
      }
      
      if (action === 'del' || action === 'rm' || action === 'remove') {
          const trigger = args.slice(1).join(' ').toLowerCase().trim()
          
          if (!trigger) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Daalein trigger jo chahte hain delete kiya gaya!\n\n\`${m.prefix}autoreply del Salam\``)
          }
          
          const customReplies = groupData.customReplies || []
          const index = customReplies.findIndex(r => r.trigger === trigger)
          
          if (index === -1) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Trigger \`${trigger}\` nahi mila!`)
          }
          
          if (customReplies[index].image) {
              try {
                  if (fs.existsSync(customReplies[index].image)) {
                      fs.unlinkSync(customReplies[index].image)
                  }
              } catch {}
          }
          
          customReplies.splice(index, 1)
          db.setGroup(m.chat, { ...groupData, customReplies })
          
          m.react('🗑️')
          return m.reply(
              `🗑️ *AUTOREPLY Delete kiya gaya*\n\n` +
              `Trigger *${trigger}* kamyab delete kiya gaya!\n` +
              `Remaining: *${customReplies.length}* replies`
          )
      }
      
      if (action === 'list') {
          const customReplies = groupData.customReplies || []
          
          const defaultTriggers = [
              { trigger: '@mention', reply: '👋 Hai! Maujood hai jo manggil bot?' },
              { trigger: 'p', reply: '💬 Budayakan salam pehle percakapan!' },
              { trigger: 'bot / Abdul MD', reply: '🤖 Bot Active aur Ready!' },
              { trigger: 'assalamualaikum', reply: 'Waalaikumsalam saudaraku' }
          ]
          
          let text = `📋 *List AUTOREPLY Group*\n\n`
          
          text += `*DEFAULT TRIGGERS:*\n`
          defaultTriggers.forEach((r, i) => {
              text += `• *${r.trigger}*\n`
              text += `  ↳ ${r.reply}\n`
          })
          text += `\n`
          
          if (customReplies.length > 0) {
              text += `*CUSTOM TRIGGERS:*\n`
              customReplies.forEach((r, i) => {
                  const hasImage = r.image ? '🖼️' : ''
                  text += `• *${r.trigger}* ${hasImage}\n`
                  if (r.reply) {
                      text += `  ↳ ${r.reply.substring(0, 35)}${r.reply.length > 35 ? '...' : ''}\n`
                  }
              })
              text += `\n`
          } else {
              text += `*CUSTOM TRIGGERS:*\n`
              text += `_Belum maujood hai custom trigger Group mein ini_\n\n`
          }
          
          text += `_Catatan: Default triggers default bot nahi sakta hai mein-edit._`
          
          return m.reply(text)
      }
      
      if (action === 'reset' || action === 'clear') {
          const customReplies = groupData.customReplies || []
          for (const r of customReplies) {
              if (r.image) {
                  try {
                      if (fs.existsSync(r.image)) fs.unlinkSync(r.image)
                  } catch {}
              }
          }
          
          db.setGroup(m.chat, { ...groupData, customReplies: [] })
          m.react('🗑️')
          return m.reply(`🗑️ *ᴀᴜᴛᴏʀᴇᴘʟʏ ᴅɪʀᴇsᴇᴛ*\n\n> Sab autoreply custom delete kiya gaya!`)
      }
      
      return m.reply(`❌ *ᴀᴄᴛɪᴏɴ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n> Istemal karein: \`on\`, \`off\`, \`private on/off\`, \`add\`, \`del\`, \`list\`, \`reset\``)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
