// cr: Abdul MD
// group/slowmode — ek file: metadata + code feature (gabungan se engine3/plugins/group/slowmode.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "slowmode",
  "command": [
    "slowmode",
    "slow",
    "setslowmode"
  ],
  "category": "group",
  "desc": "Slowmode Group — batasi Speed Message member",
  "usage": ".slowmode <on/off/onlycommand> [second]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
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
module.exports = __hm.plugin("group/slowmode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/slowmode.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'slowmode',
      alias: ['slow', 'setslowmode'],
      category: 'group',
      description: 'Slowmode group — batasi Speed paigham member',
      usage: '.slowmode <on/off/onlycommand> [second]',
      example: '.slowmode on 30',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const lastMessageTime = new Map()
  
  const PRESETS = {
      santai: 10,
      normal: 30,
      ketat: 60,
      superketat: 120,
      max: 300,
  }
  
  const MODES = {
      all: 'Tamam Message + command deleted',
      onlycommand: 'Command mein-silent, chat normal Fixed Road',
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const subCmd = args[0]?.toLowerCase()
      let groupData = db.getGroup(m.chat) || {}
  
      if (!subCmd || subCmd === 'status') {
          const sm = groupData.slowmode || {}
          const enabled = sm.enabled
          const delay = sm.delay || 30
          const mode = sm.mode || 'all'
          const presetList = Object.entries(PRESETS)
              .map(([name, sec]) => `  *.slowmode ${name}* — ${sec}s`)
              .join('\n')
  
          return m.reply(
              `🐢 *SLOWMODE*\n\n` +
              `Status: ${enabled ? `✅ ON (${delay}s)` : '❌ OFF'}\n` +
              `Mode: *${mode}*\n\n` +
              `*Penggunaan:*\n` +
              `*.slowmode on 30* — sab paigham + command\n` +
              `*.slowmode onlycommand 30* — command only\n` +
              `*.slowmode off* — off karein\n\n` +
              `*Preset:*\n${presetList}\n\n` +
              `*Mode:*\n` +
              `  *all* — delete karein sab paigham waqt delay\n` +
              ` *onlycommand* — silent command, chat freely\n\n` +
              `_Admin & owner nahi terpengaruh_`
          )
      }
  
      if (subCmd === 'off') {
          db.setGroup(m.chat, { ...groupData, slowmode: { enabled: false } })
          return m.reply(`✅ Slowmode *disabled*`)
      }
  
      let mode = 'all'
      let delay
      let delayArg
  
      if (subCmd === 'onlycommand' || subCmd === 'oc') {
          mode = 'onlycommand'
          delayArg = args[1]
      } else if (subCmd === 'on' || subCmd === 'set') {
          delayArg = args[1]
      } else if (PRESETS[subCmd]) {
          delay = PRESETS[subCmd]
          mode = args[1]?.toLowerCase() === 'onlycommand' || args[1]?.toLowerCase() === 'oc'
              ? 'onlycommand' : 'all'
      } else {
          delay = parseInt(subCmd)
          if (isNaN(delay)) {
              return m.reply(`❌ Istemal karein *.slowmode on 30* ya *.slowmode onlycommand 30*`)
          }
      }
  
      if (!delay) {
          if (delayArg && PRESETS[delayArg]) {
              delay = PRESETS[delayArg]
          } else {
              delay = parseInt(delayArg) || 30
          }
      }
  
      if (delay < 5 || delay > 600) {
          return m.reply(`❌ Delay zaroori hai darmiyan 5–600 second`)
      }
  
      db.setGroup(m.chat, {
          ...groupData,
          slowmode: { enabled: true, delay, mode }
      })
  
      const presetName = Object.entries(PRESETS).find(([, v]) => v === delay)?.[0]
      const label = presetName ? ` (${presetName})` : ''
      const modeDesc = MODES[mode]
  
      await m.reply(
          `✅ Slowmode *on*\n\n` +
          `Delay: *${delay} second*${label}\n` +
          `Mode: *${mode}*\n` +
          `${modeDesc}\n\n` +
          `_Admin & owner nahi terpengaruh_`
      )
  }
  
  function checkSlowmode(m, sock, db) {
      if (!m.isGroup) return false
  
      const groupData = db.getGroup(m.chat) || {}
      if (!groupData.slowmode?.enabled) return false
  
      const sm = groupData.slowmode
      const mode = sm.mode || 'all'
  
      if (mode === 'onlycommand' && !m.isCommand) return false
  
      const delay = sm.delay || 30
      const key = `${m.chat}_${m.sender}`
      const now = Date.now()
  
      const lastTime = lastMessageTime.get(key) || 0
      const timePassed = (now - lastTime) / 1000
  
      if (timePassed < delay) {
          return { remaining: Math.ceil(delay - timePassed), mode }
      }
  
      lastMessageTime.set(key, now)
  
      if (lastMessageTime.size > 5000) {
          const cutoff = now - 600_000
          for (const [k, v] of lastMessageTime) {
              if (v < cutoff) lastMessageTime.delete(k)
          }
      }
  
      return false
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "checkSlowmode", { enumerable: true, get: () => checkSlowmode });
  return __hmExports
})
