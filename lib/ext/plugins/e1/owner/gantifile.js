// cr: Abdul MD
const fs   = require('fs')
const path = require('path')
const vm   = require('vm')

const pendingConfirm = new Map()

const SIZE_LIMIT = 5 * 1024 * 1024  // 5MB
const BACKUP_MAX = 5

const pluginConfig = {
    name: 'gantifile',
    alias: ['replacefile', 'updatefile'],
    category: 'owner',
    description: 'Badlein file kuch bhi server par via path',
    usage: '.gantifile <path>',
    example: '.gantifile ./data/example.json',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const AI = {
    ok:   (msg) => `✨ *${msg}*\n\n> Ai khush sakta hai help karein aap~ 💖`,
    err:  (msg) => `💔 *Aduh~ Maujood hai jo ghalat ye!*\n\n> ${msg}\n\n> Mat Surrender ya, Ai Fixed yahan! ✨`,
    warn: (msg) => `🌸 *Hmm~ Perhatiin pehle ya!*\n\n> ${msg}`,
}

// ── Danger patterns (sirf file text/code) ───────────────────────────────────
const dangerPatterns = [
    { pattern: /\beval\s*\(/,                       label: 'eval()' },
    { pattern: /\bchild_process\b/,                 label: 'child_process' },
    { pattern: /\bexec\s*\(/,                       label: 'exec()' },
    { pattern: /\bexecSync\s*\(/,                   label: 'execSync()' },
    { pattern: /\bspawn\s*\(/,                      label: 'spawn()' },
    { pattern: /\bspawnSync\s*\(/,                  label: 'spawnSync()' },
    { pattern: /\bprocess\.exit\s*\(/,              label: 'process.exit()' },
    { pattern: /\bprocess\.env\b/,                  label: 'process.env' },
    { pattern: /fs\s*\.\s*(unlink|rmdir|rm)\s*\(/,  label: 'fs.unlink/rmdir/rm()' },
    { pattern: /require\s*\(\s*['"`]child_process/, label: "require('child_process')" },
    { pattern: /rm\s+-rf/,                          label: 'rm -rf' },
    { pattern: /\bdropDatabase\b|\bdropCollection\b/,label: 'drop database/collection' },
    { pattern: /\bformatC\b/,                       label: 'format disk' },
    { pattern: /\b__dirname\s*\+.*\.\.[\\/]/,       label: 'path traversal' },
]

// ── Type text/code jo zaroorat hai mein-scan ─────────────────────────────────────────
const textExtensions = new Set([
    '.js', '.ts', '.json', '.txt', '.html', '.css',
    '.md', '.env', '.sh', '.py', '.php', '.rb', '.yml', '.yaml'
])

function isTextFile(filename) {
    const ext = path.extname(filename).toLowerCase()
    return textExtensions.has(ext)
}

function isBinaryContent(buffer) {
    const sample = buffer.slice(0, 512)
    for (const byte of sample) {
        if (byte === 0x00) return true
    }
    return false
}

// ── Scan danger ───────────────────────────────────────────────────────────────
function scanDangers(content) {
    const text = typeof content === 'string' ? content : content.toString('utf-8')
    return dangerPatterns.filter(d => d.pattern.test(text)).map(d => d.label)
}

// ── Backup pruning ────────────────────────────────────────────────────────────
function pruneBackups(baseName) {
    const backupDir = path.join(process.cwd(), 'backup', 'files')
    if (!fs.existsSync(backupDir)) return 0

    const files = fs.readdirSync(backupDir)
        .filter(f => f.startsWith(baseName + '_'))
        .map(f => ({ name: f, mtime: fs.statSync(path.join(backupDir, f)).mtimeMs }))
        .sort((a, b) => b.mtime - a.mtime)

    if (files.length > BACKUP_MAX) {
        files.slice(BACKUP_MAX).forEach(f => {
            try { fs.unlinkSync(path.join(backupDir, f.name)) } catch {}
        })
    }

    return Math.min(files.length, BACKUP_MAX)
}

function countBackups(baseName) {
    const backupDir = path.join(process.cwd(), 'backup', 'files')
    if (!fs.existsSync(backupDir)) return 0
    return fs.readdirSync(backupDir).filter(f => f.startsWith(baseName + '_')).length
}

// ── Syntax check via vm.Script ────────────────────────────────────────────────
function validateJS(code) {
    try {
        new vm.Script(code)
        return { valid: true }
    } catch (e) {
        return { valid: false, error: e.message }
    }
}

// ── JSON check ────────────────────────────────────────────────────────────────
function validateJSON(content) {
    try {
        JSON.parse(content)
        return { valid: true }
    } catch (e) {
        return { valid: false, error: e.message }
    }
}

// ── Mime detect ───────────────────────────────────────────────────────────────
function detectMime(filename) {
    const ext = path.extname(filename).toLowerCase()
    const mimeMap = {
        '.js':   'text/javascript',
        '.ts':   'text/typescript',
        '.json': 'application/json',
        '.jpg':  'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png':  'image/png',
        '.gif':  'image/gif',
        '.webp': 'image/webp',
        '.mp4':  'video/mp4',
        '.mp3':  'audio/mpeg',
        '.ogg':  'audio/ogg',
        '.pdf':  'application/pdf',
        '.zip':  'application/zip',
        '.txt':  'text/plain',
        '.html': 'text/html',
        '.css':  'text/css',
        '.env':  'text/plain',
        '.md':   'text/markdown',
        '.sh':   'text/x-shellscript',
        '.py':   'text/x-python',
        '.yml':  'text/yaml',
        '.yaml': 'text/yaml',
    }
    return mimeMap[ext] || 'application/octet-stream'
}

// ── Format size ───────────────────────────────────────────────────────────────
function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

// ── Core replace ──────────────────────────────────────────────────────────────
async function executeReplace(m, { targetPath, newContent }) {
    const rootDir   = process.cwd()
    const baseName  = path.basename(targetPath)
    const relTarget = path.relative(rootDir, targetPath)
    const isNewFile = !fs.existsSync(targetPath)
    const mime      = detectMime(baseName)
    const ext       = path.extname(baseName).toLowerCase()
    const now       = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })

    let backupPath    = null
    let oldSize       = 0
    let backupCount   = 0

    try {
        const targetDir = path.dirname(targetPath)
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true })

        if (!isNewFile) {
            oldSize = fs.statSync(targetPath).size

            const backupDir = path.join(rootDir, 'backup', 'files')
            if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true })

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
            backupPath = path.join(backupDir, `${baseName}_${timestamp}`)
            fs.copyFileSync(targetPath, backupPath)

            backupCount = pruneBackups(baseName)
        }

        fs.writeFileSync(targetPath, newContent)
        m.react('✅')

        const sizeDiff   = isNewFile ? '' : (() => {
            const diff = newContent.length - oldSize
            return diff > 0 ? `+${formatSize(diff)}` : `-${formatSize(Math.abs(diff))}`
        })()

        let replyText =
            `🌸✨ *ꜰɪʟᴇ ${isNewFile ? 'ʙᴇʀʜᴀsɪʟ ᴅɪᴛᴀᴍʙᴀʜ' : 'ʙᴇʀʜᴀsɪʟ ᴅɪɢᴀɴᴛɪ'}* ✨🌸\n\n` +
            `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ ꜰɪʟᴇ* 」\n` +
            `┃ 📝 ɴᴀᴍᴀ   : \`${baseName}\`\n` +
            `┃ 📁 ᴘᴀᴛʜ   : \`${relTarget}\`\n` +
            `┃ 🗂️  ᴛɪᴘᴇ   : \`${ext || 'unknown'}\` — \`${mime}\`\n` +
            `┃ 📊 ᴜᴋᴜʀᴀɴ : \`${formatSize(newContent.length)}\``

        if (!isNewFile) {
            replyText += ` (pehle: \`${formatSize(oldSize)}\`, selisih: \`${sizeDiff}\`)`
        }

        replyText += `\n┃ 🕐 ᴡᴀᴋᴛᴜ   : \`${now}\`\n`

        if (!isNewFile && backupPath) {
            const relBackup = path.relative(rootDir, backupPath)
            replyText +=
                `┃ 💾 ʙᴀᴄᴋᴜᴘ  : \`${relBackup}\`\n` +
                `┃ 📦 sᴛᴏᴄᴋ   : \`${backupCount}/${BACKUP_MAX} backup Saved\`\n`
        }

        replyText += `╰┈┈⬡\n\n`
        replyText += isNewFile
            ? `> Yeay~ File naya kamyab shamil kiya gaya sama Ai! 💖✨`
            : `> Yeay~ File purana ho chuka change kiya ja sakta hai sama Ai! Backup Safe Saved~ 💖✨`

        return m.reply(replyText)

    } catch (error) {
        m.react('❌')
        return m.reply(AI.err(`Nakaam waqt likh raha hai file!\n> ${error.message}`))
    }
}

// ── Handler bunyadi ─────────────────────────────────────────────────────────────
async function handler(m, { sock }) {
    const quoted = m.quoted
    const args   = m.args || []

    if (!quoted || !args[0]) {
        return m.reply(
            `🌸✨ *ʜᴀɪ~ ɪɴɪ ɢᴀɴᴛɪꜰɪʟᴇ!* ✨🌸\n\n` +
            `> Reply file/tasveer/Document/text ke sath caption:\n\n` +
            `┃ \`${m.prefix}gantifile <path>\` — Badlein file mein path wo\n\n` +
            `*📌 Misaal:*\n` +
            `┃ \`${m.prefix}gantifile ./data/example.json\`\n` +
            `┃ \`${m.prefix}gantifile ./config.js\`\n` +
            `┃ \`${m.prefix}gantifile ./plugins/owner/ping.js\`\n` +
            `┃ \`${m.prefix}gantifile database/main.json\`\n\n` +
            `*🛡️ Security:*\n` +
            `┃ ✅ Syntax check automatic ke liye \`.js\`\n` +
            `┃ ✅ Validasi format ke liye \`.json\`\n` +
            `┃ ✅ Scan code dangerous ke liye file text/code\n` +
            `┃ ✅ Confirm ke liye file > 5MB\n` +
            `┃ ✅ Backup automatic pehle change kiya ja sakta hai (max ${BACKUP_MAX} per file)\n\n` +
            `⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ:*\n` +
            `> Path zaroori hai di mein direktori bot ya~`
        )
    }

    const rawPath    = args[0].replace(/^\.\//, '').replace(/\\/g, '/')
    const targetPath = path.resolve(process.cwd(), rawPath)
    const rootDir    = process.cwd()

    if (!targetPath.startsWith(rootDir)) {
        m.react('❌')
        return m.reply(
            `💔 *Aduh~ Path- nahi ijazat ye!*\n\n` +
            `> Path nahi ijazat bahar direktori bot!\n` +
            `> \`${rawPath}\` → rejected Ai~ 🚫`
        )
    }

    const hasMedia = quoted.isMedia
    const hasText  = !hasMedia && (quoted.text || quoted.body)

    if (!hasMedia && !hasText) {
        m.react('❌')
        return m.reply(
            `💔 *Aduh~ Nahi maujood hai Content ye!*\n\n` +
            `> Nahi maujood hai Content jo sakta hai istemal hota hai.\n` +
            `> Reply file, tasveer, video, ya paigham text ya~ 🌸`
        )
    }

    m.react('🕕')

    // ── Download Content ───────────────────────────────────────────────────────
    let newContent
    if (hasMedia) {
        try {
            newContent = await quoted.download()
        } catch (e) {
            m.react('❌')
            return m.reply(AI.err(`Nakaam download file- ye~\n> ${e.message}`))
        }
    } else {
        newContent = Buffer.from(quoted.text || quoted.body, 'utf-8')
    }

    if (!newContent || newContent.length === 0) {
        m.react('❌')
        return m.reply(
            `💔 *Content khali ye~*\n\n` +
            `> File jo bheja gaya nahi maujood hai isinya.\n` +
            `> Koshish karein bhejein repeat ya~ 🌸`
        )
    }

    // ── Size limit ────────────────────────────────────────────────────────────
    if (newContent.length > SIZE_LIMIT) {
        const sizeMB    = (newContent.length / 1024 / 1024).toFixed(2)
        const baseName  = path.basename(targetPath)
        const relTarget = path.relative(rootDir, targetPath)
        const mime      = detectMime(baseName)

        pendingConfirm.set(m.sender, { targetPath, newContent, type: 'size' })
        setTimeout(() => pendingConfirm.delete(m.sender), 60_000)

        m.react('⚠️')
        return m.reply(
            `⚠️ *ᴜᴋᴜʀᴀɴ ꜰɪʟᴇ ᴍᴇʟᴇʙɪʜɪ ʙᴀᴛᴀs!*\n\n` +
            `╭┈┈⬡「 📊 *ɪɴꜰᴏ ꜰɪʟᴇ* 」\n` +
            `┃ 📝 ɴᴀᴍᴀ  : \`${baseName}\`\n` +
            `┃ 📁 ᴘᴀᴛʜ  : \`${relTarget}\`\n` +
            `┃ 🗂️  ᴛɪᴘᴇ  : \`${mime}\`\n` +
            `┃ 📦 ᴜᴋᴜʀᴀɴ: \`${sizeMB} MB\` (limit: 5 MB)\n` +
            `╰┈┈⬡\n\n` +
            `> File ye melebihi limit Safe 5MB ye~\n` +
            `> Fixed chahte hain aage barhein badlein file ye?\n\n` +
            `┃ Reply karein \`yes\` ke liye Fixed aage barhein\n` +
            `┃ Reply karein \`no\` ke liye cancel\n` +
            `> ⏱️ Confirm expired mein *60 second*`
        )
    }

    const baseName = path.basename(targetPath)
    const ext      = path.extname(baseName).toLowerCase()

    // ── Scan danger (sirf file text/code, skip binary) ───────────────────────
    if (isTextFile(baseName) && !isBinaryContent(newContent)) {
        const dangers = scanDangers(newContent)

        if (dangers.length > 0) {
            pendingConfirm.set(m.sender, { targetPath, newContent, type: 'danger' })
            setTimeout(() => pendingConfirm.delete(m.sender), 60_000)

            m.react('⚠️')
            return m.reply(
                `⚠️ *ᴡᴀʜ~ Aɪ ɴᴇᴍᴜ ᴋᴏᴅᴇ ʙᴇʀʙᴀʜᴀʏᴀ ɴɪʜ!*\n\n` +
                `╭┈┈⬡「 🔍 *sᴄᴀɴ ʀᴇsᴜʟᴛ* 」\n` +
                `┃ 📝 File     : \`${baseName}\`\n` +
                `┃ ⚡ Detected: ${dangers.map(d => `\`${d}\``).join(', ')}\n` +
                `╰┈┈⬡\n\n` +
                `> Pattern dangerous found andar is File!\n` +
                `> Fixed chahte hain continue karein install karein is File?\n\n` +
                `┃ Reply karein \`yes\` ke liye Fixed aage barhein\n` +
                `┃ Reply karein \`no\` ke liye cancel\n` +
                `> ⏱️ Confirm expired mein *60 second*`
            )
        }
    }

    // ── Validasi syntax .js ───────────────────────────────────────────────────
    if (ext === '.js') {
        const check = validateJS(newContent.toString('utf-8'))
        if (!check.valid) {
            m.react('❌')
            return m.reply(
                `💔 *sʏɴᴛᴀx ᴇʀʀᴏʀ — ꜰɪʟᴇ ᴅɪᴛᴏʟᴀᴋ Aɪ!*\n\n` +
                `╭┈┈⬡「 🔍 *ᴅᴇᴛᴀɪʟ ᴇʀʀᴏʀ* 」\n` +
                `┃ 📝 File: \`${baseName}\`\n` +
                `╰┈┈⬡\n\n` +
                `\`\`\`${check.error}\`\`\`\n\n` +
                `> Fix pehle syntax- lagatar bhejein dobara ya~\n` +
                `> Ai nahi chahte hain file damaged dakhil hon server par! 💖`
            )
        }
    }

    // ── Validasi JSON ─────────────────────────────────────────────────────────
    if (ext === '.json') {
        const check = validateJSON(newContent.toString('utf-8'))
        if (!check.valid) {
            m.react('❌')
            return m.reply(
                `💔 *ᴊsᴏɴ ɪɴᴠᴀʟɪᴅ — ꜰɪʟᴇ ᴅɪᴛᴏʟᴀᴋ Aɪ!*\n\n` +
                `╭┈┈⬡「 🔍 *ᴅᴇᴛᴀɪʟ ᴇʀʀᴏʀ* 」\n` +
                `┃ 📝 File: \`${baseName}\`\n` +
                `╰┈┈⬡\n\n` +
                `\`\`\`${check.error}\`\`\`\n\n` +
                `> Check karein format JSON- pehle ya~\n` +
                `> Pastiin nahi maujood hai koma berlebih ya bracket jo kam! 💖`
            )
        }
    }

    return executeReplace(m, { targetPath, newContent })
}

// ── Confirm jawab handler ────────────────────────────────────────────────────
async function confirmAnswerHandler(m, sock) {
    if (!m.body) return false
    if (m.isCommand) return false

    const userId = m.sender
    if (!pendingConfirm.has(userId)) return false

    const text    = (m.body || '').trim().toLowerCase()
    const pending = pendingConfirm.get(userId)

    if (text === 'yes' || text === 'y') {
        pendingConfirm.delete(userId)
        m.react('🕕')

        const { targetPath, newContent } = pending
        const baseName = path.basename(targetPath)
        const ext      = path.extname(baseName).toLowerCase()

        if (ext === '.js') {
            const check = validateJS(newContent.toString('utf-8'))
            if (!check.valid) {
                m.react('❌')
                return m.reply(
                    `💔 *sʏɴᴛᴀx ᴇʀʀᴏʀ — ꜰɪʟᴇ ᴅɪᴛᴏʟᴀᴋ Aɪ!*\n\n` +
                    `\`\`\`${check.error}\`\`\`\n\n` +
                    `> Fix pehle syntax- lagatar bhejein dobara ya~ 💖`
                )
            }
        }

        if (ext === '.json') {
            const check = validateJSON(newContent.toString('utf-8'))
            if (!check.valid) {
                m.react('❌')
                return m.reply(
                    `💔 *ᴊsᴏɴ ɪɴᴠᴀʟɪᴅ — ꜰɪʟᴇ ᴅɪᴛᴏʟᴀᴋ Aɪ!*\n\n` +
                    `\`\`\`${check.error}\`\`\`\n\n` +
                    `> Check karein format JSON- pehle ya~ 💖`
                )
            }
        }

        await executeReplace(m, pending)
        return true
    }

    if (text === 'no' || text === 'n') {
        pendingConfirm.delete(userId)
        m.react('❌')
        await m.reply(
            `❌ *ᴅɪʙᴀᴛᴀʟᴋᴀɴ*\n\n` +
            `> Oke~ File nahi toh change kiya ja sakta hai!\n` +
            `> Ai pyaara aap~ 💖`
        )
        return true
    }

    await m.reply(
        `⏳ *Abhi bhi nunggu confirm ye~*\n\n` +
        `> Reply karein \`yes\` ke liye aage barhein ya \`no\` ke liye cancel\n` +
        `> ⏱️ Expired mein 60 second~`
    )
    return true
}

module.exports = {
    config: pluginConfig,
    handler,
    confirmAnswerHandler
}