// cr: Abdul MD
// anime/animenotif — ek file: metadata + code feature (gabungan se engine2/plugins/anime/animenotif.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "animenotif"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature animenotif (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/animenotif", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/animenotif.js'
  const __hmExports = {};
  /*
   * Abdul MD — ALQANIME AUTO NOTIF
   * Source: https://alqanime.net/
   * Check: 15 minutes
   */
  
  const { getLatest } = require("../../lib/ext/lib/scrape/animenotif.js");
  
  const INTERVAL = 15 * 60 * 1000
  const MAX_NOTIF = 5
  
  let lastCheck = 0
  let checking = false
  
  // ============================================================
  // DATABASE
  // ============================================================
  
  function getDB() {
    if (!global.db)
      global.db = {}
  
    if (!global.db.data)
      global.db.data = {}
  
    if (!global.db.data.animeNotif)
      global.db.data.animeNotif = {}
  
    const db = global.db.data.animeNotif
  
    if (!Array.isArray(db.known))
      db.known = []
  
    if (typeof db.initialized !== 'boolean')
      db.initialized = false
  
    return db
  }
  
  function getChat(chat) {
    if (!global.db.data.chats)
      global.db.data.chats = {}
  
    if (!global.db.data.chats[chat])
      global.db.data.chats[chat] = {}
  
    return global.db.data.chats[chat]
  }
  
  // ============================================================
  // REQUEST
  // ============================================================
  
  async function sendNotif(conn, chat, list) {
    if (!list.length)
      return
  
    let text = `╭━━━〔 *ANIME UPDATE* 〕━━━╮\n`
    text += `┃ ✨ *Rilisan naya Alqanime!*\n`
    text += `╰━━━━━━━━━━━━━━━━━━━━━━╯\n\n`
  
    for (let i = 0; i < list.length; i++) {
      const anime = list[i]
  
      text += `*${i + 1}. ${anime.title}*\n`
      text += `🔗 ${anime.url}\n`
  
      if (i < list.length - 1)
        text += '\n'
    }
  
    text += `\n> ❀ Abdul MD ᴍᴅ ❀`
  
    await conn.sendMessage(chat, {
      text
    })
  }
  
  // ============================================================
  // CHECK
  // ============================================================
  
  async function checkAnime(conn) {
    if (checking)
      return
  
    checking = true
  
    try {
      const db = getDB()
  
      const latest = await getLatest()
  
      if (!latest.length) {
        console.log('[ANIME NOTIF] Nahi find kiya rilisan.')
        checking = false
        return
      }
  
      const urls = latest.map(v => v.url)
  
      /*
 * FIRST RUN
 *
 * Mat seedha spam tamam anime jo pehle se maujood hai.
 */
      if (!db.initialized) {
        db.known = urls
        db.initialized = true
  
        console.log(
          `[ANIME NOTIF] Initial sync: ${latest.length} anime`
        )
  
        checking = false
        return
      }
  
      const known = Array.isArray(db.known)
        ? db.known
        : []
  
      /*
 * Search karein jo abhi nahi kabhi known.
 */
      const newAnime = latest.filter(item => {
        return !known.includes(item.url)
      })
  
      /*
       * Update database.
       */
      db.known = [
        ...urls,
        ...known
      ]
  
      db.known = [
        ...new Set(db.known)
      ].slice(0, 200)
  
      if (!newAnime.length) {
        console.log('[ANIME NOTIF] Nahi maujood hai anime naya.')
        checking = false
        return
      }
  
      console.log(
        `[ANIME NOTIF] Anime naya: ${newAnime.length}`
      )
  
      /*
 * Lein chat jo enabling notif.
 */
      const chats = global.db.data.chats || {}
  
      const targets = Object.keys(chats).filter(chat => {
        return chats[chat] &&
          chats[chat].animeNotif === true
      })
  
      if (!targets.length) {
        checking = false
        return
      }
  
      /*
 * Mat spam.
 * Max 5 rilisan mein ek Message.
 */
      const sendList = newAnime.slice(0, MAX_NOTIF)
  
      for (const chat of targets) {
        try {
          await sendNotif(
            conn,
            chat,
            sendList
          )
        } catch (e) {
          console.error(
            '[ANIME NOTIF] Send error:',
            e?.message || e
          )
        }
      }
  
    } catch (e) {
      console.error(
        '[ANIME NOTIF] Check error:',
        e?.message || e
      )
    }
  
    checking = false
  }
  
  // ============================================================
  // TIMER
  // ============================================================
  
  function startWatcher(conn) {
    if (global.__haimiyaAnimeWatcher)
      return
  
    global.__haimiyaAnimeWatcher = true
  
    console.log(
      '[ANIME NOTIF] Watcher on — interval 15 minute.'
    )
  
    /*
 * Thora intezar karein ke baad bot Alive.
 */
    setTimeout(() => {
      checkAnime(conn)
    }, 15000)
  
    setInterval(() => {
      checkAnime(conn)
    }, INTERVAL)
  }
  
  // ============================================================
  // COMMAND
  // ============================================================
  
  let handler = async (m, { conn, command, args, usedPrefix }) => {
  
    /*
 * Run karein watcher jab plugin pehli baar dipanggil.
 */
    startWatcher(conn)
  
    const chat = getChat(m.chat)
  
    const action = (
      args?.[0] ||
      'status'
    ).toLowerCase()
  
    // ==========================================================
    // ON
    // ==========================================================
  
    if (action === 'on') {
  
      if (chat.animeNotif === true) {
        return m.reply(
          '⚠️ Anime notif ho chuka on chat mein ye.'
        )
      }
  
      /*
 * Make sure karein database ho chuka sinkron
 * pehle enabling.
 *
 * Toh anime purana nahi dianggap naya.
 */
      try {
        const db = getDB()
  
        if (!db.initialized) {
          const latest = await getLatest()
  
          db.known = latest.map(v => v.url)
          db.initialized = true
  
          console.log(
            `[ANIME NOTIF] Initial sync: ${latest.length}`
          )
        }
      } catch (e) {
        console.error(
          '[ANIME NOTIF] Initial sync error:',
          e?.message || e
        )
      }
  
      chat.animeNotif = true
  
      return m.reply(
        `╭━━━〔 *ANIME NOTIF* 〕━━━╮\n` +
        `┃ ✅ Status : *On*\n` +
        `┃ ⏱️ Check : *15 minute*\n` +
        `┃ 📦 Max : *${MAX_NOTIF} anime/paigham*\n` +
        `┃ 🔕 Anti spam : *ON*\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━━╯`
      )
    }
  
    // ==========================================================
    // OFF
    // ==========================================================
  
    if (action === 'off') {
  
      chat.animeNotif = false
  
      return m.reply(
        `╭━━━〔 *ANIME NOTIF* 〕━━━╮\n` +
        `┃ ❌ Status : *Off*\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━━╯`
      )
    }
  
    // ==========================================================
    // STATUS
    // ==========================================================
  
    if (action === 'status') {
  
      const db = getDB()
  
      const status =
        chat.animeNotif === true
          ? 'ACTIVE 🟢'
          : 'INACTIVE 🔴'
  
      return m.reply(
        `╭━━━〔 *ANIME NOTIF* 〕━━━╮\n` +
        `┃ Status : ${status}\n` +
        `┃ Interval : 15 minute\n` +
        `┃ Max notif : ${MAX_NOTIF}\n` +
        `┃ Known : ${db.known.length}\n` +
        `┃ Watcher : ${global.__haimiyaAnimeWatcher ? 'ON 🟢' : 'OFF 🔴'}\n` +
        `╰━━━━━━━━━━━━━━━━━━━━━━╯`
      )
    }
  
    // ==========================================================
    // TEST
    // ==========================================================
  
    if (action === 'test') {
  
      try {
        const latest = await getLatest()
  
        if (!latest.length) {
          return m.reply(
            '❌ Alqanime nahi returning data rilisan.'
          )
        }
  
        const list = latest.slice(0, 3)
  
        await sendNotif(
          conn,
          m.chat,
          list
        )
  
        return
      } catch (e) {
        return m.reply(
          `❌ Test nakaam:\n${e?.message || e}`
        )
      }
    }
  
    return m.reply(
      `*ANIME NOTIF*\n\n` +
      `${usedPrefix}animenotif on\n` +
      `${usedPrefix}animenotif off\n` +
      `${usedPrefix}animenotif status\n` +
      `${usedPrefix}animenotif test`
    )
  }
  
  handler.help = [
    'animenotif on',
    'animenotif off',
    'animenotif status',
    'animenotif test'
  ]
  
  handler.tags = ['anime']
  
  handler.command = /^animenotif$/i
  
  const __hmDefault = handler
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
