// cr: Abdul MD
// tools/esmtocjs — ek file: metadata + code feature (gabungan se engine3/plugins/tools/esmtocjs.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "esmtocjs",
  "command": [
    "esmtocjs",
    "esm2cjs",
    "esmconvert"
  ],
  "category": "tools",
  "desc": "Convert ESM (ES Modules) ke CommonJS",
  "usage": ".esmtocjs <reply kode>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/esmtocjs", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/esmtocjs.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  const pluginConfig = {
      name: 'esmtocjs',
      alias: ['esm2cjs', 'esmconvert'],
      category: 'tools',
      description: 'Convert ESM (ES Modules) ke CommonJS',
      usage: '.esmtocjs <reply kode>',
      example: '.esmtocjs',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  function convertEsmToCjs(code) {
      let result = code
      const exportedItems = []
      let hasDefaultExport = false
      let defaultExportValue = null
  
      result = result.replace(/import\s+(\w+)\s*,\s*\{\s*([^}]+)\s*\}\s*from\s+['"]([^'"]+)['"]\s*;?/g, (m, def, named, path) => {
          const items = named.split(',').map(i => i.trim()).join(', ')
          return `const ${def} = require('${path}')\nconst { ${items} } = require('${path}')`
      })
  
      result = result.replace(/import\s+(\w+)\s+from\s+['"]([^'"]+)['"]\s*;?/g, (m, name, path) => {
          return `const ${name} = require('${path}')`
      })
  
      result = result.replace(/import\s*\{\s*([^}]+)\s*\}\s*from\s+['"]([^'"]+)['"]\s*;?/g, (m, imports, path) => {
          const items = imports.split(',').map(i => {
              const parts = i.trim().split(/\s+as\s+/)
              if (parts.length === 2) return `${parts[0]}: ${parts[1]}`
              return parts[0]
          })
          return `const { ${items.join(', ')} } = require('${path}')`
      })
  
      result = result.replace(/import\s*\*\s*as\s+(\w+)\s+from\s+['"]([^'"]+)['"]\s*;?/g, (m, name, path) => {
          return `const ${name} = require('${path}')`
      })
  
      result = result.replace(/import\s+['"]([^'"]+)['"]\s*;?/g, (m, path) => {
          return `require('${path}')`
      })
  
      result = result.replace(/export\s+default\s+(\w+)\s*;?/g, (m, name) => {
          hasDefaultExport = true
          defaultExportValue = name
          return ''
      })
  
      result = result.replace(/export\s+default\s+(function|class|async\s+function)\s*(\w*)\s*(\([^)]*\))?\s*\{/g, (m, type, name, params) => {
          hasDefaultExport = true
          if (name) {
              defaultExportValue = name
              return `${type} ${name}${params || ''} {`
          }
          defaultExportValue = '__default__'
          return `const __default__ = ${type}${params || ''} {`
      })
  
      result = result.replace(/export\s+default\s+(\{[\s\S]*?\})\s*;?/g, (m, obj) => {
          hasDefaultExport = true
          defaultExportValue = obj
          return ''
      })
  
      result = result.replace(/export\s*\{\s*([^}]+)\s*\}\s*;?/g, (m, exports) => {
          exports.split(',').forEach(i => {
              const parts = i.trim().split(/\s+as\s+/)
              if (parts.length === 2) {
                  exportedItems.push({ name: parts[0], alias: parts[1] })
              } else {
                  exportedItems.push({ name: parts[0], alias: null })
              }
          })
          return ''
      })
  
      result = result.replace(/export\s+(const|let|var)\s+(\w+)\s*=/g, (m, type, name) => {
          exportedItems.push({ name, alias: null })
          return `${type} ${name} =`
      })
  
      result = result.replace(/export\s+(async\s+)?function\s+(\w+)/g, (m, async, name) => {
          exportedItems.push({ name, alias: null })
          return `${async || ''}function ${name}`
      })
  
      result = result.replace(/export\s+class\s+(\w+)/g, (m, name) => {
          exportedItems.push({ name, alias: null })
          return `class ${name}`
      })
  
      result = result.replace(/export\s*\*\s*from\s+['"]([^'"]+)['"]\s*;?/g, (m, path) => {
          return `Object.assign(module.exports, require('${path}'))`
      })
  
      let exportCode = ''
  
      if (hasDefaultExport) {
          exportCode += `\nmodule.exports = ${defaultExportValue}`
      }
  
      if (exportedItems.length > 0) {
          const items = exportedItems.map(e => e.alias ? `${e.alias}: ${e.name}` : e.name).join(', ')
          exportCode += hasDefaultExport
              ? `\nmodule.exports = { ...module.exports, ${items} }`
              : `\nmodule.exports = { ${items} }`
      }
  
      result = result.trim() + exportCode
      result = result.replace(/\n{3,}/g, '\n\n')
  
      return result
  }
  
  async function handler(m, { sock }) {
      let code = m.quotedBody || m.text?.trim()
  
      if (!code) {
          return m.reply(
              `🔄 *ᴇsᴍ ᴛᴏ ᴄᴊs ᴄᴏɴᴠᴇʀᴛᴇʀ*\n\n` +
              `> Convert ES Modules ke CommonJS\n\n` +
              `> *Istemal ka tareeqa:*\n` +
              `> Reply code ESM ke sath ${m.prefix}esmtocjs\n\n` +
              `> *Example ESM:*\n` +
              `> \`import axios from 'axios'\`\n` +
              `> \`export default function() {}\``
          )
      }
  
      try {
          await sock.sendCodeBlock(m.chat, convertEsmToCjs(code), m)
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
