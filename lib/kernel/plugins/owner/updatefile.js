// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import os from 'os'
import { execFile } from 'child_process'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../..')
const BACKUP_DIR = path.join(ROOT, 'database', 'file-backups')
const TITLE = 'File Manager'

const ALLOWED_EXT = ['.js', '.mjs', '.cjs', '.json', '.md', '.txt', '.html']
// db/ diblok: db.json held mein Memory bot aur likha gaya repeat har maujood hai Change
const BLOCKED_DIRS = ['session', 'node_modules', 'plugins', 'database', 'db']
const KEEP_BACKUPS = 5
const MAX_FILE = 5 * 1024 * 1024

const USAGE = `*Update karein file bot* (is ke ilawa plugins)

1) Ke zariye file
Bhejein / reply file phir type karein:
.updatefile (naam file = naam aslinya, folder mein bunyadi)
.updatefile lib/myfunc.js

2) Ke zariye code ketikan
.updatefile index.js
<isi kode di baris bawah>

3) Paigham ko reply karein contains code
.updatefile handler.js

Add karein --restart mein end agar bot zaroorat hai restart automatic (zaroorat hai pm2 / panel jo auto-restart).

Baqi:
.getfile handler.js (lein file waqt ye)
.restorefile handler.js (return karein Version pehle wala)

Ke liye plugin istemal karein .addplugin`

function resolveTarget(input = '') {
    const name = input.replace(/\\/g, '/').replace(/^\.?\/+/, '')
    if (!name || !/^[\w\-./]+$/.test(name)) return { error: 'Naam / path file ghalat hai. Istemal karein Letter, number, _ - . aur /' }

    const full = path.resolve(ROOT, name)
    if (!full.startsWith(ROOT + path.sep)) return { error: 'Path bahar folder bot rejected.' }

    const rel = path.relative(ROOT, full).replace(/\\/g, '/')
    const parts = rel.split('/')
    if (parts.some(p => p.startsWith('.'))) return { error: 'File / folder tersembunyi nahi ijazat tabdeel kiya gaya.' }
    if (parts[0] === 'plugins') return { error: 'Ke liye file folder mein plugins istemal karein .addplugin' }
    if (BLOCKED_DIRS.includes(parts[0])) return { error: `Folder ${parts[0]} nahi ijazat tabdeel kiya gaya.` }
    if (!ALLOWED_EXT.includes(path.extname(rel).toLowerCase())) {
        return { error: `Ekstensi zaroori hai ghalat ek se: ${ALLOWED_EXT.join(' ')}` }
    }
    return { full, rel }
}

// ─── backup ────────────────────────────────────────────────────────────────

