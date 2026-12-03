// cr: Abdul MD
// owner/pluginhealth — ek file: metadata + code feature (gabungan se engine1/plugins/owner/pluginhealth.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "pluginhealth",
  "command": [
    "pluginhealth",
    "scanplugin",
    "pluginscan",
    "phscan",
    "cekplugin"
  ],
  "category": "owner",
  "desc": "Scan tamam plugin file — detect error, missing export, syntax issue (Owner Only)",
  "usage": ".pluginhealth [all|fail|ok|full|cat <kategori>|check <nama>]",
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
module.exports = __hm.plugin("owner/pluginhealth", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pluginhealth.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const vm = require('vm')
  const config = require("../../lib/ext/config.js")
  const { pluginStore } = require("../../lib/ext/src/lib/plugins.js")
  
  const pluginConfig = {
      name: 'pluginhealth',
      alias: ['scanplugin', 'pluginscan', 'phscan', 'cekplugin'],
      category: 'owner',
      description: 'Scan sab plugin file — detect error, maujood nahi export, syntax issue (Owner Only)',
      usage: '.pluginhealth [all|fail|ok|full|cat <category>|check <naam>]',
      example: '.pluginhealth all\n.pluginhealth fail\n.pluginhealth cat owner\n.pluginhealth check menu',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const REQUIRED_EXPORTS = ['config', 'handler']
  const REQUIRED_CONFIG_FIELDS = ['name', 'category']
  const VALID_SUBCOMMANDS = ['all', 'fail', 'ok', 'full', 'cat', 'check']
  
  // ---------- style helpers (Abdul MD) ----------
  
  const HEADER = '╭─❖ *Abdul MD ᴀɪ • ᴘʟᴜɢɪɴ ʜᴇᴀʟᴛʜ* ❖─╮'
  const FOOTER = '╰───────────────────╯'
  
  function safeString(value, fallback) {
      if (typeof value === 'string' && value.trim() !== '') return value
      return fallback
  }
  
  function classifyRequireError(e) {
      if (e.code === 'MODULE_NOT_FOUND') {
          const match = e.message.match(/Cannot find module '([^']+)'/)
          return {
              type: 'MODULE_NOT_FOUND',
              text: `Module nahi mila: \`${match ? match[1] : '?'}\``,
              requireStack: e.requireStack || null
          }
      }
      if (e.code === 'ERR_REQUIRE_ESM') {
          return { type: 'ESM_MISMATCH', text: `Conflict ESM/CommonJS: ${e.message}` }
      }
      return { type: 'RUNTIME_ERROR', text: `require() nakaam: ${e.message}` }
  }
  
  function renderHelp(prefix) {
      return `${HEADER}\n\n` +
          `⭐ Eh, formatnya kam exact ye~\n` +
          `Main, Abdul MD, nahi ngerti maksudnya agar sirf \`${prefix}ph\` sirf 🌸\n\n` +
          `✦ \`${prefix}ph all\`\n` +
          `   Scan sab plugin, summary + detail error/warning\n\n` +
          `✦ \`${prefix}ph fail\`\n` +
          ` Tampilin plugin jo nakaam load sirf\n\n` +
          `✦ \`${prefix}ph ok\`\n` +
          ` Tampilin plugin jo healthy sirf\n\n` +
          `✦ \`${prefix}ph full\`\n` +
          `   List sab plugin + status icon (✅/⚠️/❌)\n\n` +
          `✦ \`${prefix}ph cat <category>\`\n` +
          ` Scan ek folder sirf, misaal: \`${prefix}ph cat store\`\n\n` +
          `✦ \`${prefix}ph check <namafile>\`\n` +
          ` Detail Complete ek plugin, misaal: \`${prefix}ph check menu\`\n\n` +
          `> _Alias: ph, pluginhealth, scanplugin, pluginscan, phscan, cekplugin_\n` +
          `${FOOTER}`
  }
  
  // ---------- scanner core ----------
  
  function scanFile(filePath) {
      const result = {
          filePath,
          fileName: path.basename(filePath),
          relPath: path.relative(process.cwd(), filePath),
          status: 'ok',
          errors: [],
          warnings: [],
          meta: null
      }
  
      // Safety net: kuch bhi jo meledak dauran scan EK file,
      // mat pahunch gaya banayein tamam Array.map shamil hon stop.
      try {
          let raw
          try {
              raw = fs.readFileSync(filePath, 'utf-8')
          } catch (e) {
              result.status = 'error'
              result.errors.push(`Nahi sakta hai read karein file: ${e.message}`)
              return result
          }
  
          try {
              // vm.Script sirf nge-parse banayein check karein syntax, nahi eksekusi & nahi
              // spawn Process naya — door zyada tez & Safe dibanding
              // execSync('node --check') banayein ratusan file sekaligus.
              new vm.Script(raw, { filename: filePath, displayErrors: true })
          } catch (e) {
              result.status = 'error'
              result.errors.push(`Syntax error: ${e.message}`)
              return result
          }
  
          let mod
          try {
              delete require.cache[require.resolve(filePath)]
              mod = require(filePath)
          } catch (e) {
              result.status = 'error'
              const classified = classifyRequireError(e)
              result.errors.push(classified.text)
              if (classified.requireStack) result.requireStack = classified.requireStack
              return result
          }
  
          if (!mod || typeof mod !== 'object') {
              result.status = 'error'
              result.errors.push('module.exports valid nahi hai (empty/nahi object)')
              return result
          }
  
          for (const key of REQUIRED_EXPORTS) {
              if (!(key in mod)) {
                  result.status = 'error'
                  result.errors.push(`Maujood nahi export: \`${key}\``)
              }
          }
  
          if (mod.config) {
              if (typeof mod.handler !== 'function') {
                  result.status = 'error'
                  result.errors.push(`handler nahi hai function (got ${typeof mod.handler})`)
              }
  
              for (const field of REQUIRED_CONFIG_FIELDS) {
                  const val = mod.config[field]
                  if (!val || (Array.isArray(val) && val.length === 0)) {
                      result.warnings.push(`config.${field} khali ya nahi maujood hai`)
                  } else if (typeof val !== 'string' && !(field === 'name' && Array.isArray(val))) {
                      result.warnings.push(`config.${field} nahi hai string (got ${typeof val})`)
                  }
              }
  
              if (mod.config.alias && !Array.isArray(mod.config.alias)) {
                  result.warnings.push(`config.alias nahi hai Array (got ${typeof mod.config.alias})`)
              }
  
              if (mod.config.cooldown !== undefined && typeof mod.config.cooldown !== 'number') {
                  result.warnings.push(`config.cooldown nahi hai number`)
              }
  
              const isSelf = path.basename(filePath) === 'pluginhealth.js'
              if (!isSelf && raw.includes('externalAdReply')) {
                  result.warnings.push('Abhi bhi use karta hai `externalAdReply` (harusnya ho chuka deleted)')
              }
              if (!isSelf && raw.includes('viewOnceMessage')) {
                  result.warnings.push('Use karta hai `viewOnceMessage` — check karein potensi error "Version WA nahi supporting"')
              }
  
              const rawName = Array.isArray(mod.config.name) ? mod.config.name[0] : mod.config.name
              result.meta = {
                  name: safeString(rawName, path.basename(filePath, '.js')),
                  category: safeString(mod.config.category, '?'),
                  alias: Array.isArray(mod.config.alias) ? mod.config.alias : [],
                  isEnabled: mod.config.isEnabled !== false,
                  isOwner: !!mod.config.isOwner,
              }
          }
  
          const registeredName = result.meta?.name?.toLowerCase()
          const isRegistered = registeredName ? pluginStore.commands.has(registeredName) : false
          if (!isRegistered && result.status === 'ok') {
              result.warnings.push(`Nahi Registered mein pluginStore (shayad abhi nahi mein-load ya naam farq)`)
          }
  
          if (result.errors.length > 0) result.status = 'error'
          else if (result.warnings.length > 0) result.status = 'warn'
  
          return result
      } catch (e) {
          result.status = 'error'
          result.errors.push(`Scanner internal error: ${e.message}`)
          return result
      }
  }
  
  function collectPluginFiles(pluginsDir) {
      const files = []
      if (!fs.existsSync(pluginsDir)) return files
  
      const entries = fs.readdirSync(pluginsDir)
      for (const entry of entries) {
          const fullPath = path.join(pluginsDir, entry)
          const stat = fs.statSync(fullPath)
          if (stat.isDirectory()) {
              const subFiles = fs.readdirSync(fullPath)
              for (const f of subFiles) {
                  if (f.endsWith('.js') && !f.startsWith('_')) {
                      files.push({ filePath: path.join(fullPath, f), category: entry })
                  }
              }
          } else if (entry.endsWith('.js') && !entry.startsWith('_')) {
              files.push({ filePath: fullPath, category: 'info' })
          }
      }
      return files
  }
  
  function renderSummary(results, prefix) {
      const total = results.length
      const ok = results.filter(r => r.status === 'ok').length
      const warn = results.filter(r => r.status === 'warn').length
      const fail = results.filter(r => r.status === 'error').length
  
      const failList = results.filter(r => r.status === 'error')
      const warnList = results.filter(r => r.status === 'warn')
  
      let out = `${HEADER}\n\n`
      out += `⭐ Khatam discan~ Ye laporannya se main, Ai! 🌸\n\n`
      out += `┌ 📦 Total  : ${total} plugin\n`
      out += `├ ✅ Healthy : ${ok}\n`
      out += `├ ⚠️ Warning: ${warn}\n`
      out += `└ ❌ Error  : ${fail}\n`
      out += `${FOOTER}\n`
  
      if (failList.length > 0) {
          out += `\n💫 *ɢᴀɢᴀʟ ʟᴏᴀᴅ (${failList.length}):*\n`
          for (const r of failList) {
              out += `\n> 📄 \`${r.relPath}\`\n`
              for (const e of r.errors) {
                  out += `> • ${e}\n`
              }
              if (r.requireStack && r.requireStack.length) {
                  out += `> stack:\n`
                  out += r.requireStack.slice(0, 4).map(s => `>   - ${s}`).join('\n') + '\n'
              }
          }
      }
  
      if (warnList.length > 0) {
          out += `\n🎀 *ᴡᴀʀɴɪɴɢ (${warnList.length}):*\n`
          for (const r of warnList) {
              out += `\n> 📄 \`${r.relPath}\`\n`
              for (const w of r.warnings) {
                  out += `> • ${w}\n`
              }
          }
      }
  
      if (failList.length === 0 && warnList.length === 0) {
          out += `\n> 🎉 Yeay~ sab plugin healthy! Main fakhar sama aap~ ✨`
      } else {
          out += `\n> Type karein \`${prefix}ph check <naam>\` banayein dekhein detailnya ya~ 💖`
      }
  
      return out
  }
  
  // ---------- handler ----------
  
  async function handler(m, { sock }) {
    try {
      if (!config.isOwner(m.sender)) {
          return m.reply('❌ *Sorry, ye command sirf owner sirf ya~* 🙏💕')
      }
  
      const args = (m.text?.trim() || '').split(/\s+/)
      const sub = args[0]?.toLowerCase() || ''
      const pluginsDir = path.join(process.cwd(), 'plugins')
  
      if (!VALID_SUBCOMMANDS.includes(sub)) {
          m.react('❌')
          return m.reply(renderHelp(m.prefix))
      }
  
      if (sub === 'check') {
          const target = args[1]?.toLowerCase()
          if (!target) return m.reply(`❌ Istemal: \`${m.prefix}ph check <namafile>\`\n> Misaal: \`${m.prefix}ph check menu\``)
  
          m.react('🔍')
  
          const allFiles = collectPluginFiles(pluginsDir)
          const match = allFiles.find(({ filePath }) =>
              path.basename(filePath, '.js').toLowerCase() === target
          )
  
          if (!match) return m.reply(`❌ File plugin \`${target}.js\` nahi mila ye~`)
  
          const r = scanFile(match.filePath)
  
          const statusEmoji = r.status === 'ok' ? '✅' : r.status === 'warn' ? '⚠️' : '❌'
          let out = `${HEADER}\n\n`
          out += `📄 *ꜰɪʟᴇ ɪɴꜰᴏ*\n`
          out += `┌ 📍 path : \`${r.relPath}\`\n`
          if (r.meta) {
              out += `├ 🏷️ name : \`${r.meta.name}\`\n`
              out += `├ 📂 cat  : \`${r.meta.category}\`\n`
              out += `├ 🔗 alias: ${r.meta.alias.length ? r.meta.alias.map(a => `\`${a}\``).join(' ') : '-'}\n`
              out += `├ ${r.meta.isEnabled ? '🟢' : '🔴'} enabled: ${r.meta.isEnabled}\n`
              out += `├ ${r.meta.isOwner ? '👑' : '👤'} owner only: ${r.meta.isOwner}\n`
          }
          out += `└ ${statusEmoji} status : ${r.status.toUpperCase()}\n`
          out += `${FOOTER}\n`
  
          if (r.errors.length > 0) {
              out += `\n💫 *ᴇʀʀᴏʀs:*\n`
              for (const e of r.errors) out += `> • ${e}\n`
              if (r.requireStack && r.requireStack.length) {
                  out += `\n📚 *require stack:*\n`
                  out += r.requireStack.slice(0, 5).map(s => `> - ${s}`).join('\n') + '\n'
              }
          }
          if (r.warnings.length > 0) {
              out += `\n🎀 *ᴡᴀʀɴɪɴɢs:*\n`
              for (const w of r.warnings) out += `> • ${w}\n`
          }
          if (r.errors.length === 0 && r.warnings.length === 0) {
              out += `\n> ✅ Plugin healthy, nahi maujood hai Issue~ ✨`
          }
  
          m.react(r.status === 'ok' ? '✅' : r.status === 'warn' ? '⚠️' : '❌')
          return m.reply(out)
      }
  
      m.react('🔍')
  
      const allFiles = collectPluginFiles(pluginsDir)
  
      let targetFiles = allFiles
      if (sub === 'cat' && args[1]) {
          const catTarget = args[1].toLowerCase()
          targetFiles = allFiles.filter(({ category }) => category.toLowerCase() === catTarget)
          if (targetFiles.length === 0) {
              m.react('❌')
              return m.reply(`❌ Category \`${catTarget}\` nahi mila ya khali ye~`)
          }
      }
  
      const results = targetFiles.map(({ filePath }) => scanFile(filePath))
  
      if (sub === 'fail') {
          const failed = results.filter(r => r.status === 'error')
          if (failed.length === 0) {
              m.react('✅')
              return m.reply(`${HEADER}\n\n> ✅ Yeay~ nahi maujood hai plugin jo nakaam load! 🌸\n${FOOTER}`)
          }
          let out = `${HEADER}\n\n💫 *ɢᴀɢᴀʟ ʟᴏᴀᴅ (${failed.length})*\n`
          for (const r of failed) {
              out += `\n> 📄 \`${r.relPath}\`\n`
              for (const e of r.errors) out += `> • ${e}\n`
          }
          out += `\n${FOOTER}`
          m.react('❌')
          return m.reply(out)
      }
  
      if (sub === 'ok') {
          const healthy = results.filter(r => r.status === 'ok')
          let out = `${HEADER}\n\n✅ *sᴇʜᴀᴛ (${healthy.length})*\n\n`
          out += healthy.map(r => `> ✅ \`${r.relPath}\``).join('\n')
          out += `\n\n${FOOTER}`
          m.react('✅')
          return m.reply(out)
      }
  
      if (sub === 'full') {
          let out = `${HEADER}\n\n📋 *ꜰᴜʟʟ ʟɪsᴛ (${results.length})*\n\n`
          for (const r of results) {
              const icon = r.status === 'ok' ? '✅' : r.status === 'warn' ? '⚠️' : '❌'
              out += `> ${icon} \`${r.relPath}\`\n`
          }
          out += `\n${FOOTER}`
          m.react('✅')
          return m.reply(out)
      }
  
      let summary = renderSummary(results, m.prefix)
      const failCount = results.filter(r => r.status === 'error').length
  
      const MAX_LEN = 4000
      if (summary.length > MAX_LEN) {
          summary = summary.slice(0, MAX_LEN) +
              `\n\n> ... (cut, total ${results.length} plugin)\n` +
              `> Istemal karein \`${m.prefix}ph fail\` ya \`${m.prefix}ph cat <category>\` banayein nateeja zyada Compact ya~ 🌸`
      }
  
      m.react(failCount > 0 ? '❌' : '✅')
      return m.reply(summary)
  
    } catch (e) {
      console.log('[pluginhealth] handler error:', e)
      try {
          await m.react('❌')
          await m.reply(
              `❌ *Kyaa~ maujood hai jo ghalat ye waqt main scan plugin~* 🙏💕\n\n` +
              `> \`${e.message}\`\n\n` +
              `> Check karein console Pterodactyl banayein stack trace lengkapnya ya~`
          )
      } catch {}
    }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
