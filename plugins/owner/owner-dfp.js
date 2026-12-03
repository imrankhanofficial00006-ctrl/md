// cr: Abdul MD
// owner/owner-dfp — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-dfp.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "dfp"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature dfp (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-dfp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-dfp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  function getAllPlugins(root) {
    const results = []
  
    function scan(folder) {
      let files
  
      try {
        files = fs.readdirSync(folder, {
          withFileTypes: true
        })
      } catch {
        return
      }
  
      for (const entry of files) {
        const fullPath = path.join(folder, entry.name)
  
        if (entry.isDirectory()) {
          scan(fullPath)
          continue
        }
  
        if (!entry.isFile()) continue
        if (!entry.name.endsWith('.js')) continue
  
        const relative = path
          .relative(root, fullPath)
          .split(path.sep)
          .join('/')
  
        results.push({
          file: fullPath,
          relative,
          name: entry.name.replace(/\.js$/i, ''),
          nameLower: entry.name
            .replace(/\.js$/i, '')
            .toLowerCase()
        })
      }
    }
  
    scan(root)
  
    return results
  }
  
  function findPlugin(root, target) {
    const plugins = getAllPlugins(root)
  
    const cleanTarget = target
      .trim()
      .replace(/\\/g, '/')
      .replace(/^\/+/, '')
      .replace(/^\.\/+/, '')
      .replace(/\.js$/i, '')
      .toLowerCase()
  
    // ==========================================
    // 1. EXACT PATH
    // misaal: info/main-menu
    // ==========================================
  
    let found = plugins.find(plugin => {
      const relative = plugin.relative
        .replace(/\.js$/i, '')
        .toLowerCase()
  
      return relative === cleanTarget
    })
  
    if (found) return found
  
    // ==========================================
    // 2. Naam FILE SIRF
    // misaal: main-menu
    // ==========================================
  
    const sameName = plugins.filter(
      plugin =>
        plugin.nameLower === cleanTarget
    )
  
    if (!sameName.length) {
      return null
    }
  
    // ==========================================
    // 3. PRIORITASKAN ROOT
    // ==========================================
  
    const rootPlugin = sameName.find(
      plugin =>
        !plugin.relative.includes('/')
    )
  
    if (rootPlugin) {
      return rootPlugin
    }
  
    // Agar maujood hai duplicate di subfolder,
    // lein jo pehla mila
    return sameName[0]
  }
  
  let handler = async (m, { usedPrefix, args }) => {
    const target = String(
      args?.[0] || ''
    )
      .trim()
      .replace(/\\/g, '/')
      .replace(/^\/+/, '')
      .replace(/^\.\/+/, '')
  
    if (!target) {
      throw (
        `uhm.. where the text?\n\n` +
        `example:\n` +
        `${usedPrefix}dfp main-menu\n\n` +
        `atau:\n` +
        `${usedPrefix}dfp info/main-menu`
      )
    }
  
    const pluginsRoot = path.resolve(
      process.cwd(),
      'plugins'
    )
  
    if (!fs.existsSync(pluginsRoot)) {
      return m.reply(
        '❌ Folder plugins nahi mila!'
      )
    }
  
    // ==========================================
    // AUTO DETECT
    // ==========================================
  
    const plugin = findPlugin(
      pluginsRoot,
      target
    )
  
    // ==========================================
    // NOT FOUND
    // ==========================================
  
    if (!plugin) {
      const allPlugins = getAllPlugins(
        pluginsRoot
      )
  
      return m.reply(
        `*🗃️ PLUGIN NOT FOUND!*\n` +
        `==================================\n\n` +
        `🔎 Talash : ${target}\n\n` +
        `📂 Plugin Available:\n\n` +
        allPlugins
          .map(v => `• ${v.relative}`)
          .join('\n')
      )
    }
  
    // ==========================================
    // DELETE FILE
    // ==========================================
  
    try {
      fs.unlinkSync(plugin.file)
  
      // Delete karein se global.plugins agar
      // loader abhi bhi save kar raha hai path wo
      const possibleKeys = [
        plugin.relative,
        plugin.relative.replace(/\\/g, '/'),
        plugin.relative.startsWith('./')
          ? plugin.relative
          : `./${plugin.relative}`
      ]
  
      for (const key of possibleKeys) {
        delete global.plugins[key]
      }
  
      await m.reply(
        `✅ *Kamyab delete kar raha plugin!*\n\n` +
        `📄 File : plugins/${plugin.relative}\n` +
        `📁 Path : ${plugin.relative}`
      )
  
    } catch (e) {
      throw `Nakaam delete kar raha plugin: ${e.message}`
    }
  }
  
  handler.help = [
    'dfp <nama-plugin>'
  ]
  
  handler.tags = ['owner']
  
  handler.command = /^dfp$/i
  
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
