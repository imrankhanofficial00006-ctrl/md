// cr: Abdul MD
// Backup folder Session WhatsApp (save hota hai local sirf).

import fs from 'fs'
import path from 'path'

const SRC = 'database/kernel/session'
const DEST = 'database/kernel/backup-session'
const KEEP = 3
const EVERY_MS = 6 * 3600_000

const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)

export function backupSessionNow() {
    if (!fs.existsSync(path.join(SRC, 'creds.json'))) return null // abhi nahi login: maujood nahi hai jo dibackup
    const target = path.join(DEST, stamp())
    try {
        fs.mkdirSync(DEST, { recursive: true })
        fs.cpSync(SRC, target, { recursive: true })

        // play karein: save karein KEEP salinan Latest sirf
        const all = fs.readdirSync(DEST).sort()
        for (const old of all.slice(0, Math.max(0, all.length - KEEP))) {
            fs.rmSync(path.join(DEST, old), { recursive: true, force: true })
        }
        return target
    } catch (e) {
        console.log(`[ BACKUP ] Failed backup Session: ${e.message}`)
        return null
    }
}

let timer = null
/** Run karein bohot abhi phir har 6 jam. Safe dipanggil repeating (nahi menumpuk timer). */
export function startSessionBackup() {
    if (timer) return
    backupSessionNow()
    timer = setInterval(backupSessionNow, EVERY_MS)
    timer.unref?.()
}

/**
 * Clean session: delete karein Session enkripsi jo damaged/menumpuk (penyebab "Bad MAC") BAGHAIR logout.
 * Jo deleted: session-*, sender-key-*, sender-key-memory-* (file .json folder mein session).
 * creds.json, pre-key, app-state, aur folder jadibot NAHI disentuh. Session created repeat automatic
 * waqt maujood hai Message enter karein (kuch Message pehla sakta tertunda).
 * Used ki taraf se command .clearsession (owner) aur `npm run clean-session` (bot mein Condition Dead).
 */
const CLEANABLE = /^(session-|sender-key-|sender-key-memory-).*\.json$/

export function cleanSessionFiles(dir = SRC) {
    const root = path.resolve(dir)
    if (!fs.existsSync(root)) return { found: false, files: 0, bytes: 0, failed: 0 }

    let files = 0, bytes = 0, failed = 0
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
        if (!entry.isFile() || !CLEANABLE.test(entry.name)) continue
        const file = path.join(root, entry.name)
        try {
            const size = fs.statSync(file).size
            fs.rmSync(file, { force: true })
            files++
            bytes += size
        } catch {
            failed++
        }
    }
    return { found: true, files, bytes, failed }
}
