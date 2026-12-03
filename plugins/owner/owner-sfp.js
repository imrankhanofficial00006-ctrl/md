// cr: Abdul MD
// owner/owner-sfp — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-sfp.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sfp"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sfp (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-sfp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-sfp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmUrl = require('url').pathToFileURL(__filename).href;
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { fileURLToPath } = require("url");
  
  
  
  
  // Root folder plugins
  const PLUGINS_DIR = path.resolve(__dirname, '..')
  
  function normalizePath(input) {
      return input
          .trim()
          .replace(/\\/g, '/')
          .replace(/^\.?\//, '')
          .replace(/^plugins\//i, '')
  }
  
  function isInsidePlugins(target) {
      return (
          target === PLUGINS_DIR ||
          target.startsWith(PLUGINS_DIR + path.sep)
      )
  }
  
  // Scan sab file JS di plugins + subfolder
  function findPlugin(filename) {
      let found = null
  
      function scan(folder) {
          if (found) return
  
          let entries
  
          try {
              entries = fs.readdirSync(folder, {
                  withFileTypes: true
              })
          } catch {
              return
          }
  
          for (const entry of entries) {
              if (found) break
  
              const fullPath = path.join(folder, entry.name)
  
              if (entry.isDirectory()) {
                  scan(fullPath)
                  continue
              }
  
              if (
                  entry.isFile() &&
                  entry.name.toLowerCase() === filename.toLowerCase()
              ) {
                  found = fullPath
              }
          }
      }
  
      scan(PLUGINS_DIR)
  
      return found
  }
  
  // Lein category se fill karein plugin
  function detectCategory(code) {
      /*
 * Example:
 *
 * handler.tags = ['tools']
 * handler.tags = ['ai']
 * handler.tags = ['downloader']
 *
 * ya:
 * handler.tags = ['tools', 'owner']
 */
  
      const match = code.match(
          /handler\.tags\s*=\s*\[([\s\S]*?)\]/
      )
  
      if (!match) return null
  
      const content = match[1]
  
      const tags = [
          ...content.matchAll(
              /['"`]([^'"`]+)['"`]/g
          )
      ].map(v => v[1].trim())
  
      if (!tags.length) return null
  
      // Lein tag pehla ke taur par category bunyadi
      const category = tags[0]
  
      // Clean karein Character ajeeb
      const clean = category
          .replace(/[<>:"|?*]/g, '')
          .replace(/\.\./g, '')
          .replace(/^[/\\]+|[/\\]+$/g, '')
          .trim()
  
      return clean || null
  }
  
  let handler = async (m, { text, usedPrefix, command }) => {
      if (!text) {
          throw `uhm.. teksnya kahan?
 
 Usage:
 ${usedPrefix + command} <nama-plugin>
 
 example:
 ${usedPrefix + command} test
  ${usedPrefix + command} tools/test
  ${usedPrefix + command} ai/autogpt`
      }
  
      if (!m.quoted?.text) {
          throw 'reply karein paigham nya!'
      }
  
      const code = m.quoted.text
  
      let pluginPath = normalizePath(text)
  
      // Make sure karein ekstensi .js
      if (!pluginPath.toLowerCase().endsWith('.js')) {
          pluginPath += '.js'
      }
  
      /*
 * =========================================================
 * MODE 1
 * Input ho chuka use karta hai category
 *
 * misaal:
 * sfp tools/test
 * sfp ai/autogpt
 * =========================================================
 */
  
      const hasCategory = pluginPath.includes('/')
  
      let fullPath
      let mode
  
      if (hasCategory) {
          fullPath = path.resolve(
              PLUGINS_DIR,
              pluginPath
          )
  
          mode = 'manual'
      } else {
          /*
 * =====================================================
 * MODE 2
 * Input sirf naam plugin
 *
 * misaal:
 * sfp test
 *
 * Scan sab subfolder pehle
 * =====================================================
 */
  
          const existing = findPlugin(pluginPath)
  
          if (existing) {
              fullPath = existing
              mode = 'existing'
          } else {
              /*
               * =================================================
               * Plugin abhi nahi maujood hai.
               *
               * Deteksi category se:
               *
               * handler.tags = ['tools']
               * handler.tags = ['ai']
               * =================================================
               */
  
              const category = detectCategory(code)
  
              if (category) {
                  fullPath = path.resolve(
                      PLUGINS_DIR,
                      category,
                      pluginPath
                  )
  
                  mode = 'auto-category'
              } else {
                  /*
 * Nahi maujood hai handler.tags
 * Save karein seedha mein plugins/
 */
                  fullPath = path.resolve(
                      PLUGINS_DIR,
                      pluginPath
                  )
  
                  mode = 'root'
              }
          }
      }
  
      /*
       * =========================================================
       * SECURITY CHECK
       * =========================================================
       */
  
      if (!isInsidePlugins(fullPath)) {
          throw 'path plugin ghalat hai!'
      }
  
      /*
 * =========================================================
 * Make sure karein sirf JS
 * =========================================================
 */
  
      if (!fullPath.toLowerCase().endsWith('.js')) {
          throw 'file plugin zaroori hai berekstensi .js!'
      }
  
      /*
 * =========================================================
 * Banayein folder automatic
 * =========================================================
 */
  
      const folder = path.dirname(fullPath)
  
      if (!fs.existsSync(folder)) {
          fs.mkdirSync(folder, {
              recursive: true
          })
      }
  
      /*
       * =========================================================
       * Save karein plugin
       * =========================================================
       */
  
      fs.writeFileSync(
          fullPath,
          code,
          'utf8'
      )
  
      /*
       * =========================================================
       * Path relatif
       * =========================================================
       */
  
      const relativePath = path
          .relative(
              path.resolve('.'),
              fullPath
          )
          .replace(/\\/g, '/')
  
      /*
       * =========================================================
       * Status
       * =========================================================
       */
  
      let status
  
      switch (mode) {
          case 'manual':
              status = '📂 Category manual'
              break
  
          case 'existing':
              status = '🔎 Plugin mila automatic'
              break
  
          case 'auto-category':
              status = '🤖 Category Detected automatic'
              break
  
          case 'root':
              status = '📁 Nahi maujood hai category, dakhil hon root'
              break
  
          default:
              status = '✅ Plugin Saved'
      }
  
      await m.reply(`╭─「 SFP 」─
  │
  │ ${status}
  │
  │ 📦 Plugin:
  │ ${path.basename(fullPath)}
  │
  │ 📁 Path:
  │ ${relativePath}
 │
 ╰──────────────
 
 ✅ Plugin Success! Save ho gaya!`)
  }
  
  handler.help = ['sfp <text>']
  handler.tags = ['owner']
  handler.command = /^sfp$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
