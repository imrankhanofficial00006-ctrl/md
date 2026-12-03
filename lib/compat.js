// cr: Abdul MD
// lib/compat.js — check karein kompatibilitas Baileys (Version + Function jo istemal hota hai feature bot). Destination: nahi maujood hai surprise.
const path = require('path')
const fs = require('fs')

const CAPS = [
  ['Saluran: info & ikuti', ['newsletterMetadata', 'newsletterFollow', 'newsletterUnfollow']],
  ['Saluran: kelola', ['newsletterCreate', 'newsletterUpdateName', 'newsletterUpdateDescription', 'newsletterUpdatePicture']],
  ['Saluran: reaksi & senyap', ['newsletterReactMessage', 'newsletterMute', 'newsletterUnmute']],
  ['Grup: kelola member', ['groupParticipantsUpdate', 'groupSettingUpdate', 'groupMetadata']],
  ['Grup: pengaturan lanjut', ['groupToggleEphemeral', 'groupMemberAddMode', 'groupJoinApprovalMode', 'groupRequestParticipantsList', 'groupRequestParticipantsUpdate']],
  ['Pesan: kirim & kirim ulang', ['sendMessage', 'relayMessage', 'waUploadToServer']]
]

function baileysVersion() {
  for (const name of ['@whiskeysockets/baileys', 'baileys']) {
    try {
      let dir = path.dirname(require.resolve(name))
      for (let i = 0; i < 6; i++) {
        const f = path.join(dir, 'package.json')
        if (fs.existsSync(f)) {
          const j = JSON.parse(fs.readFileSync(f, 'utf8'))
          if (j.name === name) return `${name}@${j.version}`
        }
        dir = path.dirname(dir)
      }
    } catch {}
  }
  return 'nahi terbaca'
}

function report(sock) {
  let proto = null
  try {
    proto = require('@whiskeysockets/baileys').proto
  } catch {}
  const msgProto = proto?.Message?.prototype || {}
  const items = CAPS.map(([label, fns]) => {
    const missing = fns.filter((f) => typeof sock?.[f] !== 'function')
    return { label, ok: !missing.length, missing }
  })
  items.push({ label: 'Status Group (.swgc)', ok: 'groupStatusMessageV2' in msgProto, missing: ['groupStatusMessageV2'] })
  items.push({ label: 'Paigham interaktif (Button)', ok: !!proto?.Message?.InteractiveMessage, missing: ['InteractiveMessage'] })
  return { version: baileysVersion(), node: process.version, items, allOk: items.every((i) => i.ok) }
}

let logged = false
function logOnce(sock) {
  if (logged) return
  logged = true
  try {
    const r = report(sock)
    const bad = r.items.filter((i) => !i.ok)
    console.log(`[COMPAT] ${r.version} • Node ${r.node} • ${bad.length ? `zaroorat Attention: ${bad.map((b) => b.label).join(', ')} (type karein .cekbaileys)` : 'sab feature supported'}`)
  } catch (e) {
    console.log('[COMPAT] nakaam checking:', e.message)
  }
}

module.exports = { report, logOnce, baileysVersion }
