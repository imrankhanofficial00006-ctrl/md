// cr: Abdul MD
// owner/snippet — ek file: metadata + code feature (gabungan se engine1/plugins/owner/snippet.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "snippet",
  "command": [
    "snippet",
    "addcode",
    "showcode",
    "listcode",
    "delcode",
    "codelist",
    "savecode",
    "delsnippet"
  ],
  "category": "owner",
  "desc": "Save kar raha hai aur fetch kar raha hai code/Note important, sakta sama Image (owner only)",
  "usage": ".snippet add <nama> | <kode> (sakta sath sath reply Image)\\n.snippet get <nomor|nama>\\n.snippet list\\n.snippet del <nomor|nama>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/snippet", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/snippet.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
   * ✧ Name    : snippet
   * ✧ Category: owner
   **/
  
  const fs = require('fs')
  const path = require('path')
  const FormData = require('form-data')
  const fetch = require("../../lib/fetchcompat.js")
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const { AIRich } = require("../../lib/baileys-compat.js")
  const config = require("../../lib/ext/config.js")
  
  const MEDIA_DIR = path.join(process.cwd(), 'database', 'snippets_media')
  if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true })
  
  // Upload buffer ke Catbox, dapetin URL Public permanen
  async function uploadToCatbox(buffer, filename = 'image.jpg') {
      const form = new FormData()
      form.append('reqtype', 'fileupload')
      form.append('fileToUpload', buffer, { filename, contentType: 'image/jpeg' })
      const res = await fetch('https://catbox.moe/user/api.php', {
          method: 'POST', body: form, headers: form.getHeaders(), timeout: 60000
      })
      if (!res.ok) throw new Error('Catbox nakaam')
      const url = await res.text()
      if (!url.startsWith('http')) throw new Error('Catbox response ghalat hai')
      return url.trim()
  }
  
  const pluginConfig = {
      name: 'snippet',
      alias: ['addcode', 'showcode', 'listcode', 'delcode', 'codelist', 'savecode', 'delsnippet'],
      category: 'owner',
      description: 'Save kar raha hai aur fetch kar raha hai code/note important, sakta hai sama tasveer (owner only)',
      usage: '.snippet add <nama> | <kode> (sakta sath sath reply Image)\n.snippet get <nomor|nama>\n.snippet list\n.snippet del <nomor|nama>',
      example: '.snippet add fixSticker | sharp(buf, { animated: true })',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  function getSnippets(db) {
      return db.setting('snippets') || {}
  }
  
  function saveSnippets(db, snippets) {
      db.setting('snippets', snippets)
  }
  
  function resolveKey(input, snippets) {
      const trimmed = input.trim()
      const keys = Object.keys(snippets)
      if (/^\d+$/.test(trimmed)) {
          const idx = parseInt(trimmed, 10) - 1
          return keys[idx] ?? null
      }
      return snippets[trimmed] ? trimmed : null
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
  
      const raw = m.text?.trim() || ''
      const usedAlias = m.command
  
      const aliasMap = {
          addcode: 'add', savecode: 'add',
          showcode: 'get',
          listcode: 'list', codelist: 'list',
          delcode: 'del', delsnippet: 'del',
      }
  
      let sub, rest
      if (aliasMap[usedAlias]) {
          sub = aliasMap[usedAlias]
          rest = raw
      } else {
          const parts = raw.split(' ')
          sub = (parts.shift() || '').toLowerCase()
          rest = parts.join(' ')
      }
  
      if (!sub || !['add', 'get', 'list', 'del'].includes(sub)) {
          return m.reply(
              `📦 *sɴɪᴘᴘᴇᴛ ᴘʟᴜɢɪɴ* 🎤\n\n` +
              `> ${m.prefix}snippet add <naam> | <kode> (sakta hai sath sath reply tasveer)\n` +
              `> ${m.prefix}snippet get <number|naam>\n` +
              `> ${m.prefix}snippet list\n` +
              `> ${m.prefix}snippet del <number|naam>`
          )
      }
  
      await m.react('🕕')
  
      try {
          const snippets = getSnippets(db)
  
          if (sub === 'add') {
              const [name, ...contentParts] = rest.split('|')
              const key = (name || '').trim()
              const content = contentParts.join('|').trim()
  
              if (!key || !content) {
                  await m.react('❌')
                  return m.reply(`❌ Format ghalat hai.\n\nMisaal:\n${m.prefix}snippet add fixSticker | const x = sharp(buf, { animated: true });`)
              }
  
              let mediaPath = snippets[key]?.media && fs.existsSync(snippets[key].media) ? snippets[key].media : null
  
              if (m.quoted && m.quoted.type === 'imageMessage' && m.quoted.isMedia) {
                  try {
                      const buffer = await m.quoted.download()
                      const fileName = `${key.replace(/[^a-z0-9_-]/gi, '_')}_${Date.now()}.jpg`
                      const filePath = path.join(MEDIA_DIR, fileName)
                      fs.writeFileSync(filePath, buffer)
                      if (mediaPath && mediaPath !== filePath) {
                          try { fs.unlinkSync(mediaPath) } catch {}
                      }
                      mediaPath = filePath
                  } catch (mediaErr) {
                      console.error('[snippet] Nakaam download media:', mediaErr)
                  }
              }
  
              snippets[key] = {
                  content,
                  media: mediaPath,
                  savedAt: new Date().toISOString(),
                  savedBy: m.sender,
              }
              saveSnippets(db, snippets)
              await m.react('✅')
              return m.reply(`✅ *Yatta~* Snippet "*${key}*" Saved.${mediaPath ? ' 🖼️ (ke sath Image)' : ''} ✨`)
          }
  
          if (sub === 'get') {
              const key = resolveKey(rest, snippets)
              if (!key) {
                  await m.react('❌')
                  return m.reply(`❌ *Ehh~* Snippet "*${rest.trim()}*" nahi mila~ 🥺`)
              }
              const snip = snippets[key]
              const idx = Object.keys(snippets).indexOf(key) + 1
  
              // 1️⃣ PROCESS pehle gambarnya: upload buffer ke Catbox, intezar karein pahunch gaya mila URL Public
              let imageUrl = null
              if (snip.media && fs.existsSync(snip.media)) {
                  try {
                      imageUrl = await uploadToCatbox(fs.readFileSync(snip.media), `${key}.jpg`)
                  } catch (uploadErr) {
                      console.error('[snippet] Nakaam upload media ke Catbox:', uploadErr)
                  }
              }
  
              await m.react('✅')
  
              // 2️⃣ Naya baad URL Ready, rakit & bhejein paigham gabungan title + table + image + code
              const rich = new AIRich(sock)
                  .addText(`📌 *${key}*`)
                  .addTable([
                      ['Field', 'Value'],
                      ['Nomor', String(idx)],
                      ['Nama', key],
                      ['Disimpan', new Date(snip.savedAt).toLocaleString('id-ID')],
                      ['Media', snip.media ? 'Maujood hai 🖼️' : 'Tidak ada'],
                  ])
  
              if (imageUrl) {
                  rich.addImage(imageUrl)
              }
  
              rich.addCode('javascript', snip.content)
  
              return rich.send(m.chat, { quoted: m })
          }
  
          if (sub === 'list') {
              const keys = Object.keys(snippets)
              await m.react('✅')
              if (!keys.length) return m.reply('📭 Abhi nahi maujood hai snippet Saved.')
  
              const rows = [
                  ['No', 'Name', 'Media', 'Save hota hai', 'Panjang Kode'],
                  ...keys.map((k, i) => [
                      String(i + 1),
                      k,
                      snippets[k].media ? '🖼️' : '-',
                      new Date(snippets[k].savedAt).toLocaleDateString('id-ID'),
                      `${snippets[k].content.length} char`,
                  ]),
              ]
  
              return new AIRich(sock)
                  .addText(`📋 *List Snippet* (${keys.length})`)
                  .addTable(rows)
                  .addTip(`Istemal karein ${m.prefix}snippet get <number|naam> ke liye dekhein isinya`)
                  .send(m.chat, { quoted: m })
          }
  
          if (sub === 'del') {
              const key = resolveKey(rest, snippets)
              if (!key) {
                  await m.react('❌')
                  return m.reply(`❌ *Ehh~* Snippet "*${rest.trim()}*" nahi mila~ 🥺`)
              }
              if (snippets[key].media) {
                  try { fs.unlinkSync(snippets[key].media) } catch {}
              }
              delete snippets[key]
              saveSnippets(db, snippets)
              await m.react('✅')
              return m.reply(`🗑️ Snippet "*${key}*" delete kiya gaya.`)
          }
      } catch (error) {
          console.error('[snippet] Error:', error)
          await m.react('❌')
          return m.reply(`❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n> ${error.message}`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
