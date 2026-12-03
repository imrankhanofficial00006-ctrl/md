// cr: Abdul MD
// owner/swch — ek file: metadata + code feature (gabungan se engine2/plugins/owner/swch.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "channelstatus",
    "cslist",
    "csq",
    "csquestion",
    "csreact",
    "csrevoke",
    "csu",
    "csupdates"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature channelstatus (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/swch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/swch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  // plugins/channel-status.mjs
  // Channel Status Manager — Post, React, Revoke, List
  // Based on @whiskeysockets/baileys
  
  const fs = __hmDef(require("node:fs"));
  const sharp = __hmDef(require("sharp"));
  
  // ============================================================
  // CONSTANTS
  // ============================================================
  
  // Badlein ke ID Channel Tuan
  let DEFAULT_CHANNEL = ''
  
  // ============================================================
  // HELPERS
  // ============================================================
  
  function formatDuration(sec) {
      sec = parseInt(sec) || 0
      const h = Math.floor(sec / 3600)
      const m = Math.floor((sec % 3600) / 60)
      const s = sec % 60
      return h > 0
          ? `${h}j ${m}m ${s}s`
          : m > 0
              ? `${m}m ${s}s`
              : `${s}s`
  }
  
  function timeAgo(ts) {
      if (!ts) return '-'
      const sec = Math.floor(Date.now() / 1000 - ts)
      if (sec < 60) return `${sec}s phir`
      if (sec < 3600) return `${Math.floor(sec / 60)}m phir`
      if (sec < 86400) return `${Math.floor(sec / 3600)}j phir`
      return `${Math.floor(sec / 86400)}h phir`
  }
  
  // ============================================================
  // HANDLER
  // ============================================================
  
  let handler = async (m, {
      conn,
      text,
      command,
      usedPrefix
  }) => {
      const cmd = (command || '').toLowerCase()
      const __cur = require('../../lib/channels').getCurrent()
      if (!__cur) return m.reply('Set karein Channel Destination pehle: ' + usedPrefix + 'setch <link saluran>')
      DEFAULT_CHANNEL = __cur.id
  
      // ============================================================
      // .cs — Posting Status Channel
      // ============================================================
      if (cmd === 'cs' || cmd === 'channelstatus') {
          if (!text) {
              return m.reply(
                  `📌 *Channel Status Manager*\n\n` +
                  `*Posting:*\n` +
                  `• \`${usedPrefix}cs <text>\` — text\n` +
                  `• Reply/bhejein tasveer + \`${usedPrefix}cs <caption>\`\n` +
                  `• Reply/bhejein video + \`${usedPrefix}cs <caption>\`\n\n` +
                  `*Feature doosra:*\n` +
                  `• \`${usedPrefix}cscheck\` — check karein Permission posting\n` +
                  `• \`${usedPrefix}cslist\` — list status\n` +
                  `• \`${usedPrefix}csreact <id> <emoji>\` — react\n` +
                  `• \`${usedPrefix}csrevoke <id>\` — delete karein status\n\n` +
                  `*Contoh:*\n` +
                  `• \`${usedPrefix}cs Salam sab! 🌸\`\n` +
                  `• Reply tasveer: \`${usedPrefix}cs Promo din ye\``
              )
          }
  
          // Check karein Permission pehle
          try {
              const check = await conn.newsletterCanPostStatus(DEFAULT_CHANNEL)
              if (!check?.canPost) {
                  return m.reply(
                      `❌ *Channel nahi ke paas hai Permission Channel Status*\n\n` +
                      `📋 Capabilities: ${JSON.stringify(check?.capabilities || {}, null, 2)}\n\n` +
                      `💡 Shayad:\n` +
                      `• Channel abhi nahi mein-grant WhatsApp\n` +
                      `• Bot group ka admin nahi hai Channel\n` +
                      `• Feature abhi nahi rollout di region ye`
                  )
              }
          } catch (e) {
              console.error('[CS] check karein Permission:', e)
          }
  
          try {
              // Check karein media di-reply ya bheja gaya
              const q = m.quoted || m
              const hasImage = q?.message?.imageMessage
              const hasVideo = q?.message?.videoMessage
              const hasAudio = q?.message?.audioMessage
              const hasGif = q?.message?.videoMessage?.gifPlayback
  
              let payload = {}
              let mediaType = 'text'
  
              if (hasImage) {
                  const buffer = await q.download()
                  payload = { image: buffer, caption: text }
                  mediaType = 'image'
              } else if (hasVideo) {
                  const buffer = await q.download()
                  payload = { video: buffer, caption: text }
                  mediaType = hasGif ? 'gif' : 'video'
              } else if (hasAudio) {
                  const buffer = await q.download()
                  payload = { audio: buffer }
                  mediaType = 'audio'
              } else {
                  payload = { text }
              }
  
              // Bhejein status
              const posted = await conn.sendNewsletterStatus(DEFAULT_CHANNEL, payload)
  
              let out = `✅ *Channel Status Sent!*\n\n`
              out += `📝 *Type:* ${mediaType}\n`
              out += `🆔 *Server ID:* ${posted?.newsletterStatusServerId || 'pending'}\n`
              out += `📅 *Waqt:* ${new Date().toLocaleString('id-ID')}\n`
              out += `⏰ *Expired:* 24 ghanta\n\n`
  
              if (posted?.newsletterStatusServerId) {
                  out += `💡 *Save karein ID ye* banayein react/revoke:\n`
                  out += `\`${posted.newsletterStatusServerId}\``
              } else {
                  out += `⚠️ Server ID abhi nahi ke-detect. Gema se server abhi nahi dateng, koshish karein \`${usedPrefix}cslist\` baad mein.`
              }
  
              return m.reply(out)
  
          } catch (e) {
              console.error('[CS] error:', e)
              return m.reply(`❌ *Nakaam bhejein status:*\n\n${e?.message || e}`)
          }
      }
  
      // ============================================================
      // .cscheck — Check karein Permission posting
      // ============================================================
      if (cmd === 'cscheck') {
          try {
              const check = await conn.newsletterCanPostStatus(DEFAULT_CHANNEL)
  
              let out = `🔍 *Channel Status Permission*\n\n`
              out += `📡 *Channel:* \`${DEFAULT_CHANNEL}\`\n\n`
              out += `✅ *Can Post:* ${check?.canPost ? 'Ya' : 'Nahi'}\n`
              out += `🎵 *Can Post Music:* ${check?.canPostMusic ? 'Ya' : 'Nahi'}\n\n`
  
              if (check?.capabilities) {
                  out += `📋 *Capabilities:*\n`
                  for (const [k, v] of Object.entries(check.capabilities)) {
                      out += `  • ${k}: ${v ? '✅' : '❌'}\n`
                  }
              }
  
              return m.reply(out)
          } catch (e) {
              return m.reply(`❌ ${e?.message || e}`)
          }
      }
  
      // ============================================================
      // .cslist — List status
      // ============================================================
      if (cmd === 'cslist') {
          try {
              const args = text?.trim().split(/\s+/).filter(Boolean) || []
              const opts = { count: 20 }
  
              // Support --before / --after
              for (let i = 0; i < args.length; i++) {
                  if (args[i] === '--before' && args[i + 1]) opts.before = parseInt(args[i + 1])
                  else if (args[i] === '--after' && args[i + 1]) opts.after = parseInt(args[i + 1])
                  else if (args[i] === '--count' && args[i + 1]) opts.count = parseInt(args[i + 1])
              }
  
              const result = await conn.getNewsletterStatuses(DEFAULT_CHANNEL, opts)
              const statuses = result?.statuses || []
  
              if (!statuses.length) {
                  return m.reply('📭 Abhi nahi maujood hai status mein Channel ye.')
              }
  
              let out = `📊 *Channel Status List*\n\n`
              out += `📡 \`${DEFAULT_CHANNEL}\`\n`
              out += `📊 Total: ${statuses.length}\n\n`
  
              for (const s of statuses) {
                  out += `━━━━━━━━━━━━━━━━━━\n`
                  out += `🆔 *ID:* \`${s.serverId}\`\n`
                  out += `📝 *Type:* ${s.type || 'unknown'}\n`
                  out += `👁️ *Views:* ${s.viewsCount || 0}\n`
                  out += `💬 *Responses:* ${s.responsesCount || 0}\n`
  
                  if (s.adminProfile?.name) {
                      out += `👤 *Admin:* ${s.adminProfile.name}\n`
                  }
  
                  if (s.reactionCounts?.length) {
                      out += `😀 *Reactions:* `
                      out += s.reactionCounts.map(r => `${r.code} × ${r.count}`).join(', ')
                      out += `\n`
                  }
  
                  if (s.timestamp) {
                      out += `🕐 *Waqt:* ${timeAgo(s.timestamp)}\n`
                  }
              }
  
              out += `━━━━━━━━━━━━━━━━━━\n\n`
              out += `💡 *Navigate:*\n`
              out += `• \`${usedPrefix}cslist --before <id>\`\n`
              out += `• \`${usedPrefix}cslist --after <id>\`\n`
              out += `• \`${usedPrefix}cslist --count <n>\``
  
              return m.reply(out)
          } catch (e) {
              return m.reply(`❌ ${e?.message || e}`)
          }
      }
  
      // ============================================================
      // .csreact — React ke status
      // ============================================================
      if (cmd === 'csreact') {
          const parts = text?.trim().split(/\s+/) || []
          const statusId = parseInt(parts[0])
          const emoji = parts[1]
  
          if (!statusId) {
              return m.reply(
                  `📌 *React Channel Status*\n\n` +
                  `• \`${usedPrefix}csreact <id> <emoji>\`\n` +
                  `• \`${usedPrefix}csreact <id> off\` — delete karein reaction\n\n` +
                  `*Contoh:*\n` +
                  `• \`${usedPrefix}csreact 175 🔥\`\n` +
                  `• \`${usedPrefix}csreact 175 off\``
              )
          }
  
          try {
              let reaction = emoji
  
              if (!reaction || reaction === 'off' || reaction === '0') {
                  reaction = undefined
              }
  
              await conn.sendNewsletterStatusReaction(DEFAULT_CHANNEL, statusId, reaction)
  
              if (reaction) {
                  return m.reply(`✅ Reaction *${reaction}* Sent ke status #${statusId}`)
              } else {
                  return m.reply(`✅ Reaction delete kiya gaya se status #${statusId}`)
              }
          } catch (e) {
              return m.reply(`❌ ${e?.message || e}`)
          }
      }
  
      // ============================================================
      // .csrevoke — Delete karein status
      // ============================================================
      if (cmd === 'csrevoke') {
          const statusId = parseInt(text?.trim())
  
          if (!statusId) {
              return m.reply(
                  `📌 *Revoke Channel Status*\n\n` +
                  `• \`${usedPrefix}csrevoke <id>\`\n\n` +
                  `*Contoh:*\n` +
                  `• \`${usedPrefix}csrevoke 175\``
              )
          }
  
          try {
              await conn.revokeNewsletterStatus(DEFAULT_CHANNEL, statusId)
              return m.reply(`✅ Status #${statusId} kamyab delete kiya gaya.`)
          } catch (e) {
              return m.reply(`❌ ${e?.message || e}`)
          }
      }
  
      // ============================================================
      // .csu — Get updates (Change jab se timestamp)
      // ============================================================
      if (cmd === 'csu' || cmd === 'csupdates') {
          try {
              const args = text?.trim().split(/\s+/).filter(Boolean) || []
              const opts = { count: 20 }
  
              for (let i = 0; i < args.length; i++) {
                  if (args[i] === '--since' && args[i + 1]) {
                      opts.since = parseInt(args[i + 1])
                  } else if (args[i] === '--count' && args[i + 1]) {
                      opts.count = parseInt(args[i + 1])
                  } else if (!isNaN(args[i])) {
                      opts.since = parseInt(args[i])
                  }
              }
  
              if (!opts.since) {
                  // Default: 24 ghanta aakhri
                  opts.since = Math.floor(Date.now() / 1000) - 86400
              }
  
              const updates = await conn.getNewsletterStatusUpdates(DEFAULT_CHANNEL, opts)
  
              let out = `📡 *Channel Status Updates*\n\n`
              out += `📅 Since: ${new Date(opts.since * 1000).toLocaleString('id-ID')}\n`
              out += `📊 Total: ${updates?.length || 0}\n\n`
  
              if (!updates?.length) {
                  out += `_Gak maujood hai update._`
              } else {
                  for (const u of updates) {
                      out += `• \`${u.serverId || '-'}\` — ${u.type || '-'}\n`
                  }
              }
  
              return m.reply(out)
          } catch (e) {
              return m.reply(`❌ ${e?.message || e}`)
          }
      }
  
      // ============================================================
      // .csq — Posting sawal status
      // ============================================================
      if (cmd === 'csq' || cmd === 'csquestion') {
          const q = m.quoted || m
          const hasImage = q?.message?.imageMessage
  
          if (!hasImage) {
              return m.reply(
                  `📌 *Sawal Status*\n\n` +
                  `Sawal status *Zaroori hai* upar media (tasveer/video).\n\n` +
                  `*Istemal ka tareeqa:*\n` +
                  `• Reply tasveer + \`${usedPrefix}csq <sawal>\`\n\n` +
                  `*Contoh:*\n` +
                  `• Reply tasveer: \`${usedPrefix}csq Ask kya sirf ke bare mein bot\``
              )
          }
  
          try {
              const buffer = await q.download()
  
              const posted = await conn.sendNewsletterStatus(DEFAULT_CHANNEL, {
                  image: buffer,
                  caption: text || '',
                  question: {
                      text: text || 'Ask kya sirf'
                  }
              })
  
              return m.reply(
                  `✅ *Sawal Status Sent!*\n\n` +
                  `🆔 Server ID: \`${posted?.newsletterStatusServerId || 'pending'}\`\n` +
                  `❓ Sawal: ${text || 'Ask kya sirf'}\n\n` +
                  `_Follower bakal sakta hai jawab seedha se status._`
              )
          } catch (e) {
              return m.reply(`❌ ${e?.message || e}`)
          }
      }
  }
  
  // ============================================================
  // META
  // ============================================================
  
  handler.help = [
      'cs <teks>',
      'cs (reply media)',
      'cscheck',
      'cslist [--before|--after|--count]',
      'csreact <id> <emoji>',
      'csrevoke <id>',
      'csu [--since <ts>]',
      'csq (reply gambar)'
  ]
  handler.tags = ['tools', 'channel']
  handler.command = /^(cs|channelstatus|cscheck|cslist|csreact|csrevoke|csu|csupdates|csq|csquestion)$/i
  handler.owner = true
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
