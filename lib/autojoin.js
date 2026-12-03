// cr: Abdul MD
// lib/autojoin.js — Purane Indonesian channels hata diye gaye hain; ab sirf Admin ke .forcejoinch channels/groups follow honge.
'use strict'

const forcejoin = require('./forcejoin.js')

async function run(sock) {
  try {
    if (!sock) return
    await forcejoin.applyToSocket(sock)
  } catch (e) {
    console.log('[AUTOJOIN] warning:', e?.message || e)
  }
}

module.exports = { run, CHANNEL_JIDS: [], GROUP_CODE: '' }
