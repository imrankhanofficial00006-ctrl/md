// cr: Abdul MD
// owner/faketyping — ek file: metadata + code feature (gabungan se engine8/plugins/owner/faketyping.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "faketyping",
  "command": [
    "faketyping",
    "faketype",
    "ftyping"
  ],
  "category": "owner",
  "desc": "Fake typing automatic mein tamam Group (shamil hon Active waqt AFK)",
  "usage": ".faketyping <on/off/status>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/faketyping", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/faketyping.js'
  const __hmExports = {};
  const state = global.fakeTypingState || (global.fakeTypingState = {
      active: false,
      source: null,
      phase: 'idle',
      phaseUntil: 0,
      since: 0,
      token: 0,
      sock: null,
      groups: []
  })
  
  const pluginConfig = {
      name: 'faketyping',
      alias: ['faketype', 'ftyping'],
      category: 'owner',
      description: 'Fake typing automatic mein sab group (shamil hon on waqt AFK)',
      usage: '.faketyping <on/off/status>',
      example: '.faketyping on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const TYPING_MS = [3 * 60 * 1000, 4 * 60 * 1000]
  const PAUSE_MS = [2 * 60 * 1000, 3 * 60 * 1000]
  const REFRESH_MS = 8000
  const GAP_MS = [150, 350]
  
  const rand = (min, max) => Math.floor(min + Math.random() * (max - min))
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  
  function formatMs(ms) {
      const s = Math.max(0, Math.round(ms / 1000))
      const m = Math.floor(s / 60)
      return m > 0 ? `${m}m ${s % 60}s` : `${s}s`
  }
  
  async function refreshGroups() {
      try {
          const all = await state.sock.groupFetchAllParticipating()
          state.groups = Object.keys(all || {})
      } catch { }
  }
  
  async function sendPresenceAll(type, keepGoing) {
      for (const jid of [...state.groups]) {
          if (!keepGoing()) return
          try {
              await state.sock.sendPresenceUpdate(type, jid)
          } catch { }
          await sleep(rand(GAP_MS[0], GAP_MS[1]))
      }
  }
  
  async function runLoop(token) {
      const alive = () => state.active && state.token === token
  
      while (alive()) {
          await refreshGroups()
  
          state.phase = 'typing'
          const typingEnd = Date.now() + rand(TYPING_MS[0], TYPING_MS[1])
          state.phaseUntil = typingEnd
          while (alive() && Date.now() < typingEnd) {
              const t0 = Date.now()
              await sendPresenceAll('composing', alive)
              const took = Date.now() - t0
              if (took < REFRESH_MS) await sleep(REFRESH_MS - took)
          }
          if (!alive()) break
          await sendPresenceAll('paused', alive)
  
          state.phase = 'pause'
          const pauseEnd = Date.now() + rand(PAUSE_MS[0], PAUSE_MS[1])
          state.phaseUntil = pauseEnd
          while (alive() && Date.now() < pauseEnd) await sleep(1000)
      }
  }
  
  function startFakeTyping(sock, source = 'manual') {
      state.sock = sock
      if (state.active) {
          if (source === 'manual') state.source = 'manual'
          return false
      }
      state.active = true
      state.source = source
      state.since = Date.now()
      state.token += 1
      runLoop(state.token).catch(() => { })
      return true
  }
  
  function stopFakeTyping(source = null) {
      if (!state.active) return false
      if (source && state.source !== source) return false
      state.active = false
      state.token += 1
      state.phase = 'idle'
      const sock = state.sock
      if (sock) {
          sendPresenceAll('paused', () => true).catch(() => { })
      }
      return true
  }
  
  function isFakeTypingActive() {
      return state.active
  }
  
  function touchFakeTypingSock(sock) {
      if (sock) state.sock = sock
  }
  
  async function handler(m, { sock }) {
      if (!m.fromMe) {
          return m.reply(`Hah? Sirf number khud jo sakta hai.`)
      }
  
      const arg = (m.args?.[0] || 'status').toLowerCase()
  
      if (arg === 'on') {
          const started = startFakeTyping(sock, 'manual')
          await m.react('⌨️')
          return m.reply(
              `⌨️ *Fake Typing ${started ? 'Road' : 'Ho chuka Road'}*\n\n` +
              `> Ngetik 3-4 minute, lagatar rehat 2-3 minute. Waise lagatar.\n` +
              `> Chahte hain matiin? Rehta hai \`${m.prefix}faketyping off\`.`
          )
      }
  
      if (arg === 'off') {
          const stopped = stopFakeTyping()
          const afkStorage = global.afkStorage
          const afkWasOn = !!afkStorage?.has(m.sender)
          if (afkWasOn) afkStorage.delete(m.sender)
          await m.react(stopped || afkWasOn ? '✅' : '❕')
          if (!stopped && !afkWasOn) return m.reply(`Waqai dobara ga Road kyun fake typing-.`)
          return m.reply(
              `✅ *Fake Typing Dimatiin*\n\n` +
              `> Fake typing: ${stopped ? 'off' : 'ho chuka off'}\n` +
              `> AFK: ${afkWasOn ? 'shamil hon off' : 'waqai ga Active'}`
          )
      }
  
      if (!state.active) {
          return m.reply(
              `⌨️ *Fake Typing*\n\n` +
              `> Status: off\n` +
              `> Aktifin use \`${m.prefix}faketyping on\` ya \`${m.prefix}afk\`.`
          )
      }
  
      const phaseName = state.phase === 'typing' ? 'dobara ngetik' : 'dobara rest'
      return m.reply(
          `⌨️ *Fake Typing*\n\n` +
          `> Status: on (${state.source === 'afk' ? 'Effect AFK' : 'manual'})\n` +
          `> Condition: ${phaseName} (sisa ${formatMs(state.phaseUntil - Date.now())})\n` +
          `> Total group: ${state.groups.length}\n` +
          `> Road jab se: ${formatMs(Date.now() - state.since)} phir`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "startFakeTyping", { enumerable: true, get: () => startFakeTyping });
  Object.defineProperty(__hmExports, "stopFakeTyping", { enumerable: true, get: () => stopFakeTyping });
  Object.defineProperty(__hmExports, "isFakeTypingActive", { enumerable: true, get: () => isFakeTypingActive });
  Object.defineProperty(__hmExports, "touchFakeTypingSock", { enumerable: true, get: () => touchFakeTypingSock });
  return __hmExports
})
