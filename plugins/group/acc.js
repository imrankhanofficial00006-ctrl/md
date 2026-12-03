// cr: Abdul MD
// group/acc — ek file: metadata + code feature (gabungan se engine3/plugins/group/acc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "acc",
  "command": [
    "acc",
    "accall",
    "joinrequest"
  ],
  "category": "group",
  "desc": "Kelola Request enter karein Group (accept/reject)",
  "usage": ".acc <list|approve|reject> [all|Number]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/acc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/acc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'acc',
      alias: ['accall', 'joinrequest', 'reqjoin'],
      category: 'group',
      description: 'Kelola Request dakhil hon group (accept/reject)',
      usage: '.acc <list|approve|reject> [all|number]',
      example: '.acc approve all',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function formatDate(timestamp) {
      return new Intl.DateTimeFormat('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
      }).format(new Date(timestamp * 1000))
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const sub = args[0]?.toLowerCase()
      const option = args.slice(1).join(' ')?.trim()
  
      if (!sub || !['list', 'approve', 'reject'].includes(sub)) {
          return m.reply(
              `📋 *ᴊᴏɪɴ ʀᴇQᴜᴇsᴛ ᴍᴀɴᴀɢᴇʀ*\n\n` +
              `╭┈┈⬡「 📌 *ᴄᴏᴍᴍᴀɴᴅ* 」\n` +
              `┃ ${m.prefix}acc list\n` +
              `┃ ${m.prefix}acc approve all\n` +
              `┃ ${m.prefix}acc reject all\n` +
              `┃ ${m.prefix}acc approve 1|2|3\n` +
              `┃ ${m.prefix}acc reject 1|2|3\n` +
              `╰┈┈┈┈┈┈┈┈⬡`
          )
      }
  
      await m.react('🕕')
  
      try {
          const pendingList = await sock.groupRequestParticipantsList(m.chat)
  
          if (!pendingList?.length) {
              await m.react('📭')
              return m.reply(`📭 Nahi maujood hai Request dakhil hon jo tertunda.`)
          }
  
          if (sub === 'list') {
              let text = `📋 *ᴅᴀꜰᴛᴀʀ ᴘᴇʀᴍɪɴᴛᴀᴀɴ ᴍᴀsᴜᴋ*\n\n`
              text += `> Total: ${pendingList.length} permintaan\n\n`
  
              for (let i = 0; i < pendingList.length; i++) {
                  const req = pendingList[i]
                  const number = req.jid?.split('@')[0] || 'Unknown'
                  const method = req.request_method || '-'
                  const time = req.request_time ? formatDate(req.request_time) : '-'
  
                  text += `*${i + 1}.* @${number}\n`
                  text += `   📱 ${number}\n`
                  text += `   📨 ${method}\n`
                  text += `   🕐 ${time}\n\n`
              }
  
              text += `> Istemal karein \`${m.prefix}acc approve all\` ya \`${m.prefix}acc reject all\``
  
              const mentions = pendingList.map(r => r.jid)
              await m.react('📋')
              return m.reply(text, { mentions })
          }
  
          const action = sub
  
          if (option === 'all') {
              const jids = pendingList.map(r => r.jid)
  
              const results = await sock.groupRequestParticipantsUpdate(m.chat, jids, action)
  
              const success = results.filter(r => r.status === '200' || !r.status || r.status === 200).length
              const failed = results.length - success
  
              const label = action === 'approve' ? 'Received' : 'Rejected'
              await m.react('✅')
              return m.reply(
                  `✅ *${label.toUpperCase()} Sab*\n\n` +
                  `> ✅ Kamyab: ${success}\n` +
                  `> ❌ Nakaam: ${failed}\n` +
                  `> 📊 Total: ${results.length}`
              )
          }
  
          const indices = option.split('|').map(n => parseInt(n.trim()) - 1).filter(n => !isNaN(n) && n >= 0 && n < pendingList.length)
  
          if (!indices.length) {
              await m.react('❌')
              return m.reply(
                  `❌ Number ghalat hai.\n\n` +
                  `> Istemal karein \`${m.prefix}acc list\` ke liye dekh raha hai list.\n` +
                  `> Misaal: \`${m.prefix}acc ${action} 1|2|3\``
              )
          }
  
          const targets = indices.map(i => pendingList[i])
          let text = ''
          const label = action === 'approve' ? 'Received' : 'Rejected'
          let successCount = 0
  
          for (const target of targets) {
              try {
                  const result = await sock.groupRequestParticipantsUpdate(m.chat, [target.jid], action)
                  const status = result[0]?.status
                  const ok = status === '200' || !status || status === 200
  
                  const number = target.jid.split('@')[0]
                  text += `${ok ? '✅' : '❌'} ${number} — ${ok ? label : 'Failed'}\n`
                  if (ok) successCount++
              } catch {
                  const number = target.jid.split('@')[0]
                  text += `❌ ${number} — Error\n`
              }
          }
  
          await m.react('✅')
          return m.reply(
              `📋 *ʜᴀsɪʟ ${label.toUpperCase()}*\n\n` +
              text + `\n` +
              `> ✅ ${successCount}/${targets.length} Success`
          )
      } catch (error) {
          await m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
