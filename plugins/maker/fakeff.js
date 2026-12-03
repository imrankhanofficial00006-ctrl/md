// cr: Abdul MD
// maker/fakeff — ek file: metadata + code feature (gabungan se engine2/plugins/maker/fakeff.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fflobby"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature fflobby (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakeff", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeff.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const generateFF = __hmDef(require("fake-ff"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let [username, lobbyInput] = text ? text.split('|') : []
  
    if (!username && !text) {
      throw `*— FAKE FF LOBBY —*\n\n` +
            `❀ Format : *${usedPrefix + command} <naam|lobby>*\n` +
            `❀ Example : *${usedPrefix + command} Abdul MD | 3*\n` +
            `❀ Info : Options lobby Available se 1 - 30`
    }
  
    const name = username?.trim() || m.pushName || 'Ditzzx'
    const selectedLobby = lobbyInput ? parseInt(lobbyInput.trim()) : Math.floor(Math.random() * 30) + 1
  
    await m.react('🕒')
  
    try {
      const res = await generateFF({
        username: name,
        lobby: selectedLobby
      })
  
      if (!res || !res.result) {
        throw new Error('Nakaam me-render Fake FF Lobby.')
      }
  
      const originalPath = path.resolve(res.result)
  
      if (!fs.existsSync(originalPath)) {
        throw new Error('File nateeja render nahi mila.')
      }
  
      const tmpDir = path.resolve('./tmp')
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true })
  
      const fileName = path.basename(originalPath)
      const tmpPath = path.join(tmpDir, fileName)
  
      fs.renameSync(originalPath, tmpPath)
  
      const fakeFfDir = path.dirname(originalPath)
      if (fs.existsSync(fakeFfDir) && fs.readdirSync(fakeFfDir).length === 0) {
        fs.rmdirSync(fakeFfDir)
      }
  
      const buffer = fs.readFileSync(tmpPath)
  
      try {
        fs.unlinkSync(tmpPath)
      } catch (e) {}
  
      const caption = 
        `*— FAKE FF LOBBY —*\n\n` +
        `❀ Username : ${name}\n` +
        `❀ Lobby ID : #${selectedLobby}`
  
      await conn.sendMessage(
        m.chat,
        {
          image: buffer,
          caption: caption
        },
        { quoted: m }
      )
  
      await m.react('✅')
    } catch (e) {
      await m.react('❌')
      await m.reply(`❌ Error: ${e.message || e}`)
    }
  }
  
  handler.help = ['fakeff']
  handler.tags = ['maker']
  handler.command = /^(fakeff|fflobby)$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
