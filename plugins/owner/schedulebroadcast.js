// cr: Abdul MD
// owner/schedulebroadcast — ek file: metadata + code feature (gabungan se engine1/plugins/owner/schedulebroadcast.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "schedulebroadcast",
  "command": [
    "schedulebroadcast",
    "scbc",
    "bcsched",
    "jadwalbc"
  ],
  "category": "owner",
  "desc": "schedule karein broadcast ke tamam Group/user mein Date & ghante khaas",
  "usage": ".schedulebroadcast add <DD/MM HH:MM | HH:MM repeat> <grup/user/all> <pesan>",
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
module.exports = __hm.plugin("owner/schedulebroadcast", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/schedulebroadcast.js'
  const module = { exports: {} }; const exports = module.exports;
  const moment = require('moment-timezone')
  const {
      addScheduledBroadcast,
      cancelScheduledBroadcast,
      getScheduledBroadcasts,
  } = require("../../lib/ext/src/lib/broadcastScheduler.js")
  
  const pluginConfig = {
      name: 'schedulebroadcast',
      alias: ['scbc', 'bcsched', 'jadwalbc'],
      category: 'owner',
      description: 'schedule karein broadcast ke sab group/user mein tareekh & ghanta khaas',
      usage: '.schedulebroadcast add <DD/MM HH:MM | HH:MM repeat> <group/user/all> <paigham>',
      example: '.scbc add 15/06 08:00 Group Subah Bakhair tamam! Bhoolna mat event aaj~',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const TZ = 'Asia/Jakarta'
  
  function helpText(prefix) {
      return `📣 *sᴄʜᴇᴅᴜʟᴇ ʙʀᴏᴀᴅᴄᴀsᴛ*\n\n` +
          `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
          `┃ \`${prefix}scbc add <DD/MM HH:MM> <target> <paigham>\`\n` +
          `┃ → Schedule bohot, mein tareekh & ghanta khaas\n\n` +
          `┃ \`${prefix}scbc add <HH:MM> repeat <target> <paigham>\`\n` +
          `┃ → Schedule Daily (repeating har din ghanta segitu)\n\n` +
          `┃ \`${prefix}scbc list\` — dekhein sab Schedule\n` +
          `┃ \`${prefix}scbc del <id>\` — delete karein Schedule\n` +
          `╰┈┈⬡\n\n` +
          `*ᴛᴀʀɢᴇᴛ:*\n` +
          `> \`group\` — sab group\n` +
          `> \`user\` — sab user Registered\n` +
          `> \`all\` — group + user\n\n` +
          `*ᴄᴏɴᴛᴏʜ:*\n` +
          `> \`${prefix}scbc add 15/06 08:00 group Salam sab! Kal maujood hai event ya~\`\n` +
          `> \`${prefix}scbc add 08:00 repeat all Subah bakhair sab~ 🌸\`\n\n` +
          `> 💡 Reply media (tasveer/video/Document) + caption command bhi sakta hai~`
  }
  
  const handler = async (m) => {
      const sub = (m.args?.[0] || 'help').toLowerCase()
      const prefix = m.prefix
  
      // ── .scbc list ─────────────────────────────────────────────────────────────
      if (sub === 'list') {
          const tasks = getScheduledBroadcasts()
  
          if (tasks.length === 0) {
              return m.reply(`📅 *sᴄʜᴇᴅᴜʟᴇ ʙʀᴏᴀᴅᴄᴀsᴛ*\n\n> Abhi nahi maujood hai broadcast jo dijadwalkan~`)
          }
  
          let txt = `📅 *sᴄʜᴇᴅᴜʟᴇ ʙʀᴏᴀᴅᴄᴀsᴛ* (${tasks.length})\n\n`
  
          for (const task of tasks) {
              const runAt = moment(task.runAt).tz(TZ)
              txt += `╭┈┈⬡「 🆔 \`${task.id}\` 」\n`
              txt += `┃ 🎯 Target: *${task.targetType}*\n`
              if (task.repeat) {
                  txt += `┃ 🔁 Repeat: *Daily* ghanta ${String(task.hour).padStart(2, '0')}:${String(task.minute).padStart(2, '0')}\n`
              } else {
                  txt += `┃ ⏰ Waqt: *${runAt.format('DD/MM/YYYY HH:mm')}* WIB\n`
              }
              txt += `┃ ⏳ Agla / Next: *${runAt.format('DD/MM HH:mm')}*\n`
              txt += `┃ 📨 Ho chuka Road: *${task.runCount || 0}x*\n`
              const preview = (task.media ? '[media] ' : '') + (task.text || '').substring(0, 40)
              txt += `┃ 📝 Paigham: ${preview}${(task.text || '').length > 40 ? '...' : ''}\n`
              txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
          }
  
          return m.reply(txt.trim())
      }
  
      // ── .scbc del <id> ─────────────────────────────────────────────────────────
      if (sub === 'del' || sub === 'delete' || sub === 'cancel') {
          const id = m.args[1]
          if (!id) return m.reply(`⚠️ Masukin ID Schedule~\n> \`${prefix}scbc del bcsched_xxx\``)
  
          const ok = cancelScheduledBroadcast(id)
          if (!ok) return m.reply(`❌ ID \`${id}\` nahi mila~`)
  
          m.react('🗑️')
          return m.reply(`✅ Schedule \`${id}\` ho chuka delete kiya gaya~ 🌸`)
      }
  
      // ── .scbc add ──────────────────────────────────────────────────────────────
      if (sub === 'add') {
          const args = m.args.slice(1)
  
          if (args.length < 3) return m.reply(helpText(prefix))
  
          let runAt = null
          let repeat = false
          let hour = null, minute = null
          let consumed = 0
  
          // Check karein format: "DD/MM HH:MM" (one-time) ya "HH:MM repeat" (daily)
          const dateMatch = args[0]?.match(/^(\d{1,2})\/(\d{1,2})$/)
          const timeMatch1 = args[1]?.match(/^(\d{1,2}):(\d{2})$/)
  
          const timeOnlyMatch = args[0]?.match(/^(\d{1,2}):(\d{2})$/)
          const isRepeatKeyword = args[1]?.toLowerCase() === 'repeat'
  
          if (dateMatch && timeMatch1) {
              // Format: DD/MM HH:MM <target> <paigham>
              const day = parseInt(dateMatch[1])
              const month = parseInt(dateMatch[2])
              hour = parseInt(timeMatch1[1])
              minute = parseInt(timeMatch1[2])
  
              if (hour > 23 || minute > 59) return m.reply('❌ Ghanta/minute ghalat hai~')
  
              let target = moment.tz(TZ).month(month - 1).date(day).hour(hour).minute(minute).second(0).millisecond(0)
              if (target.isBefore(moment.tz(TZ))) target.add(1, 'year')
  
              runAt = target.valueOf()
              consumed = 2
          } else if (timeOnlyMatch && isRepeatKeyword) {
              // Format: HH:MM repeat <target> <paigham>
              hour = parseInt(timeOnlyMatch[1])
              minute = parseInt(timeOnlyMatch[2])
  
              if (hour > 23 || minute > 59) return m.reply('❌ Ghanta/minute ghalat hai~')
  
              repeat = true
              consumed = 2
          } else {
              return m.reply(
                  `❌ *ꜰᴏʀᴍᴀᴛ ᴡᴀᴋᴛᴜ sᴀʟᴀʜ~*\n\n` +
                  helpText(prefix)
              )
          }
  
          const targetType = (args[consumed] || '').toLowerCase()
          if (!['grup', 'user', 'all'].includes(targetType)) {
              return m.reply(`❌ Target zaroori hai \`group\`, \`user\`, ya \`all\`~\n\n` + helpText(prefix))
          }
  
          const text = args.slice(consumed + 1).join(' ').trim()
          const hasMedia = !!(m.quoted?.isImage || m.quoted?.isVideo || m.quoted?.isDocument)
  
          if (!text && !hasMedia) {
              return m.reply(`❌ Paigham nahi ijazat khali~ (ya reply media + caption)`)
          }
  
          // Download media agar maujood hai
          let media = null
          if (hasMedia) {
              try {
                  const buffer = await m.quoted.download()
                  media = {
                      data: buffer.toString('base64'),
                      mimetype: m.quoted.mimetype || '',
                      fileName: m.quoted.fileName || 'file',
                  }
              } catch (e) {
                  return m.reply(`❌ *Gomen ne~* Nakaam download media: ${e.message} 🥺`)
              }
          }
  
          const task = addScheduledBroadcast({
              text,
              targetType,
              repeat,
              hour,
              minute,
              runAt,
              media,
          })
  
          const runAtMoment = moment(task.runAt).tz(TZ)
  
          m.react('✅')
          return m.reply(
              `✅ *ʙʀᴏᴀᴅᴄᴀsᴛ ᴅɪᴊᴀᴅᴡᴀʟᴋᴀɴ~* 🌸\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 🆔 ID: \`${task.id}\`\n` +
              `┃ 🎯 Target: *${targetType}*\n` +
              (repeat
                  ? `┃ 🔁 Repeat: *Daily* ghanta ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}\n`
                  : `┃ ⏰ Waqt: *${runAtMoment.format('DD/MM/YYYY HH:mm')}* WIB\n`
              ) +
              `┃ 📝 Paigham: ${text.substring(0, 50)}${text.length > 50 ? '...' : ''}\n` +
              (media ? `┃ 📎 Media: *terlampir*\n` : '') +
              `╰┈┈⬡\n\n` +
              `> 💡 Check karein \`${prefix}scbc list\` ya delete karein ke sath \`${prefix}scbc del ${task.id}\`~`
          )
      }
  
      return m.reply(helpText(prefix))
  }
  
  module.exports = {
      config: pluginConfig,
      handler,
  }
  return module.exports
})
