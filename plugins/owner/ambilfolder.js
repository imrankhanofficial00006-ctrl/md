// cr: Abdul MD
// owner/ambilfolder — ek file: metadata + code feature (gabungan se engine7/plugins/owner/ambilfolder.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ambilfolder",
  "command": [
    "ambilfolder",
    "ambifolde",
    "getfolder"
  ],
  "category": "owner",
  "desc": "Lein folder aur bhejein ke taur par zip",
  "usage": ".ambilfolder path/folder",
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
module.exports = __hm.plugin("owner/ambilfolder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ambilfolder.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const archiver = __hmDef(require("archiver"));
  const pluginConfig = {
      name: "ambilfolder",
      alias: ["ambifolde","getfolder"],
      category: "owner",
      description: "Lein folder aur bhejein ke taur par zip",
      usage: ".ambilfolder path/folder",
      example: ".ambilfolder plugins/fun",
      isOwner: true,
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
  
      const folderPath = m.args?.[0]
  
      if (!folderPath) {
          return m.reply(
  `╭━━〔 💖 Abdul MD FOLDER GETTER 〕━━⬣
 ┃
 ┃ Istemal karein:
 ┃ .ambilfolder path/folder
 ┃
 ┃ Misaal:
 ┃ .ambilfolder plugins/fun
  ╰━━━━━━━━━━━━━━━━⬣`)
      }
  
      try {
  
          const baseDir = process.cwd()
          const fullPath = path.join(baseDir, folderPath)
  
          if (!fullPath.startsWith(baseDir)) {
              return m.reply("❌ Access rejected 🗿")
          }
  
          if (!fs.existsSync(fullPath)) {
              return m.reply("❌ Folder nahi mila")
          }
  
          const zipName = `backup_${Date.now()}.zip`
          const zipPath = path.join(baseDir, zipName)
  
          const output = fs.createWriteStream(zipPath)
          const archive = archiver('zip', { zlib: { level: 9 } })
  
          output.on('close', async () => {
  
              await sock.sendMessage(m.chat, {
                  document: fs.readFileSync(zipPath),
                  mimetype: 'application/zip',
                  fileName: zipName
              }, { quoted: m })
  
              fs.unlinkSync(zipPath) // delete karein baad bhejein
          })
  
          archive.pipe(output)
          archive.directory(fullPath, false)
          archive.finalize()
  
          m.react("📦")
  
      } catch (e) {
  
          console.log(e)
  
          m.react("❌")
  
          m.reply(
  `╭━━〔 ❌ ERROR 〕━━⬣
  ┃
  ┃ ${e.message}
  ╰━━━━━━━━━━━━━━━━⬣`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
