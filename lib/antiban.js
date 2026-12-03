// cr: Abdul MD
// lib/antiban.js — Smart Anti-Ban & Anti-Call Protection Shield
'use strict'

const lastHit = new Map()

function attach(sock, opts = {}) {
  if (!sock || sock.__abdulAntiBan) return
  sock.__abdulAntiBan = true
  const rejectCalls = opts.rejectCalls !== false

  if (rejectCalls && sock.ev) {
    sock.ev.on('call', async (calls) => {
      for (const call of calls || []) {
        if (call.status !== 'offer') continue
        try {
          if (typeof sock.rejectCall === 'function') {
            await sock.rejectCall(call.id, call.from)
          }
          await sock.sendMessage(call.from, {
            text: '📵 *Abdul MD Anti-Call Shield:*\nBot par call karne ki ijazat nahi hai. Sirf WhatsApp message/commands bhejein.'
          }).catch(() => {})
        } catch {}
      }
    })
  }
}

function checkCooldown(jid, ms = 1500) {
  const now = Date.now()
  const prev = lastHit.get(jid) || 0
  if (now - prev < ms) return false
  lastHit.set(jid, now)
  if (lastHit.size > 5000) lastHit.clear()
  return true
}

module.exports = { attach, checkCooldown }
