// cr: Abdul MD
const fs = require("fs")
const path = require("path")

const pendingConfirm = new Map()

const pluginConfig = {
    name: 'rename',
    alias: ['renamesc', 'gantinama'],
    category: 'owner',
    description: 'Badlein naam/text khaas mein tamam SC Included naam file',
    usage: '.rename <text purana>|<text naya>',
    example: '.rename haimiyan|vx',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const skipDirs = ['node_modules', '.git', 'tmp', 'temp', 'uploads', 'backup', 'session', 'sessions', 'auth', 'database']
const textExts = ['.js', '.json', '.env']

// File-file kritis jo nahi ijazat ke-rename ya ke-modify agarche namanya match,
// kyunke sakta hai banayein bot Dead total agar ke-corrupt
const criticalFiles = ['package.json', 'package-lock.json', '.env', 'yarn.lock', 'creds.json']

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Dry-run: sirf ngitung & ngumpulin kya sirf jo BAKAL kena, baghair nulis kuch bhi
function scanPreview(dir, oldText, regex, selfPath) {
    const result = { filesToEdit: [], filesToRename: [], totalMatches: 0 }

    function walk(d) {
        let files
        try { files = fs.readdirSync(d) } catch { return }

        for (const file of files) {
            if (skipDirs.includes(file)) continue
            if (criticalFiles.includes(file)) continue

            const fullPath = path.join(d, file)
            if (path.resolve(fullPath) === selfPath) continue // mat sentuh plugin ye khud

            let stat
            try { stat = fs.statSync(fullPath) } catch { continue }

            if (stat.isDirectory()) { walk(fullPath); continue }

            const ext = path.extname(file)

            if (textExts.includes(ext)) {
                try {
                    const data = fs.readFileSync(fullPath, 'utf8')
                    const count = (data.match(regex) || []).length
                    if (count > 0) {
                        result.filesToEdit.push({ path: fullPath, count })
                        result.totalMatches += count
                    }
                } catch {}
            }

            if (file.includes(oldText)) {
                result.filesToRename.push(fullPath)
            }
        }
    }

    walk(dir)
    return result
}

// Eksekusi waqai: backup pehle har file jo bakal disentuh, naya edit/rename
function executeRename(preview, oldText, newText, regex) {
    let totalFile = 0
    let totalGanti = 0
    let totalFileRenamed = 0

    const backupDir = path.join(process.cwd(), 'backup', 'rename', `${Date.now()}`)
    fs.mkdirSync(backupDir, { recursive: true })

    function backupOf(fullPath) {
        // Simpen backup ke sath structure folder relatif taake asaan mein-restore manual
        const rel = path.relative(process.cwd(), fullPath)
        const dest = path.join(backupDir, rel)
        fs.mkdirSync(path.dirname(dest), { recursive: true })
        try { fs.copyFileSync(fullPath, dest) } catch {}
    }

    for (const { path: fullPath, count } of preview.filesToEdit) {
        try {
            backupOf(fullPath)
            let data = fs.readFileSync(fullPath, 'utf8')
            data = data.replace(regex, newText)
            fs.writeFileSync(fullPath, data)
            totalFile++
            totalGanti += count
        } catch {}
    }

    for (const fullPath of preview.filesToRename) {
        try {
            if (!fs.existsSync(fullPath)) continue // shayad ho chuka ke-rename ke zariye Process doosra
            backupOf(fullPath)
            const dir = path.dirname(fullPath)
            const file = path.basename(fullPath)
            const newFileName = file.replace(regex, newText)
            const newFullPath = path.join(dir, newFileName)
            fs.renameSync(fullPath, newFullPath)
            totalFileRenamed++
        } catch {}
    }

    return { totalFile, totalGanti, totalFileRenamed, backupDir }
}

async function handler(m) {
    const text = (m.text || "").replace(/^\.rename\s*/i, "").trim()

    if (!text.includes("|")) {
        return m.reply(
`✨ *Eehh~ formatnya kam exact loh!*

Aise caranya ya~
\`.rename <purana>|<naya>\`

For Example gini:
» \`.rename vx|haimiyan\`
» \`.rename Abdul MD|Abdul MD\`

Main intezar karein ya~ 💕`)
    }

    const [oldText, newText] = text.split("|").map(s => s.trim())

    if (!oldText || !newText) {
        return m.reply('Muu~ text lamanya ya jo barunya khali loh! Fill karein pehle ya~ 🌸')
    }

    if (oldText === newText) {
        return m.reply('Ehh~ wo sama sirf bhai, nahi maujood hai jo changed ~ 😅✨')
    }

    m.react('🕕')

    const regex = new RegExp(escapeRegex(oldText), 'g')
    const selfPath = path.resolve(__filename)
    const preview = scanPreview(path.join(process.cwd()), oldText, regex, selfPath)

    if (preview.filesToEdit.length === 0 && preview.filesToRename.length === 0) {
        m.react('❌')
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi nemu \`${oldText}\` file mein/naam file manapun~`)
    }

    pendingConfirm.set(m.sender, { oldText, newText, regex })
    setTimeout(() => pendingConfirm.delete(m.sender), 60_000)

    const totalMatches = preview.totalMatches
    const editList = preview.filesToEdit.slice(0, 10).map(f => `┃ • ${path.relative(process.cwd(), f.path)} (${f.count}x)`).join('\n')
    const renameList = preview.filesToRename.slice(0, 10).map(f => `┃ • ${path.relative(process.cwd(), f)}`).join('\n')

    m.react('⚠️')
    return m.reply(
`⚠️ *ᴘʀᴇᴠɪᴇᴡ — ʙᴇʟᴜᴍ ᴅɪᴇᴋsᴇᴋᴜsɪ*

» 📝 Se : *${oldText}*
» ✏️ Ke   : *${newText}*

╭┈┈⬡「 📄 ɪsɪ ꜰɪʟᴇ (${preview.filesToEdit.length} file, ${totalMatches}x) 」
${editList || '┃ (maujood nahi hai)'}${preview.filesToEdit.length > 10 ? `\n┃ ...dan ${preview.filesToEdit.length - 10} file baqi` : ''}
╰┈┈⬡

╭┈┈⬡「 📂 ʀᴇɴᴀᴍᴇ ꜰɪʟᴇ (${preview.filesToRename.length}) 」
${renameList || '┃ (maujood nahi hai)'}${preview.filesToRename.length > 10 ? `\n┃ ...dan ${preview.filesToRename.length - 10} file baqi` : ''}
╰┈┈⬡

╭┈┈⬡「 ❓ ᴋᴏɴꜰɪʀᴍᴀsɪ 」
┃ Backup automatic banaya gaya pehle eksekusi
┃ Reply karein \`yes\` ke liye aage barhein
┃ Reply karein \`no\` ke liye cancel
╰┈┈⬡

> ⏱️ Expired mein *60 second*`
    )
}

