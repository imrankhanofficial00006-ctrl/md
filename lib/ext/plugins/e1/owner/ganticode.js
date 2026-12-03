// cr: Abdul MD
const fs = require('fs')
const path = require('path')
const vm = require('vm')
const { hotReloadPlugin } = require("../../../src/lib/plugins.js")

const pendingConfirm = new Map()

const pluginConfig = {
    name: 'ganticode',
    alias: ['replaceplugin', 'updateplugin', 'gantiplugin', 'gc'],
    category: 'owner',
    description: 'Badlein code plugin jo ho chuka maujood hai',
    usage: '.ganticode [namafile] [folder]',
    example: '.ganticode ping main',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const AI = {
    ok:      (msg) => `✨ *${msg}*\n\n> Ai khush sakta hai help karein aap~ 💖`,
    err:     (msg) => `💔 *Aduh~ Maujood hai jo ghalat ye!*\n\n> ${msg}\n\n> Mat Surrender ya, Ai Fixed yahan banayein help karein aap! ✨`,
    warn:    (msg) => `🌸 *Hmm~ Perhatiin pehle ya!*\n\n> ${msg}`,
    loading: ()    => `⏳ *Sabar ya~*\n\n> Ai dobara Process banayein aap! 💫`,
}

function extractPluginInfo(code) {
    const info = { name: null, category: null, commands: [] }

    const nameStr = code.match(/name:\s*['"`]([^'"`]+)['"`]/)
    if (nameStr) {
        info.name = nameStr[1]
        info.commands = [nameStr[1]]
    }

    const nameArr = code.match(/name:\s*\[([^\]]+)\]/)
    if (nameArr) {
        const items = nameArr[1].match(/['"`]([^'"`]+)['"`]/g)
        if (items && items.length > 0) {
            info.commands = items.map(s => s.replace(/['"`]/g, ''))
            info.name = info.commands[0]
        }
    }

    const aliasArr = code.match(/alias:\s*\[([^\]]*)\]/)
    if (aliasArr) {
        const items = aliasArr[1].match(/['"`]([^'"`]+)['"`]/g)
        if (items) {
            info.commands.push(...items.map(s => s.replace(/['"`]/g, '')))
        }
    }

    const categoryMatch = code.match(/category:\s*['"`]([^'"`]+)['"`]/i)
    if (categoryMatch) info.category = categoryMatch[1]

    return info
}

function validateSyntax(code) {
    try {
        new vm.Script(code)
        return { valid: true }
    } catch (e) {
        return { valid: false, error: e.message }
    }
}

function findPluginFile(pluginsDir, name) {
    const folders = fs.readdirSync(pluginsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)

    for (const folder of folders) {
        const folderPath = path.join(pluginsDir, folder)
        const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))

        for (const file of files) {
            const baseName = file.replace('.js', '')
            if (baseName.toLowerCase() === name.toLowerCase()) {
                return { folder, file, path: path.join(folderPath, file) }
            }
        }
    }

    return null
}

function listBackups(pluginName) {
    const backupDir = path.join(process.cwd(), 'backup', 'plugins')
    if (!fs.existsSync(backupDir)) return []

    return fs.readdirSync(backupDir)
        .filter(f => f.startsWith(pluginName + '_') && f.endsWith('.js'))
        .sort()
        .reverse()
}

function restoreBackup(pluginsDir, pluginName, backupFile) {
    const backupPath = path.join(process.cwd(), 'backup', 'plugins', backupFile)
    if (!fs.existsSync(backupPath)) throw new Error(`Backup nahi mila: ${backupFile}`)

    const existing = findPluginFile(pluginsDir, pluginName)
    if (!existing) throw new Error(`Plugin \`${pluginName}\` nahi mila mein plugins folder`)

    fs.copyFileSync(backupPath, existing.path)
    return existing.path
}

function buildCommandMap(pluginsDir) {
    const map = {}

    const folders = fs.readdirSync(pluginsDir, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name)

    for (const folder of folders) {
        const folderPath = path.join(pluginsDir, folder)
        const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'))

        for (const file of files) {
            try {
                const code = fs.readFileSync(path.join(folderPath, file), 'utf-8')
                const info = extractPluginInfo(code)
                for (const cmd of info.commands) {
                    map[cmd.toLowerCase()] = { file, folder }
                }
            } catch {}
        }
    }

    return map
}

function checkConflicts(newCommands, commandMap, skipFile = null) {
    const conflicts = []

    for (const cmd of newCommands) {
        const existing = commandMap[cmd.toLowerCase()]
        if (existing && existing.file !== skipFile) {
            conflicts.push({ cmd, file: existing.file, folder: existing.folder })
        }
    }

    return conflicts
}

async function executeReplace(m, { code, fileName, folderName, extracted }) {
    const pluginsDir = path.join(process.cwd(), 'plugins')

    try {
        // ── Conflict check — hamesha Road, Included se path yes/no ────────
        const commandMap = buildCommandMap(pluginsDir)
        const skipFile   = `${fileName}.js`
        const conflicts  = checkConflicts(extracted.commands, commandMap, skipFile)

        if (conflicts.length > 0) {
            const lines = conflicts.map(c =>
                `> ⚡ \`${c.cmd}\` → ho chuka istemal hota hai ki taraf se \`${c.file}\` (${c.folder})`
            ).join('\n')
            m.react('❌')
            return m.reply(
                `💔 *Aduh~ Maujood hai command jo bentrok ye!*\n\n` +
                `${lines}\n\n` +
                `> Command upar ho chuka istemal hota hai plugin doosra, toh nahi sakta hai installed bareng ya~ ✨\n` +
                `> Badlein pehle naam command/alias-, lagatar upload repeat. Ai nahi chahte hain sampe maujood hai plugin jo ketubruk! 🌸`
            )
        }

        const existing = findPluginFile(pluginsDir, fileName)

        let filePath, targetFolder, isNewFile = false
        let backupPath = null, oldSize = 0, oldInfo = null

        if (existing) {
            filePath     = existing.path
            targetFolder = existing.folder
            oldSize      = fs.statSync(filePath).size

            const oldCode = fs.readFileSync(filePath, 'utf-8')
            oldInfo = extractPluginInfo(oldCode)

            const backupDir = path.join(process.cwd(), 'backup', 'plugins')
            if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true })

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
            backupPath = path.join(backupDir, `${fileName}_${timestamp}.js`)
            fs.copyFileSync(filePath, backupPath)

        } else {
            if (!folderName) folderName = 'other'
            folderName   = folderName.toLowerCase().replace(/[^a-z0-9-]/g, '')
            targetFolder = folderName

            const folderPath = path.join(pluginsDir, targetFolder)
            if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath, { recursive: true })

            filePath  = path.join(folderPath, `${fileName}.js`)
            isNewFile = true
        }

        let previewText = `🌸✨ *Preview ${isNewFile ? 'Plugin Naya' : 'Change Plugin'}* ✨🌸\n\n`

        previewText +=
            `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ ᴘʟᴜɢɪɴ* 」\n` +
            `┃ 📝 Naam file: \`${fileName}.js\`\n` +
            `┃ 📁 Folder Destination: \`${targetFolder}\`\n`

        if (!isNewFile && oldInfo) {
            const oldCmds     = oldInfo.commands.join(', ') || '-'
            const newCmds     = extracted.commands.join(', ') || '-'
            const cmdsChanged = oldCmds !== newCmds

            previewText +=
                `┃ 📦 Size file: \`${oldSize} → ${code.length} bytes\`\n` +
                `┃ ⚡ Command purana: \`${oldCmds}\`\n` +
                `┃ ✨ Command naya: \`${newCmds}\`${cmdsChanged ? ' ⚠️ (changed!)' : ''}\n`
        } else {
            previewText +=
                `┃ 📊 Size file: \`${code.length} bytes\`\n` +
                `┃ ✨ Command Registered: \`${extracted.commands.join(', ') || '-'}\`\n`
        }

        previewText += `┃ ✅ Syntax check: Valid & Safe\n`

        fs.writeFileSync(filePath, code)
        const reloadResult = hotReloadPlugin(filePath)

        m.react('✅')

        previewText += `┃ 🔄 Hot reload: ${reloadResult.success ? '✅ Success loaded repeat' : '⚠️ Tertunda (restart manual shayad required)'}\n`

        if (backupPath) {
            const relBackup = path.relative(process.cwd(), backupPath)
            previewText += `┃ 💾 Backup purana: \`${relBackup}\`\n`
        }

        previewText +=
            `╰┈┈⬡\n\n` +
            `> Yeay~ Plugin- ho chuka kamyab ${isNewFile ? 'added' : 'change kiya ja sakta hai'} sama Ai! 💖✨\n` +
            `> Plugin seedha on aur Ready istemal hota hai baghair restart~\n` +
            `> Agar maujood hai Issue, aap sakta hai restore backup ke sath:\n` +
            `> \`${m.prefix}ganticode restore ${fileName}\``

        return m.reply(previewText)

    } catch (error) {
        m.react('❌')
        return m.reply(AI.err(
            `Process karne mein nakami hui plugin ye~ 😢\n\n` +
            `> Paigham error: \`${error.message}\`\n\n` +
            `> Koshish karein check karein dobara file- ya, shayad maujood hai jo ghalat~`
        ))
    }
}