const backupKey = rel => rel.replace(/\//g, '__') + '.'

function listBackups(rel) {
    if (!fs.existsSync(BACKUP_DIR)) return []
    const key = backupKey(rel)
    const stamp = f => Number(f.slice(key.length, -4))
    return fs.readdirSync(BACKUP_DIR)
        .filter(f => f.startsWith(key) && f.endsWith('.bak') && /^\d+$/.test(f.slice(key.length, -4)))
        .sort((a, b) => stamp(b) - stamp(a))
}

function makeBackup(rel, full) {
    if (!fs.existsSync(full)) return false
    fs.mkdirSync(BACKUP_DIR, { recursive: true })
    fs.copyFileSync(full, path.join(BACKUP_DIR, `${backupKey(rel)}${Date.now()}.bak`))
    for (const old of listBackups(rel).slice(KEEP_BACKUPS)) {
        fs.unlinkSync(path.join(BACKUP_DIR, old))
    }
    return true
}

// ─── validasi ──────────────────────────────────────────────────────────────

function checkSyntax(code, rel) {
    const ext = path.extname(rel).toLowerCase()
    if (ext === '.json') {
        JSON.parse(code)
        return Promise.resolve()
    }
    if (!['.js', '.mjs', '.cjs'].includes(ext)) return Promise.resolve()

    // project ye ESM ("type": "module"), toh .js checked ke taur par .mjs
    const tmp = path.join(os.tmpdir(), `syntax_${Date.now()}${ext === '.cjs' ? '.cjs' : '.mjs'}`)
    fs.writeFileSync(tmp, code)
    return new Promise((resolve, reject) => {
        execFile(process.execPath, ['--check', tmp], (err, _out, stderr) => {
            try { fs.unlinkSync(tmp) } catch {}
            if (!err) return resolve()
            const msg = String(stderr || err.message).split(tmp).join(rel).trim().slice(0, 700)
            reject(new Error(msg))
        })
    })
}

// ─── helper paigham ──────────────────────────────────────────────────────────

function pickDoc(m) {
    if (m.mtype === 'documentMessage') return { fileName: m.msg?.fileName || '', download: m.download }
    if (m.quoted?.mtype === 'documentMessage') return { fileName: m.quoted.fileName || '', download: m.quoted.download }
    return null
}

function cleanCode(code = '') {
    return code
        .replace(/^\s*```[a-z]*[ \t]*\r?\n?/i, '')
        .replace(/\r?\n?```\s*$/, '')
        .trim()
}

function restartNote(rel, restart) {
    if (restart) return '🔄 Bot restart sebentar dobara...'
    if (rel === 'config.js') return '✔️ Seedha valid hai (config.js mein-reload automatic).'
    if (rel === 'package.json') return '⚠️ Run karein npm install, phir restart bot.'
    if (/\.(m|c)?js$/.test(rel)) return '⚠️ Zaroorat restart bot taake valid hai (add karein --restart, ya restart manual).'
    return ''
}

function scheduleRestart() {
    setTimeout(() => process.exit(0), 1500)
}

// ─── commands ──────────────────────────────────────────────────────────────

async function updateFile(m, { firstToken, rest, restart, notifReply }) {
    const doc = pickDoc(m)
    let target, code

    if (doc) {
        const hasExt = ALLOWED_EXT.includes(path.extname(firstToken).toLowerCase())
        const relPath = hasExt
            ? firstToken
            : (firstToken ? `${firstToken}/` : '') + (doc.fileName || '')
        target = resolveTarget(relPath)
        if (target.error) return notifReply(target.error, TITLE)
        const buffer = await doc.download()
        if (buffer.length > MAX_FILE) return notifReply('File bohot bada hai (Max 5 MB).', TITLE)
        code = buffer.toString('utf8')
    } else {
        if (!firstToken) return notifReply(USAGE, TITLE)
        target = resolveTarget(firstToken)
        if (target.error) return notifReply(target.error, TITLE)
        code = rest || m.quoted?.text || ''
    }

    code = cleanCode(code)
    if (!code) return notifReply(USAGE, TITLE)

    const { full, rel } = target

    try {
        await checkSyntax(code, rel)
    } catch (e) {
        return notifReply(`Code ghalat hai, file Nahi tabdeel kiya gaya.\n\n${e.message}`, TITLE)
    }

    const existed = fs.existsSync(full)
    const backedUp = makeBackup(rel, full)
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.writeFileSync(full, code + '\n')

    const note = restartNote(rel, restart)
    await notifReply(
        `✅ ${rel} ${existed ? 'updated' : 'created'}\n` +
        (backedUp ? `💾 Version purana save hota hai (.restorefile ${rel})\n` : '') +
        (note ? `\n${note}` : ''),
        TITLE
    )
    if (restart) scheduleRestart()
}

async function restoreFile(m, { firstToken, restart, notifReply }) {
    if (!firstToken) return notifReply('Example:\n.restorefile handler.js', TITLE)
    const target = resolveTarget(firstToken)
    if (target.error) return notifReply(target.error, TITLE)

    const { full, rel } = target
    const [latest] = listBackups(rel)
    if (!latest) return notifReply(`Abhi nahi maujood hai backup ke liye ${rel}.`, TITLE)

    const code = fs.readFileSync(path.join(BACKUP_DIR, latest), 'utf8')
    try {
        await checkSyntax(code, rel)
    } catch (e) {
        return notifReply(`Backup nahi lolos check karein, nahi dipulihkan.\n\n${e.message}`, TITLE)
    }

    makeBackup(rel, full) // Version abhi toh backup, toh sakta hai mein-restore back
    fs.writeFileSync(full, code)
    fs.unlinkSync(path.join(BACKUP_DIR, latest))

    const note = restartNote(rel, restart)
    await notifReply(`↩️ ${rel} returned ke Version pehle wala.${note ? `\n\n${note}` : ''}`, TITLE)
    if (restart) scheduleRestart()
}

async function getFile(m, { conn, firstToken, notifReply }) {
    if (!firstToken) return notifReply('Example:\n.getfile handler.js', TITLE)
    const target = resolveTarget(firstToken)
    if (target.error) return notifReply(target.error, TITLE)
    if (!fs.existsSync(target.full)) return notifReply(`${target.rel} nahi mila.`, TITLE)

    await conn.sendMessage(m.chat, {
        document: fs.readFileSync(target.full),
        fileName: path.basename(target.rel),
        mimetype: target.rel.endsWith('.json') ? 'application/json' : 'text/plain'
    }, { quoted: m })
}

let handler = async (m, { sock: conn, command, text }) => {
    const notifReply = (t, title = 'Notification') => conn.sendMessage(m.chat, { text: `*${title}*\n\n${t}` }, { quoted: m })
    try {
        let raw = (text || '').replace(/^\s+/, '')

        let restart = false
        raw = raw.replace(/(^|\s)--restart\b/gi, (_, sp) => { restart = true; return sp })
        raw = raw.replace(/^\s+/, '')

        const firstToken = raw.match(/^\S*/)[0]
        const rest = raw.slice(firstToken.length).replace(/^[ \t]*\r?\n?/, '')
        const ctx = { conn, firstToken, rest, restart, notifReply }

        if (/^(update|up|set)/.test(command)) return await updateFile(m, ctx)
        if (/^restore/.test(command)) return await restoreFile(m, ctx)
        return await getFile(m, ctx)
    } catch (e) {
        console.error(e)
        await notifReply(`${e.name}: ${e.message}`, 'File Manager Error')
    }
}

handler.command = ['updatefile', 'getfile', 'restorefile']
handler.tags = ['owner']
handler.owner = true

export default handler
