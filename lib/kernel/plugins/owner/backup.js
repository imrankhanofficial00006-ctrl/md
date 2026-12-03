// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { createZip } from '../../lib/core/file.js'

const EXCLUDE_ROOT = [
    'node_modules',
    '.file-backups',
    'session',
    'package-lock.json',
    'yarn.lock',
    '.npm',
    '.cache',
    'Trash',
    'backup-db'
]

const EXCLUDE_ANYWHERE = ['node_modules']
// folder runtime mein mein database/ (Session login, backup, cache, temporary) nahi shamil hon backup
const EXCLUDE_NESTED = ['database/kernel/session', 'database/kernel/backup-db', 'database/kernel/backup-session', 'database/kernel/file-backups', 'database/kernel/update-backups', 'database/kernel/tmp', 'database/kernel/cache']

function collectFiles(dir, base = '') {
    const files = []

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!base && EXCLUDE_ROOT.includes(entry.name)) continue
        if (EXCLUDE_ANYWHERE.includes(entry.name)) continue

        const name = base ? `${base}/${entry.name}` : entry.name
        if (EXCLUDE_NESTED.includes(name)) continue
        const fullPath = path.join(dir, entry.name)

        if (entry.isDirectory()) {
            files.push(...collectFiles(fullPath, name))
        } else if (entry.isFile()) {
            files.push({ name, data: fs.readFileSync(fullPath), date: fs.statSync(fullPath).mtime })
        }
    }

    return files
}

let handler = async (m, { sock, jid, sender, reply }) => {
    if (m.fromMe) return // chat se number bot khud: abaikan

    const inGroup = m.isGroup
    const target = inGroup ? sender : jid
    const options = inGroup ? {} : { quoted: m }

    try {
        await sock.sendMessage(target, { text: 'Wait....' }, options)
    } catch {
        return reply('[ ! ] Backup nahi sakta hai bheja gaya chat mein Private aap. Chat bot mein private pehle, phir repeat karein perintahnya.')
    }

    const zipName = `${global.namebot.replace(/\s+/g, '_')}.zip`

    try {
        const files = collectFiles('.')
        if (!files.length) return sock.sendMessage(target, { text: 'Nahi maujood hai file jo sakta hai dibackup.' }, options)

        await sock.sendMessage(target, {
            document: createZip(files),
            fileName: zipName,
            mimetype: 'application/zip'
        }, options)

        if (inGroup) {
            await sock.sendMessage(jid, {
                text: `Backup ho chuka bheja gaya chat mein Private aap.`,
                mentions: [sender]
            }, { quoted: m })
        }
    } catch (e) {
        console.error(e)
        await sock.sendMessage(target, { text: 'Backup nakaam.' }, options).catch(() => null)
        if (inGroup) await reply('[ ! ] Backup nakaam, check karein log server.').catch(() => null)
    }
}

handler.command = ['backup']
handler.tags = ['owner']
handler.owner = true

export default handler
