// cr: Abdul MD
// anime/autoanimewinbu — ek file: metadata + code feature (gabungan se engine7/plugins/anime/autoanimewinbu.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autoanimewinbu",
  "command": [
    "autoanimewinbu",
    "aaw",
    "autoanime"
  ],
  "category": "anime",
  "desc": "Auto upload ongoing anime & donghua se winbu.net (720p Pixeldrain)",
  "usage": ".autoanimewinbu <start|stop|status|cek|list|reset|addgrup|delgrup>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/autoanimewinbu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autoanimewinbu.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { loadSent, saveSent, loadState, saveState, getOngoingAnimeList, startAutoCheck, stopAutoCheck, runCheck, isRunning } = require("../../lib/ext/src/lib/haimiya-auto-anime.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'autoanimewinbu',
      alias: ['aaw', 'autoanime'],
      category: 'anime',
      description: 'Auto upload ongoing anime & donghua se winbu.net (720p Pixeldrain)',
      usage: '.autoanimewinbu <start|stop|status|check karein|list|reset|addgrup|delgrup>',
      example: '.autoanimewinbu start',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock, args }) {
      const sub = m.text
      const state = loadState()
  
  
      switch (sub) {
          case 'start': {
              if (isRunning()) {
                  return m.reply(`⚠️ AutoAnime ho chuka walking!`)
              }
  
              const groups = state.groups || []
              if (groups.length === 0) {
                  return m.reply(
                      `❌ Abhi nahi maujood hai group target!\n\n` +
                      `> Add karein group pehle:\n` +
                      `> \`${m.prefix}autoanimewinbu addgrup\` (Group mein target)\n` +
                      `> \`${m.prefix}autoanimewinbu addgrup 120363xxx@g.us\``
                  )
              }
  
              const interval = state.interval || 5
              startAutoCheck(sock, interval)
              saveState({ ...state, enabled: true })
  
              return sock.sendMessage(m.chat, {
                  text: `✅ *ᴀᴜᴛᴏ ᴀɴɪᴍᴇ sᴛᴀʀᴛᴇᴅ*\n\n` +
                      `> 📲 Group target: *${groups.length}*\n` +
                      `> ⏱️ Interval: *${interval} minute*\n` +
                      `> 🎞️ Filter: *Pixeldrain 720p+*\n` +
                      `> ⏰ Max age: *24 ghanta*\n\n` +
                      `Pengecekan pehla started...`,
                  interactiveButtons: [
                      {
                          name: 'quick_reply',
                          buttonParamsJson: JSON.stringify({
                              display_text: '📊 Status',
                              id: `${m.prefix}autoanimewinbu status`
                          })
                      },
                      {
                          name: 'quick_reply',
                          buttonParamsJson: JSON.stringify({
                              display_text: '🛑 Stop',
                              id: `${m.prefix}autoanimewinbu stop`
                          })
                      }
                  ]
              }, { quoted: m })
          }
  
          case 'stop': {
              stopAutoCheck()
              saveState({ ...state, enabled: false })
              return m.reply(`🛑 *AutoAnime stopped*`)
          }
  
          case 'status': {
              const sent = loadSent()
              const running = isRunning()
              const groups = state.groups || []
  
              let txt = `📊 *ᴀᴜᴛᴏ ᴀɴɪᴍᴇ sᴛᴀᴛᴜs*\n\n`
              txt += `> 🔄 Status: *${running ? '🟢 ON' : '🔴 OFF'}*\n`
              txt += `> 💾 Auto-start: *${state.enabled ? 'Ya' : 'Nahi'}*\n`
              txt += `> 📋 Ho chuka Sent: *${sent.size}* episode\n`
              txt += `> ⏱️ Interval: *${state.interval || 5} minute*\n`
              txt += `> 📲 Group target: *${groups.length}*\n`
  
              if (groups.length > 0) {
                  txt += `\n*Grup:*\n`
                  groups.forEach((g, i) => {
                      txt += `> ${i + 1}. \`${g}\`\n`
                  })
              }
  
              return sock.sendMessage(m.chat, { text: txt }, { quoted: m })
          }
  
          case 'cek':
          case 'check': {
              if (!isRunning()) {
                  startAutoCheck(sock, state.interval || 5)
              }
              await m.reply('🔍 Checking anime Latest...')
              try {
                  await runCheck()
                  return m.reply('✅ Pengecekan khatam')
              } catch (e) {
                  m.reply(te(m.prefix, m.command, m.pushName))
              }
          }
  
          case 'list': {
              await m.reply('📺 Fetch kar raha hai list anime...')
              try {
                  const list = await getOngoingAnimeList()
                  if (list.length === 0) return m.reply('❌ Nahi maujood hai anime mila')
  
                  let txt = `📺 *ᴅᴀꜰᴛᴀʀ ᴀɴɪᴍᴇ ᴛᴇʀʙᴀʀᴜ*\n\n`
                  txt += `> Total: *${list.length}* anime\n\n`
                  list.slice(0, 15).forEach((a, i) => {
                      txt += `*${i + 1}.* ${a.title}\n`
                  })
                  if (list.length > 15) txt += `\n> ...aur ${list.length - 15} baqi`
  
                  return sock.sendMessage(m.chat, { text: txt }, { quoted: m })
              } catch (e) {
                  m.reply(te(m.prefix, m.command, m.pushName))
              }
          }
  
          case 'reset': {
              const sent = loadSent()
              const count = sent.size
              saveSent(new Set())
              return m.reply(`✅ Reset! *${count}* episode delete kiya gaya se History.\n> Sab episode sakta hai Sent repeat.`)
          }
  
          case 'addgrup':
          case 'addgroup': {
              const rest = (typeof args === 'string' ? args : '').replace(/^(addgrup|addgroup)\s*/i, '').trim()
              let grupId = rest
  
              if (!grupId && m.isGroup) {
                  grupId = m.chat
              }
  
              if (!grupId || !grupId.includes('@g.us')) {
                  return m.reply(
                      `❌ ID group ghalat hai\n\n` +
                      `> Istemal karein di mein group, ya:\n` +
                      `> \`${m.prefix}autoanimewinbu addgrup 120363xxx@g.us\``
                  )
              }
  
              const groups = state.groups || []
              if (groups.includes(grupId)) {
                  return m.reply(`⚠️ Group ho chuka maujood hai di list target`)
              }
  
              groups.push(grupId)
              saveState({ ...state, groups })
              return m.reply(`✅ Group \`${grupId}\` shamil kiya gaya ke target\n> Total: *${groups.length}* group`)
          }
  
          case 'delgrup':
          case 'delgroup': {
              const rest = (typeof args === 'string' ? args : '').replace(/^(delgrup|delgroup)\s*/i, '').trim()
              let grupId = rest
  
              if (!grupId && m.isGroup) {
                  grupId = m.chat
              }
  
              const groups = state.groups || []
              const idx = groups.indexOf(grupId)
              if (idx === -1) {
                  return m.reply(`❌ Group nahi mila di list target`)
              }
  
              groups.splice(idx, 1)
              saveState({ ...state, groups })
              return m.reply(`✅ Group \`${grupId}\` delete kiya gaya se target\n> Remaining: *${groups.length}* group`)
          }
  
          case 'interval': {
              const rest = (typeof args === 'string' ? args : '').replace(/^interval\s*/i, '').trim()
              const mins = parseInt(rest)
              if (!mins || mins < 1 || mins > 60) {
                  return m.reply(`❌ Interval zaroori hai 1-60 minute\n\n> Misaal: \`${m.prefix}autoanimewinbu interval 10\``)
              }
  
              saveState({ ...state, interval: mins })
  
              if (isRunning()) {
                  stopAutoCheck()
                  startAutoCheck(sock, mins)
              }
  
              return m.reply(`✅ Interval tabdeel kiya gaya ke *${mins} minute*`)
          }
  
          default: {
              const running = isRunning()
              return sock.sendMessage(m.chat, {
                  text: `🎬 *ᴀᴜᴛᴏ ᴀɴɪᴍᴇ ᴡɪɴʙᴜ*\n\n` +
                      `> Status: *${running ? '🟢 ON' : '🔴 OFF'}*\n\n` +
                      `*ᴄᴏᴍᴍᴀɴᴅs:*\n` +
                      `> \`${m.prefix}aaw start\` — Shuru karein auto-check\n` +
                      `> \`${m.prefix}aaw stop\` — Stop karein\n` +
                      `> \`${m.prefix}aaw status\` — Dekhein status\n` +
                      `> \`${m.prefix}aaw check karein\` — Manual check abhi\n` +
                      `> \`${m.prefix}aaw list\` — List anime Latest\n` +
                      `> \`${m.prefix}aaw addgrup\` — Add karein group target\n` +
                      `> \`${m.prefix}aaw delgrup\` — Delete karein group target\n` +
                      `> \`${m.prefix}aaw interval 10\` — Tabdeel karein interval\n` +
                      `> \`${m.prefix}aaw reset\` — Reset History Sent`,
                  interactiveButtons: [
                      {
                          name: 'quick_reply',
                          buttonParamsJson: JSON.stringify({
                              display_text: running ? '🛑 Stop' : '▶️ Start',
                              id: `${m.prefix}autoanimewinbu ${running ? 'stop' : 'start'}`
                          })
                      },
                      {
                          name: 'quick_reply',
                          buttonParamsJson: JSON.stringify({
                              display_text: '📊 Status',
                              id: `${m.prefix}autoanimewinbu status`
                          })
                      }
                  ]
              }, { quoted: m })
          }
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
