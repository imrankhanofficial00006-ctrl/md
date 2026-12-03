// cr: Abdul MD
// _system/checkerror — ek file: metadata + code feature (gabungan se engine6/plugins/_system/checkerror.js)
const __hm = require("../../lib/adapter/e6.js")
const __meta = {
  "name": "checkerror",
  "command": [
    "checkerror"
  ],
  "category": "owner",
  "desc": "Command checkerror",
  "usage": "checkerror",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "premium": false
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/_system").split('\\').join('/')
module.exports = __hm.plugin("_system/checkerror", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/checkerror.js'
  const module = { exports: {} }; const exports = module.exports;
  module.exports = async function (__haimiya_imp, __haimiya_meta) {
  
  const __ni_0 = await __haimiya_imp("fs"); const fs = __ni_0.default;
  const __ni_1 = await __haimiya_imp("path"); const path = __ni_1.default;
  
  
  
  let handler = async (m, { conn }) => {
      let pluginFolder = './plugins'
      let errorList = []
  
      if (!fs.existsSync(pluginFolder)) {
          return m.reply('❌ Folder *plugins* nahi mila!')
      }
  
      let files = fs.readdirSync(pluginFolder).filter(file => file.endsWith('.js'))
  
      for (let file of files) {
          try {
              let plugin = await import(`file://${path.resolve(pluginFolder, file)}?update=${Date.now()}`)
              
              // check karein kya export default function
              let hasDefaultFunc = plugin?.default && typeof plugin.default === 'function'
              // check karein kya maujood hai export before/after/cron
              let hasHook = plugin.before || plugin.after || plugin.cron
  
              if (!hasDefaultFunc && !hasHook) {
                  throw new Error('Nahi maujood hai export default function ya hook (before/after/cron)')
              }
          } catch (err) {
              errorList.push(`❌ *${file}* → ${err.message}`)
          }
      }
  
      if (errorList.length === 0) {
          m.reply('✅ Sab feature Safe, nahi maujood hai error!')
      } else {
          m.reply(`🚨 Mila *${errorList.length}* error par feature:\n\n${errorList.join('\n')}`)
      }
  }
  
  handler.help = ['checkerror']
  handler.tags = ['owner']
  handler.command = /^checkerror$/i
  handler.rowner = true
  
  const __haimiya_default = handler;
  ;return { default: __haimiya_default };
  }
  
  return module.exports
})
