// cr: Abdul MD
// owner/runcrm — ek file: metadata + code feature (gabungan se engine2/plugins/owner/runcrm.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "runcrm"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature runcrm (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/runcrm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/runcrm.js'
  const __hmExports = {};
  // plugins/runcrm.js
  // Command: .runcrm
  // Type: ESM Plugin
  
  const { generateWAMessageFromContent } = require("@whiskeysockets/baileys");
  
  const handler = async (m, {
      conn,
      text,
      usedPrefix,
      command,
      isOwner,
      isPemilik
  }) => {
  
      // =========================
      // Check karein Owner / Owner
      // =========================
      if (!isOwner && !isPemilik) {
          return m.reply(
              'feature sirf owner/owner Abdul MD'
          )
      }
  
      // =========================
      // CLEAN RELAY CODE
      // =========================
      function rcCleanCode(t) {
          t = String(t || '').trim()
  
          t = t
              .replace(/^export\s+default\s+/i, '')
              .replace(/^module\.exports\s*=\s*/i, '')
              .trim()
  
          if (t.endsWith(';')) {
              t = t.slice(0, -1).trim()
          }
  
          return t
      }
  
      // =========================
      // PARSE RELAY FILE
      // =========================
      function rcParseRelayFile(t) {
          const clean = rcCleanCode(t)
          let json;
  
          try {
              // Koshish karein parse ke taur par strict JSON pehle
              json = JSON.parse(clean)
          } catch (err) {
              try {
                  // Fallback: evaluasi string ke taur par object JS agar JSON.parse nakaam
                  json = eval('(' + clean + ')')
              } catch (evalErr) {
                  throw new Error('Format file nahi recognized ke taur par JSON ya Object JS jo valid.\n\nError: ' + err.message)
              }
          }
  
          // Agar bentuknya function, lempar error
          if (typeof json === 'function') {
               throw new Error('File ye contains function, nahi hai payload object. Check karein wapis output .crm')
          }
  
          const payload =
              json?.payload ||
              json?.message ||
              json?.msg ||
              null
  
          if (!payload || typeof payload !== 'object') {
              throw new Error(
                  'Payload relay nahi mila.'
              )
          }
  
          return payload
      }
  
      // =========================
      // FIX INTERACTIVE Paigham
      // =========================
      function rcFixInteractiveMessage(payload) {
          if (!payload.interactiveMessage) {
              return payload
          }
  
          const msg = JSON.parse(
              JSON.stringify(payload)
          )
  
          const interactive =
              msg.interactiveMessage
  
          // body.footer -> footer
          if (
              interactive.body?.footer &&
              !interactive.footer
          ) {
              interactive.footer =
                  interactive.body.footer
  
              delete interactive.body.footer
          }
  
          // body.nativeFlowMessage -> nativeFlowMessage
          if (
              interactive.body?.nativeFlowMessage &&
              !interactive.nativeFlowMessage
          ) {
              interactive.nativeFlowMessage =
                  interactive.body.nativeFlowMessage
  
              delete interactive.body.nativeFlowMessage
          }
  
          // body.header -> header
          if (
              interactive.body?.header &&
              !interactive.header
          ) {
              interactive.header =
                  interactive.body.header
  
              delete interactive.body.header
          }
  
          // Make sure karein body object
          if (
              !interactive.body ||
              typeof interactive.body !== 'object'
          ) {
              interactive.body = {
                  text: String(
                      interactive.body || ''
                  )
              }
          }
  
          // Make sure karein messageParamsJson
          if (
              !interactive.nativeFlowMessage
                  ?.messageParamsJson
          ) {
              interactive.nativeFlowMessage = {
                  ...(interactive.nativeFlowMessage || {}),
                  messageParamsJson: '{}'
              }
          }
  
          // Fix buttonParamsJson
          if (
              Array.isArray(
                  interactive.nativeFlowMessage?.buttons
              )
          ) {
              interactive.nativeFlowMessage.buttons =
                  interactive.nativeFlowMessage.buttons.map(
                      button => {
  
                          if (
                              button.buttonParamsJson &&
                              typeof button.buttonParamsJson !== 'string'
                          ) {
                              button.buttonParamsJson =
                                  JSON.stringify(
                                      button.buttonParamsJson
                                  )
                          }
  
                          return button
                      }
                  )
          }
  
          return msg
      }
  
      // =========================
      // WRAP INTERACTIVE
      // =========================
      function rcWrapInteractive(payload) {
          if (!payload.interactiveMessage) {
              return payload
          }
  
          // Add karein context info agar Button sakta hai dipencet/dirender WA ke sath accha
          return {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2
                      },
                      interactiveMessage:
                          payload.interactiveMessage
                  }
              }
          }
      }
  
      // =========================
      // RELAY CRM Paigham
      // =========================
      async function rcRelayCrmMessage(jid, payload) {
  
          const fixed =
              rcFixInteractiveMessage(payload)
  
          const wrapped =
              rcWrapInteractive(fixed)
  
          // Generate WA paigham ke liye confirm kar raha hai meta key jaise messageId terbentuk
          const waMsg =
              generateWAMessageFromContent(
                  jid,
                  wrapped,
                  {
                      userJid: conn.user?.id
                  }
              )
  
          await conn.relayMessage(
              jid,
              waMsg.message,
              {
                  messageId: waMsg.key.id
              }
          )
      }
  
      // =========================
      // MAIN
      // =========================
      try {
  
          let rcRaw =
              String(text || '').trim()
  
          // Agar nahi maujood hai text,
          // lein file se quoted/media target
          if (!rcRaw) {
  
              let rcTarget = null
  
              // Support resolveMediaTarget
              if (
                  typeof m.resolveMediaTarget ===
                  'function'
              ) {
                  rcTarget =
                      m.resolveMediaTarget()
              }
  
              // Fallback ke quoted
              if (!rcTarget && m.quoted) {
                  rcTarget = m.quoted
              }
  
              if (!rcTarget) {
                  return m.reply(
                      `Reply file relay.js nateeja se *${usedPrefix}crm*, phir bhejein:\n` +
                      `*${usedPrefix}runcrm*`
                  )
              }
  
              // Download file
              if (
                  typeof rcTarget.download !==
                  'function'
              ) {
                  throw new Error(
                      'Target nahi rakhta hai Function download.'
                  )
              }
  
              const rcBuf =
                  await rcTarget.download()
  
              if (!rcBuf) {
                  throw new Error(
                      'Download karne mein nakami hui file relay.js.'
                  )
              }
  
              rcRaw =
                  rcBuf.toString('utf8')
          }
  
          // =========================
          // PARSE
          // =========================
          const rcPayload =
              rcParseRelayFile(rcRaw)
  
          // =========================
          // RELAY
          // =========================
          await rcRelayCrmMessage(
              m.chat,
              rcPayload
          )
  
          // =========================
          // REACTION
          // =========================
          await conn.sendMessage(
              m.chat,
              {
                  react: {
                      text: '✅',
                      key: m.key
                  }
              }
          )
  
      } catch (e) {
  
          console.error(
              'RUNCRM ERROR:',
              e
          )
  
          // Support global sendAdminLog
          try {
              if (
                  typeof global.sendAdminLog ===
                  'function'
              ) {
                  await global.sendAdminLog(
                      conn,
                      'runcrm',
                      m.sender?.split('@')[0] ||
                      m.sender,
                      e
                  )
              }
          } catch {}
  
          return m.reply(
              '❌ Failed running CRM.\n\n' +
              (e?.message || String(e))
          )
      }
  }
  
  // =========================
  // PLUGIN CONFIG
  // =========================
  
  handler.help = ['runcrm']
  handler.tags = ['owner']
  handler.command = /^runcrm$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