async function confirmAnswerHandler(m, sock) {
    if (!m.body) return false
    if (m.isCommand) return false

    const userId = m.sender
    if (!pendingConfirm.has(userId)) return false

    const text = (m.body || '').trim().toLowerCase()
    const pending = pendingConfirm.get(userId)

    if (text === 'yes' || text === 'y') {
        pendingConfirm.delete(userId)
        m.react('🕕')

        const selfPath = path.resolve(__filename)
        const preview = scanPreview(path.join(process.cwd()), pending.oldText, pending.regex, selfPath)
        const result = executeRename(preview, pending.oldText, pending.newText, pending.regex)

        m.react('✅')
        return m.reply(
`🌟 *Yatta~! Sab kuch ho chuka main badlein!*

Main working sakht loh banayein aap~ 💕

» 📝 Se : *${pending.oldText}*
» ✏️ Ke    : *${pending.newText}*

» 📁 File isinya tabdeel kiya gaya  : *${result.totalFile} file*
» 📂 File jo direname  : *${result.totalFileRenamed} file*
» 🔄 Total Change : *${result.totalGanti} jagah*
» 💾 Backup : \`${path.relative(process.cwd(), result.backupDir)}\`

Mat bhool gaya restart botnya ya~
Agar nahi mein-restart, perubahannya abhi nahi kelihatan loh! ✨`
        )
    }

    if (text === 'no' || text === 'n') {
        pendingConfirm.delete(userId)
        m.react('❌')
        await m.reply(`❌ *ᴅɪʙᴀᴛᴀʟᴋᴀɴ*\n\n> Oke~ nahi toh change kiya ja sakta hai, Safe kyun~ 💕`)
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