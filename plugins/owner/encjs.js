// cr: Abdul MD
// owner/encjs — ek file: metadata + code feature (gabungan se engine2/plugins/owner/encjs.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "encjs"
  ],
  "category": "owner",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature encjs (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/encjs", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/encjs.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs/promises"));
  const os = __hmDef(require("os"));
  const path = __hmDef(require("path"));
  const { exec } = require("child_process");
  const { promisify } = require("util");
  
  const pexec = promisify(exec)
  
  let handler = async (m, { conn }) => {
    let q = m.quoted
  
    if (!q) {
      return m.reply('Reply file .js jo chahte hain di-obfuscate')
    }
  
    let fileName = q.fileName || q.msg?.fileName || ''
  
    if (!fileName.endsWith('.js')) {
      return m.reply('Reply file .js jo valid')
    }
  
    let buffer = await q.download()
  
    let tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'obf-'))
    let input = path.join(tmpDir, fileName)
    let output = path.join(tmpDir, `enc-${fileName}`)
  
    try {
      await fs.writeFile(input, buffer)
  
      await pexec(
        `npx javascript-obfuscator "${input}" ` +
        `--output "${output}" ` +
        `--compact true ` +
        `--string-array true ` +
        `--string-array-encoding rc4 ` +
        `--string-array-threshold 1 ` +
        `--self-defending true`
      )
  
      let result = await fs.readFile(output)
  
      await conn.sendMessage(m.chat, {
        document: result,
        fileName,
        mimetype: 'application/javascript'
      }, { quoted: m })
  
    } catch (e) {
      console.error(e)
      m.reply(`Error:\n${e.message}`)
    } finally {
      await fs.rm(tmpDir, {
        recursive: true,
        force: true
      }).catch(() => {})
    }
  }
  
  handler.help = ['encjs']
  handler.tags = ['tools']
  handler.command = /^encjs$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
