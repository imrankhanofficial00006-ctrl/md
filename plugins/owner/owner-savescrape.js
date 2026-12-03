// cr: Abdul MD
// owner/owner-savescrape — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-savescrape.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "savescrape"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature savescrape (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-savescrape", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-savescrape.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { "promises": fs } = require("fs");
  const syntaxError = __hmDef(require("syntax-error"));
  const path = __hmDef(require("path"));
  
  const dir = './lib/scrape'
  
  let handler = async (m, { text, __dirname }) => {
  if (!text) throw 'Name file?\nExample:\n.savescrape y2mate'
  
  if (!m.quoted) throw 'Reply code scrape'
  
  const code = m.quoted.text
  if (!code) throw 'Code nahi terbaca'
  
  const filename = text.replace(/[^a-z0-9]/gi, '').toLowerCase() + '.js'
  const filepath = path.join(dir, filename)
  
  await fs.mkdir(dir, { recursive: true })
  
  const error = syntaxError(code, filename, {
  sourceType: 'module',
  allowAwaitOutsideFunction: true
  })
  
  if (error) throw error
  
  await fs.writeFile(filepath, code)
  
  m.reply(`✅ Scraper saved!
  
  📁 ${filepath}
  
  Import:
  import { ${filename.replace('.js','')} } from '../../lib/scrape/${filename}'
  `)
  }
  
  handler.help = ['savescrape']
  handler.tags = ['owner']
  handler.command = /^savescrape$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
