// cr: Abdul MD
// .encfile (reply file .js / .ts)
// Obfuscate file JS level ekstrem (control flow flattening, dead code, string array RC4, self-defending).
import path from 'path'
import { reactTo } from '../../lib/core/file.js'

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const BAR = (p) => '█'.repeat(p / 10) + '▒'.repeat(10 - p / 10)
const title = () => `⚡ *ULTRA HARD ENCRYPT — ${global.namebot || 'Abdul MD'}* ⚡`

const card = (percent, note, dot = '🔴') =>
    `${title()}\n\n🔐 *Process Penguncian Script*\n[ ${BAR(percent)} ] *${percent}%*\n> ${dot} ${note}`

let handler = async (m, { sock, prefix, command, reply }) => {
    const q = m.quoted
    if (!q) return reply(`Reply file *.js* ya *.ts* pehle, phir type karein *${prefix || '.'}${command}*`)

    const originalName = q.fileName || q.documentMessage?.fileName || `file_${Date.now()}.js`
    const ext = path.extname(originalName).toLowerCase()
    if (ext !== '.js' && ext !== '.ts') {
        return reply('Mode *Hard Encrypt Anti-Bypass* sirf ke liye file berformat *.js* ya *.ts*.')
    }

    let JavaScriptObfuscator
    try {
        JavaScriptObfuscator = (await import('javascript-obfuscator')).default
    } catch {
        return reply('Module javascript-obfuscator abhi nahi Installed. Run karein: npm i javascript-obfuscator')
    }

    const edit = (key, text) => sock.sendMessage(m.chat, { text, edit: key }).catch(() => {})

    try {
        await reactTo(sock, m, '🔃')
        const sent = await sock.sendMessage(m.chat, { text: card(0, 'Downloading file script...') }, { quoted: m })

        let buffer
        try { buffer = await q.download() } catch (e) { console.error('[encfile] nakaam download:', e?.message || e) }
        if (!buffer?.length) {
            await reactTo(sock, m, '❌')
            return edit(sent.key, '❌ Failed! Download nahi ho saka file-, try karein reply repeat file-.')
        }

        await edit(sent.key, card(40, 'Menerapkan Control Flow Flattening & Dead Code Injection...'))
        await sleep(500)

        const result = JavaScriptObfuscator.obfuscate(buffer.toString('utf8'), {
            compact: true,
            controlFlowFlattening: true,
            controlFlowFlatteningThreshold: 1,
            deadCodeInjection: true,
            deadCodeInjectionThreshold: 0.4,
            debugProtection: true,
            disableConsoleOutput: false,
            identifierNamesGenerator: 'hexadecimal',
            log: false,
            numbersToExpressions: true,
            renameGlobals: false,
            selfDefending: true,
            simplify: true,
            splitStrings: true,
            splitStringsChunkLength: 3,
            stringArray: true,
            stringArrayCallsTransform: true,
            stringArrayCallsTransformThreshold: 1,
            stringArrayEncoding: ['rc4'],
            stringArrayIndexShift: true,
            stringArrayRotate: true,
            stringArrayShuffle: true,
            stringArrayWrappersCount: 5,
            stringArrayWrappersChainedCalls: true,
            stringArrayWrappersParametersMaxCount: 5,
            stringArrayWrappersType: 'function',
            stringArrayThreshold: 1
        })
        const output = Buffer.from(result.getObfuscatedCode(), 'utf8')

        await edit(sent.key, card(80, 'Menanamkan proteksi Anti-Tamper & Self-Defending...', '🟡'))
        await sleep(500)
        await edit(sent.key, card(100, 'Success! Send kar raha hai file Safe chat mein...', '🟢'))

        const newName = `Secure-Hard-${originalName}`
        await sock.sendMessage(m.chat, {
            document: output,
            mimetype: 'application/javascript',
            fileName: newName,
            caption: `⚡ *HARD ENCRYPT ANTI-BYPASS Kamyab* ⚡\n\n📁 Naam File : *${newName}*\n🔒 Status : Locked Rapat\n\n— ${global.namebot || 'Abdul MD'}`
        }, { quoted: m })
        await reactTo(sock, m, '✅')
    } catch (e) {
        console.error(e)
        await reactTo(sock, m, '☢')
        reply(`❌ Koi error aa gaya hai System: ${e.message}`)
    }
}

handler.command = ['encfile']
handler.help = ['encfile (reply file js)']
handler.tags = ['tools']
handler.limit = true

export default handler