async function handler(m, { sock }) {
    const args       = m.args
    const pluginsDir = path.join(process.cwd(), 'plugins')

    // ── .ganticode listbackup ─────────────────────────────────────────────────
    if (args[0] === 'listbackup') {
        const pluginName = args[1]
        if (!pluginName) {
            return m.reply(AI.err(
                `Sebutin naam plugin jo chahte hain dekha gaya backup- ya~\n\n` +
                `> Misaal: \`${m.prefix}ganticode listbackup tiktok\`\n` +
                `> Baad mein Ai dikhayein sab Version backup jo Available~ 💖`
            ))
        }

        const backups = listBackups(pluginName)
        if (backups.length === 0) {
            return m.reply(AI.warn(
                `Nahi maujood hai backup ke liye plugin \`${pluginName}\` ye~\n\n` +
                `> Backup automatic banaya gaya har baar aap change kar raha hai plugin.\n` +
                `> Toh agar abhi nahi kabhi badlein, ya abhi nahi maujood hai backup-~ 🌸`
            ))
        }

        let txt = `🌸 *List Backup ke liye Plugin \`${pluginName}\`:*\n\n`
        backups.forEach((b, i) => {
            const stat = fs.statSync(path.join(process.cwd(), 'backup', 'plugins', b))
            txt += `┃ ${i + 1}. \`${b}\`\n┃ ↳ Size: ${stat.size} bytes\n`
        })
        txt +=
            `\n> 💡 Method restore:\n` +
            `> \`${m.prefix}ganticode restore ${pluginName} <number>\`\n` +
            `> Misaal: \`${m.prefix}ganticode restore ${pluginName} 1\` ke liye Latest Version`
        return m.reply(txt)
    }

    // ── .ganticode restore ────────────────────────────────────────────────────
    if (args[0] === 'restore') {
        const pluginName = args[1]
        if (!pluginName) {
            return m.reply(AI.err(
                `Sebutin naam plugin jo chahte hain di-restore ya~\n\n` +
                `> Misaal: \`${m.prefix}ganticode restore tiktok\`\n` +
                `> Ya chunein backup khaas: \`${m.prefix}ganticode restore tiktok 2\``
            ))
        }

        const backups = listBackups(pluginName)
        if (backups.length === 0) {
            return m.reply(AI.warn(
                `Nahi maujood hai backup ke liye plugin \`${pluginName}\` ye~\n\n` +
                `> Check karein pehle list backup ke sath:\n` +
                `> \`${m.prefix}ganticode listbackup ${pluginName}\``
            ))
        }

        const idx = args[2] ? parseInt(args[2]) - 1 : 0
        if (isNaN(idx) || idx < 0 || idx >= backups.length) {
            return m.reply(AI.err(
                `Number backup ghalat hai~\n\n` +
                `> Total backup Available: *${backups.length}*\n` +
                `> Number jo sakta hai selected: *1 - ${backups.length}*\n\n` +
                `> Koshish karein dobara ke sath number jo sahi ya~ 💖`
            ))
        }

        m.react('🕕')

        try {
            const backupFile   = backups[idx]
            const filePath     = restoreBackup(pluginsDir, pluginName, backupFile)
            const reloadResult = hotReloadPlugin(filePath)

            m.react('✅')
            return m.reply(
                `✨ *Yeay~ Restore Kamyab!* ✨\n\n` +
                `╭┈┈⬡「 💾 *ʀᴇsᴛᴏʀᴇ ɪɴꜰᴏ* 」\n` +
                `┃ 📝 Plugin: \`${pluginName}.js\`\n` +
                `┃ 📦 Taken se: \`${backupFile}\`\n` +
                `┃ 🔄 Hot reload: ${reloadResult.success ? '✅ Success loaded repeat' : '⚠️ Tertunda, try karein restart manual'}\n` +
                `╰┈┈⬡\n\n` +
                `> Ai ho chuka kamyab returning plugin- ke Version purana~ 💖\n` +
                `> Umeed hai Version ye zyada cocok banayein aap ya! ✨`
            )
        } catch (e) {
            m.react('❌')
            return m.reply(AI.err(
                `Nakaam restore plugin ye~ 😢\n\n` +
                `> Paigham error: \`${e.message}\`\n\n` +
                `> Pastiin naam plugin aur number backup- sahi ya~`
            ))
        }
    }

    // ── .ganticode (replace/add plugin) ──────────────────────────────────────
    const quoted = m.quoted
    if (!quoted) {
        return m.reply(
            `🌸✨ *ʜᴀɪ~ ɪɴɪ ᴘʟᴜɢɪɴ ɢᴀɴᴛɪᴄᴏᴅᴇ!* ✨🌸\n\n` +
            `> Plugin ye banayein **change kar raha hai ya add kar raha** code plugin seedha se WhatsApp.\n` +
            `> Caranya asaan bohot, rehta hai reply file/code-~ 💖\n\n` +
            `╭┈┈⬡「 📖 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
            `┃ 🔹 Reply code plugin ke sath caption:\n` +
            `┃    \`${m.prefix}ganticode\` — Auto detect naam file\n` +
            `┃    \`${m.prefix}ganticode namafile\` — Custom naam\n` +
            `┃    \`${m.prefix}ganticode namafile folder\` — Custom naam + folder\n` +
            `┃\n` +
            `┃ 🔹 Dekhein backup plugin:\n` +
            `┃    \`${m.prefix}ganticode listbackup <naam>\`\n` +
            `┃\n` +
            `┃ 🔹 Restore se backup:\n` +
            `┃    \`${m.prefix}ganticode restore <naam> [number]\`\n` +
            `╰┈┈⬡\n\n` +
            `⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ ᴘᴇɴᴛɪɴɢ:*\n` +
            `> • Code purana hoga mein-backup automatic pehle change kiya ja sakta hai\n` +
            `> • Plugin ke sath command bentrok hoga rejected\n` +
            `> • Code dangerous zaroorat hai confirm izafi\n\n` +
            `> Chalein bhejein plugin-, Ai Ready help karein! 💖`
        )
    }

    // ── Download code ─────────────────────────────────────────────────────────
    let code = ''

    if (quoted.isDocument) {
        const docFileName =
            quoted.message?.documentMessage?.fileName ||
            quoted.message?.documentWithCaptionMessage?.message?.documentMessage?.fileName ||
            ''

        if (docFileName && !docFileName.toLowerCase().endsWith('.js')) {
            return m.reply(
                `💔 *File-nya nahi hai .js ye~*\n\n` +
                `> File jo aap bhejein: \`${docFileName}\`\n` +
                `> Ai sirf sakta hai accept file ke sath ekstensi \`.js\` ya~ 🌸\n\n` +
                `> Rename pehle file-, lagatar bhejein repeat ya! 💖`
            )
        }

        try {
            const buf = await quoted.download()
            if (!buf || buf.length === 0) throw new Error('Buffer khali')
            code = buf.toString('utf-8')
        } catch (e) {
            return m.reply(AI.err(
                `Nakaam download file- ye~ 😢\n\n` +
                `> Paigham error: \`${e.message}\`\n\n` +
                `> Koshish karein bhejein repeat file- ya, shayad Connection dobara bura~`
            ))
        }
    } else if (quoted.isImage || quoted.isVideo || quoted.isAudio || quoted.isSticker) {
        return m.reply(AI.err(
            `Jo di-reply zaroori hai file \`.js\` ya, nahi hai media~ 🌸\n\n` +
            `> Agar aap reply tasveer/video/audio, Ai nahi sakta hai read karein code-.\n` +
            `> Bhejein file code plugin-nya ya! 💖`
        ))
    } else {
        code = quoted.text || quoted.body || ''
    }

    if (!code || code.trim().length < 50) {
        return m.reply(AI.err(
            `Code bohot chota hai ya balke khali ~ 🤔\n\n` +
            `> Lamba code jo received: *${code.trim().length} karakter*\n` +
            `> Min code plugin jo valid: *50 Character*\n\n` +
            `> Pastiin aap bhejein code plugin jo Complete ya, nahi hai piece~ 💖`
        ))
    }

    if (code.includes('\x00') || /[\x00-\x08\x0E-\x1F\x7F]/.test(code)) {
        return m.reply(AI.err(
            `File- lagta hai binary ya corrupt ye~ 🌸\n\n` +
            `> Ai mendeteksi Character non-text mein mein file.\n` +
            `> Pastiin file-nya sahi-sahi source code JavaScript (nahi hai nateeja compress/encrypt).\n\n` +
            `> Koshish karein bhejein repeat ke sath file .js jo saaf ya! 💖`
        ))
    }

    const missingParts = []
    if (!code.includes('pluginConfig'))   missingParts.push('`pluginConfig`')
    if (!code.includes('module.exports')) missingParts.push('`module.exports`')
    if (!code.includes('handler'))        missingParts.push('`handler`')

    if (missingParts.length > 0) {
        return m.reply(
            `💔 *Aduh~ Structure plugin- kam Complete ye!*\n\n` +
            `> Part jo nahi mila:\n` +
            `${missingParts.map(p => `> • ${p}`).join('\n')}\n\n` +
            `> Plugin jo valid Min zaroori hai ke paas hai:\n` +
            `> • \`pluginConfig\` — Config plugin\n` +
            `> • \`handler\` — Function bunyadi\n` +
            `> • \`module.exports\` — ekspor module\n\n` +
            `> Lengkapi pehle ya, lagatar bhejein repeat~ Ai intezar karein! 💖`
        )
    }

    const configMissing = []
    if (!code.match(/name\s*:/))        configMissing.push('`name`')
    if (!code.match(/category\s*:/))    configMissing.push('`category`')
    if (!code.match(/description\s*:/)) configMissing.push('`description`')

    if (configMissing.length > 0) {
        return m.reply(
            `💔 *pluginConfig- kam Complete ye~*\n\n` +
            `> Field jo abhi nahi maujood hai:\n` +
            `${configMissing.map(c => `> • ${c}`).join('\n')}\n\n` +
            `> Min \`pluginConfig\` zaroori hai ke paas hai:\n` +
            `> • \`name\` — naam command\n` +
            `> • \`category\` — category plugin\n` +
            `> • \`description\` — tafseel singkat\n\n` +
            `> Tambahin pehle ya~ Ai pyaara aap! 💖`
        )
    }

    // ── Syntax check ──────────────────────────────────────────────────────────
    const syntaxCheck = validateSyntax(code)
    if (!syntaxCheck.valid) {
        return m.reply(
            `💔 *Maujood hai syntax error mein code- ye~*\n\n` +
            `> Paigham error:\n` +
            `> \`${syntaxCheck.error}\`\n\n` +
            `> Fix karein pehle error upar, lagatar bhejein repeat ya~ Ai intezar karein! ✨`
        )
    }

    // ── Extract info ──────────────────────────────────────────────────────────
    const extracted = extractPluginInfo(code)
    let fileName    = args[0] || extracted.name
    let folderName  = args[1] || extracted.category

    if (!fileName) {
        return m.reply(AI.err(
            `Ai nahi sakta hai detect naam plugin- ye~ 🤔\n\n` +
            `> Pastiin \`pluginConfig.name\` maujood hai di code-nya, ya\n` +
            `> tentukan naam file manually:\n` +
            `> \`${m.prefix}ganticode <namafile>\`\n\n` +
            `> Misaal: \`${m.prefix}ganticode menu\``
        ))
    }

    fileName = fileName.toLowerCase().replace(/[^a-z0-9-]/g, '')
    if (!fileName) return m.reply(AI.err(
        `Naam file ghalat hai ye~\n\n` +
        `> Naam file sirf ijazat contains Letter, number, aur Sign minus (-).\n` +
        `> Koshish karein istemal karein naam jo zyada simple ya~ 💖`
    ))

    // ── SCAN: Pattern dangerous → request karein confirm ────────────────────────────
    const dangerPatterns = [
        { pattern: /\beval\s*\(/,                      label: 'eval()' },
        { pattern: /\bchild_process\b/,                label: 'child_process' },
        { pattern: /\bexec\s*\(/,                      label: 'exec()' },
        { pattern: /\bspawnSync\s*\(/,                 label: 'spawnSync()' },
        { pattern: /\bprocess\.exit\s*\(/,             label: 'process.exit()' },
        { pattern: /fs\s*\.\s*(unlink|rmdir|rm)\s*\(/, label: 'fs.unlink/rmdir/rm()' },
        { pattern: /require\s*\(\s*['"`]child_process/, label: "require('child_process')" },
        { pattern: /rm\s+-rf/,                         label: 'rm -rf' },
    ]

    const dangers = dangerPatterns.filter(d => d.pattern.test(code)).map(d => d.label)

    if (dangers.length > 0) {
        pendingConfirm.set(m.sender, { code, fileName, folderName, extracted })
        setTimeout(() => pendingConfirm.delete(m.sender), 60_000)

        return m.reply(
            `⚠️ *Wah~ Ai nemu code jo dangerous ye!*\n\n` +
            `> Ai mendeteksi pattern ye andar plugin:\n` +
            `${dangers.map(d => `> • \`${d}\``).join('\n')}\n\n` +
            `> Pattern upar use ho sakta hai ke liye hal evil (delete karein file, run karein Command System, wagera).\n` +
            `> Agar aap **yaqeen** ye plugin Safe aur aap yaqeen, continue karein.\n` +
            `> Agar shak, zyada accha cancel karein ya~ 💖\n\n` +
            `╭┈┈⬡「 ❓ *ᴋᴏɴꜰɪʀᴍᴀsɪ* 」\n` +
            `┃ Reply karein \`yes\` — aage barhein install karein plugin\n` +
            `┃ Reply karein \`no\` — cancel karein\n` +
            `╰┈┈⬡\n\n` +
            `> ⏱️ Confirm expired mein *60 second* ya~\n` +
            `> Ai intezar karein jawab aap~ ✨`
        )
    }

    m.react('🕕')
    return executeReplace(m, { code, fileName, folderName, extracted })
}

// ── Confirm jawab handler (dipanggil se src/handler.js) ───────────────────
async function confirmAnswerHandler(m, sock) {
    if (!m.body) return false
    if (m.isCommand) return false

    const userId = m.sender
    if (!pendingConfirm.has(userId)) return false

    const text = (m.body || '').trim().toLowerCase()

    if (text === 'yes' || text === 'y') {
        const pending = pendingConfirm.get(userId)
        pendingConfirm.delete(userId)
        m.react('🕕')
        await executeReplace(m, pending)
        return true
    }

    if (text === 'no' || text === 'n') {
        pendingConfirm.delete(userId)
        m.react('❌')
        await m.reply(
            `❌ *ᴘᴇᴍᴀsᴀɴɢᴀɴ ᴅɪʙᴀᴛᴀʟᴋᴀɴ*\n\n` +
            `> Oke~ Plugin nahi toh installed/change kiya ja sakta hai!\n` +
            `> Agar baad mein changed thought, rehta hai bhejein repeat ya~ 💖\n` +
            `> Ai hamesha yahan banayein help karein aap! ✨`
        )
        return true
    }

    await m.reply(
        `⏳ *Ai abhi bhi nunggu confirm aap ye~*\n\n` +
        `> Reply karein \`yes\` ke liye aage barhein installing plugin\n` +
        `> Reply karein \`no\` ke liye cancel kar raha hai\n\n` +
        `> ⏱️ Confirm hoga expired mein 60 second ya~\n` +
        `> Mat kelamaan mikirnya~ 💖`
    )
    return true
}

module.exports = {
    config: pluginConfig,
    handler,
    confirmAnswerHandler
}