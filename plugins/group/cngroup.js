// cr: Abdul MD
// group/cngroup — ek file: metadata + code feature (gabungan se engine2/plugins/group/cngroup.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cn"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cn (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/cngroup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cngroup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * ╔══════════════════════════════════════════╗
   * ║             Abdul MD — CUSTOM CN           ║
   * ║       Name Generator + Native Copy        ║
   * ╚══════════════════════════════════════════╝
   *
   * Type    : ESM Plugin
   * Creator : Abdul MD
   */
  
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  const DB_PATH = './database/cn.json'
  const TEMPLATE_NAME = 'template'
  
  function loadCN() {
    try {
      if (!fs.existsSync(DB_PATH)) {
        fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
        fs.writeFileSync(DB_PATH, '{}')
      }
  
      const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
      return data && typeof data === 'object' && !Array.isArray(data)
        ? data
        : {}
    } catch {
      return {}
    }
  }
  
  function saveCN(data) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
  }
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    const args = (text || '').trim()
    const db = loadCN()
  
    // HELP
    if (!args || /^help$/i.test(args)) {
      return m.reply(
        `📋 *CUSTOM CN GENERATOR*\n\n` +
        `📝 Save karein template:\n` +
        `${usedPrefix + command} create template|𝐭𝐞𝐬𝐭𝐞𝐞𝐫\n\n` +
        `✨ Generate CN:\n` +
        `${usedPrefix + command} Udin\n\n` +
        `📄 Dekhein template:\n` +
        `${usedPrefix + command} template\n\n` +
        `🗑️ Delete karein template:\n` +
        `${usedPrefix + command} delete template`
      )
    }
  
    // CREATE / UPDATE TEMPLATE
    if (/^create\s+/i.test(args)) {
      const content = args.replace(/^create\s+/i, '')
      const separator = content.indexOf('|')
  
      if (separator < 1 || !content.slice(separator + 1).trim()) {
        return m.reply(
          `❌ *FORMAT Ghalat*\n\n` +
          `Contoh:\n` +
          `${usedPrefix + command} create template|𝐭𝐞𝐬𝐭𝐞𝐞𝐫`
        )
      }
  
      const name = content.slice(0, separator).trim().toLowerCase()
      const value = content.slice(separator + 1).trim()
  
      if (name !== TEMPLATE_NAME) {
        return m.reply(
          `❌ Naam storage zaroori hai *template*.\n\n` +
          `Misaal:\n${usedPrefix + command} create template|𝐭𝐞𝐬𝐭𝐞𝐞𝐫`
        )
      }
  
      if (value.length > 10000) {
        return m.reply('❌ Template Max 10.000 Character.')
      }
  
      db[TEMPLATE_NAME] = value
      saveCN(db)
  
      return m.reply(
        `✅ *TEMPLATE CN Kamyab SAVE HOTA HAI*\n\n` +
        `📋 Template:\n${value}\n\n` +
        `Abhi aap sakta hai use kar raha hai:\n` +
        `${usedPrefix + command} Udin\n\n` +
        `Nateeja: udin${value}`
      )
    }
  
    // DELETE TEMPLATE
    if (/^(delete|del)\s+/i.test(args)) {
      const name = args.replace(/^(delete|del)\s+/i, '').trim()
  
      if (name.toLowerCase() !== TEMPLATE_NAME) {
        return m.reply('❌ Jo sakta hai delete kiya gaya sirf template.')
      }
  
      if (!db[TEMPLATE_NAME]) {
        return m.reply('❌ Template abhi nahi Saved.')
      }
  
      delete db[TEMPLATE_NAME]
      saveCN(db)
  
      return m.reply('✅ Template CN kamyab delete kiya gaya.')
    }
  
    // SHOW SAVED TEMPLATE
    if (/^template$/i.test(args)) {
      if (!db[TEMPLATE_NAME]) {
        return m.reply(
          `❌ Template abhi nahi banaya gaya.\n\n` +
          `Gunakan:\n${usedPrefix + command} create template|𝐭𝐞𝐬𝐭𝐞𝐞𝐫`
        )
      }
  
      return conn.sendMessage(m.chat, {
        text:
          `📋 *TEMPLATE CN*\n\n` +
          `${db[TEMPLATE_NAME]}`,
        footer: global.wm || 'Abdul MD',
        nativeFlow: [{
          text: '📋 Copy karein Template',
          copy: db[TEMPLATE_NAME]
        }]
      }, { quoted: m })
    }
  
    // GENERATE CN FROM NAME
    const name = args.toLowerCase().replace(/\s+/g, '')
  
    if (!name) {
      return m.reply('❌ Naam likhein jo chahte hain banaya gaya CN.')
    }
  
    if (!/^[\p{L}\p{N}_-]+$/u.test(name)) {
      return m.reply(
        '❌ Naam sirf ijazat contains Letter, number, underscore, ya Sign hubung.'
      )
    }
  
    if (name.length > 50) {
      return m.reply('❌ Naam Max 50 Character.')
    }
  
    if (!db[TEMPLATE_NAME]) {
      return m.reply(
        `❌ Template CN abhi nahi Saved.\n\n` +
        `Save karein pehle:\n` +
        `${usedPrefix + command} create template|𝐭𝐞𝐬𝐭𝐞𝐞𝐫`
      )
    }
  
    const result = `${name}${db[TEMPLATE_NAME]}`
  
    return conn.sendMessage(m.chat, {
      text:
        `✨ *CN Kamyab Banaya gaya*\n\n` +
        `👤 Naam: ${name}\n` +
        `📋 Nateeja CN:\n${result}\n\n` +
        `Press karein Button neeche ke liye copy kar raha hai.`,
      footer: global.wm || 'Abdul MD',
      nativeFlow: [{
        text: `📋 Copy karein ${name}`,
        copy: result
      }]
    }, { quoted: m })
  }
  
  handler.help = [
    'cn',
    'cn create template',
    'cn template',
    'cn delete template'
  ]
  
  handler.tags = ['tools']
  handler.command = /^cn$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
