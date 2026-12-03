// cr: Abdul MD
// owner/owner-gp — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-gp.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "gp"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature gp (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-gp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-gp.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { AIRich } = require("../../lib/MessageBuilder.js");
  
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
    // EXACT PATH
    // gp info/main-menu
    // ==========================================
  
    const exact = plugins.find(plugin => {
      const relative = plugin.relative
        .replace(/\.js$/i, '')
        .toLowerCase()
  
      return relative === cleanTarget
    })
  
    if (exact) return exact
  
    // ==========================================
    // AUTO DETECT Naam FILE
    // gp main-menu
    // ==========================================
  
    const sameName = plugins.filter(
      plugin =>
        plugin.nameLower === cleanTarget
    )
  
    if (!sameName.length) {
      return null
    }
  
    // Prioritaskan file jo seedha
    // maujood hai mein plugins/
    const rootPlugin = sameName.find(
      plugin =>
        !plugin.relative.includes('/')
    )
  
    if (rootPlugin) {
      return rootPlugin
    }
  
    return sameName[0]
  }
  
  let handler = async (
    m,
    {
      conn,
      isROwner,
      usedPrefix,
      command,
      text
    }
  ) => {
    if (!isROwner) return
  
    if (!text) {
      throw (
        `uhm.. where the text?\n\n` +
        `example:\n` +
        `${usedPrefix + command} main-menu\n\n` +
        `atau:\n` +
        `${usedPrefix + command} info/main-menu`
      )
    }
  
    await m.reply(global.wait)
  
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
      text
    )
  
    // ==========================================
    // NOT FOUND
    // ==========================================
  
    if (!plugin) {
      const allPlugins = getAllPlugins(
        pluginsRoot
      )
  
      const rich = new AIRich(conn)
  
      rich.addText(
        `❌ *PLUGIN NOT FOUND!*\n\n` +
        `🔎 Talash: ${text}\n\n` +
        `📂 Plugin Available:`
      )
  
      rich.addCode(
        'text',
        allPlugins
          .map(v => v.relative)
          .join('\n')
      )
  
      return rich.send(
        m.chat,
        { quoted: m }
      )
    }
  
    // ==========================================
    // READ SOURCE
    // ==========================================
  
    let source
  
    try {
      source = fs.readFileSync(
        plugin.file,
        'utf8'
      )
    } catch (e) {
      return m.reply(
        `❌ Nakaam read karta hai plugin:\n${e.message}`
      )
    }
  
    if (!source.trim()) {
      return m.reply(
        `⚠️ Plugin khali!\n\n` +
        `📄 plugins/${plugin.relative}`
      )
    }
  
    // ==========================================
    // CATEGORY
    // ==========================================
  
    const category = plugin.relative.includes('/')
      ? plugin.relative.split('/')[0]
      : 'root'
  
    // ==========================================
    // AIRICH
    // ==========================================
  
    const rich = new AIRich(conn)
  
    rich.addText(
      `📦 *PLUGIN SOURCE*\n\n` +
      `📄 File : plugins/${plugin.relative}\n` +
      `📁 Category : ${category}\n` +
      `📦 Type : JavaScript (ESM)\n` +
      `🔎 Talash : ${text}\n\n` +
      `Source code:`,
      {
        id: 'info'
      }
    )
  
    rich.addCode(
      'javascript',
      source.trim(),
      {
        insertAt: 'info',
        id: 'source'
      }
    )
  
    rich.addSuggest([
      'gp main-menu',
      'dfp main-menu'
    ])
  
    await rich.send(
      m.chat,
      { quoted: m }
    )
  }
  
  handler.help = [
    'getplugin <nama>',
    'gp <nama>'
  ]
  
  handler.tags = ['owner']
  
  handler.command = /^(getplugin|gp)$/i
  
  handler.rowner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
