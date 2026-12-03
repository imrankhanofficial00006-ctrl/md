// cr: Abdul MD
// lib/backup.js — Silent Automated Local/Volume Database Backup (Zero WhatsApp Messages to Owner)
'use strict'

const fs = require('fs')
const path = require('path')
const config = require('../config.js')

const DB_DIR = typeof config.resolveDataPath === 'function'
  ? config.resolveDataPath('database')
  : path.join(__dirname, '..', 'database')
const BACKUP_DIR = path.join(DB_DIR, 'backups')
const MAX_LOCAL_BACKUPS = 10
const TARGET_FILES = ['referrals.json', 'premx.json', 'forcejoin.json', 'users.json', 'owners.json', 'botcustom.json', 'autoview.json', 'pairverify.json']

function buildBackupBuffer() {
  const bundle = { exportedAt: new Date().toISOString(), bot: global.botname || 'Abdul MD', files: {} }
  for (const fn of TARGET_FILES) {
    const p = path.join(DB_DIR, fn)
    if (fs.existsSync(p)) {
      try { bundle.files[fn] = JSON.parse(fs.readFileSync(p, 'utf8')) } catch {}
    }
  }
  return Buffer.from(JSON.stringify(bundle, null, 2), 'utf8')
}

// Save rotating backup silently on disk / Railway Volume (never sends WhatsApp messages/files to owner)
function saveBackupLocally() {
  try {
    fs.mkdirSync(BACKUP_DIR, { recursive: true })
    const buf = buildBackupBuffer()
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
    const outPath = path.join(BACKUP_DIR, `Abdul_MD_Backup_${stamp}.json`)
    fs.writeFileSync(outPath, buf)

    const all = fs.readdirSync(BACKUP_DIR)
      .filter((f) => f.startsWith('Abdul_MD_Backup_') && f.endsWith('.json'))
      .sort()
    while (all.length > MAX_LOCAL_BACKUPS) {
      const oldest = all.shift()
      try { fs.rmSync(path.join(BACKUP_DIR, oldest), { force: true }) } catch {}
    }
    console.log(`[BACKUP] Silent local backup saved: ${path.basename(outPath)} (${(buf.length / 1024).toFixed(1)} KB)`)
    return outPath
  } catch (err) {
    console.log('[BACKUP] Silent local backup warning:', err?.message || err)
    return null
  }
}

// Kept as a silent local backup wrapper so nothing ever auto-messages the owner's WhatsApp
async function sendBackupToOwner() {
  return !!saveBackupLocally()
}

let timer = null
function startAutoBackup(hours = 6) {
  if (timer) return
  saveBackupLocally()
  timer = setInterval(() => {
    saveBackupLocally()
  }, Math.max(1, Number(hours) || 6) * 3600 * 1000)
  if (timer.unref) timer.unref()
}

module.exports = { buildBackupBuffer, saveBackupLocally, sendBackupToOwner, startAutoBackup, BACKUP_DIR }
