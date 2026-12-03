// cr: Abdul MD
// lib/voip.js — Engine panggilan awaz (VoipClient) ke liye .playcall. Opsional: istemal hota hai agar Package Baileys jo Installed
// menyediakannya (mis. fork @itsliaaa/baileys). Agar nahi maujood hai, .playcall automatic playing gana ke taur par audio normal.
'use strict'

const CANDIDATES = ['@itsliaaa/baileys', 'baileys-caller', 'baileys', '@whiskeysockets/baileys']

function findClass() {
  for (const name of CANDIDATES) {
    try {
      const mod = require(name)
      const C = mod.VoipClient || (mod.default && mod.default.VoipClient)
      if (typeof C === 'function') return { C, name }
    } catch {}
  }
  return null
}

async function init(sock) {
  if (global.voipSock === sock) return !!global.voipClient
  const hit = findClass()
  if (!hit) {
    global.voipClient = null
    return false
  }
  try {
    try { await global.voipClient?.disconnect?.() } catch {}
    const c = new hit.C()
    if (typeof c.connectWithSocket !== 'function') throw new Error('VoipClient baghair connectWithSocket')
    await c.connectWithSocket(sock)
    global.voipClient = c
    global.voipSock = sock
    console.log(`[VOIP] Engine panggilan on (${hit.name})`)
    return true
  } catch (err) {
    global.voipClient = null
    console.log('[VOIP] nakaam enabling Engine panggilan:', err.message)
    return false
  }
}

module.exports = { init, findClass }
