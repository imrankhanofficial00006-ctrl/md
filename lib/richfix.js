// cr: Abdul MD
// =====================================================================
// lib/richfix.js — paigham RICH (Card HTML / AI rich) seedha SHOW baghair Button "Download karein"
//
// Penyebab "zaroori hai pencet download karein": WhatsApp menahan paigham richResponseMessage jo naya received pahunch gaya
// Receiver pressing Download karein. Library rich asli (AIRich, lib/ext/lib/wraper-send/rich-send.js) mengakali ye
// ke sath "bypassDownload": baad paigham Sent, paigham jo SAMA seedha mein-EDIT khud
// (protocolMessage type 14 mein mein botForwardedMessage) is liye klien menganggapnya ho chuka terunduh.
//
// Module ye installing step wo EK BAAR mein sock.relayMessage, toh valid hai ke liye Sab Sender rich:
// Card UI (lib/richui.js), game HTML (plugins/game/*), feature engine (AIRich / MessageBuilder, wagera).
//
//  Band karein (nahi disarankan): global.richAutoRender = false
// =====================================================================
'use strict'

const crypto = require('crypto')

let baileys = null
try { baileys = require('@whiskeysockets/baileys') } catch {}

// ID paigham gaya WhatsApp (3EB0....). Reserve agar Baileys Version purana nahi ke paas hai generateMessageIDV2.
function newId(sock) {
  try {
    if (baileys && typeof baileys.generateMessageIDV2 === 'function') return baileys.generateMessageIDV2(sock?.user?.id)
    if (baileys && typeof baileys.generateMessageID === 'function') return baileys.generateMessageID()
  } catch {}
  return '3EB0' + crypto.randomBytes(14).toString('hex').toUpperCase()
}

// JSON ke sath Character non-ASCII mein-escape (\uXXXX): Safe read kiya gaya parser klien WhatsApp
const stringifyEscaped = (obj) => JSON.stringify(obj).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))

// metadata verifikasi jaise par paigham rich asli (fill karein Random: sirf penanda Shape, nahi divalidasi server)
function verificationMetadata() {
  const blob = (tag, size) => Buffer.concat([Buffer.from(tag), crypto.randomBytes(Math.max(0, size - tag.length))]).toString('base64')
  return {
    proofs: [{
      version: 1,
      useCase: 1,
      signature: blob('Abdul MD.RichSignature', 64),
      certificateChain: [blob('Abdul MD.RichCertificate', 684), blob('Abdul MD.RichCertificate', 892)]
    }]
  }
}

// paigham rich jo le kar ja raha hai data Response? -> return karein richResponseMessage-
function richOf(message) {
  const r = message && message.botForwardedMessage && message.botForwardedMessage.message && message.botForwardedMessage.message.richResponseMessage
  if (!r || !r.unifiedResponse) return null
  const d = r.unifiedResponse.data
  return d && d.length ? r : null
}

// paigham edit (protocolMessage type 14 di mein botForwardedMessage)? -> id paigham jo diedit
function editTargetOf(message) {
  const p = message && message.botForwardedMessage && message.botForwardedMessage.message && message.botForwardedMessage.message.protocolMessage
  return p && p.key ? p.key.id : null
}

function buildEdit(jid, id, message) {
  return {
    botForwardedMessage: {
      message: {
        protocolMessage: { key: { remoteJid: jid, fromMe: true, id }, type: 14, editedMessage: message }
      }
    }
  }
}

const enabled = () => global.richAutoRender !== false

function install(sock) {
  if (!sock || sock.__richfix || typeof sock.relayMessage !== 'function') return sock
  sock.__richfix = true
  const orig = sock.relayMessage.bind(sock)
  const pending = new Map() // id paigham rich -> timer edit automatic

  sock.relayMessage = async function relayMessage(jid, message, opts = {}) {
    // Sender jo ho chuka mengedit khud (AIRich / MessageBuilder): cancel karein edit automatic agar nahi dobel
    const target = editTargetOf(message)
    if (target && pending.has(target)) {
      clearTimeout(pending.get(target))
      pending.delete(target)
    }

    const res = await orig(jid, message, opts)

    try {
      if (enabled() && !opts.__noBypass && richOf(message)) {
        const id = (opts && opts.messageId) || (typeof res === 'string' ? res : null)
        if (id && !pending.has(id)) {
          // thora intezar karein: agar Sender mengedit khud, edit automatic cancelled upar
          const t = setTimeout(() => {
            pending.delete(id)
            orig(jid, buildEdit(jid, id, message), { messageId: newId(sock), __noBypass: true }).catch((err) => console.log('[RICHFIX] edit bypass nakaam:', err.message))
          }, 250)
          if (t.unref) t.unref()
          pending.set(id, t)
          if (pending.size > 200) pending.delete(pending.keys().next().value)
        }
      }
    } catch (err) {
      console.log('[RICHFIX]', err.message)
    }
    return res
  }
  return sock
}

module.exports = { install, newId, stringifyEscaped, verificationMetadata, buildEdit, richOf }
