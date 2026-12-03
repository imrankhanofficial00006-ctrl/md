// cr: Abdul MD
import fs from 'fs'
import os from 'os'
import path from 'path'
import { spawn } from 'child_process'
import { saveDB } from '../../lib/core/system.js'
import { sleep } from '../../lib/core/system.js'

// ───────── settings ─────────
// Jagah save kar raha hai info "bot abhi mein-restart" taake paigham sakta hai diedit baad online dobara.
const MARKER = './database/kernel/runtime/restart.json'

// Check karein folder sakta hai likha gaya; agar nahi, koshish karein chmod phir banayein repeat folder (fill karein purana save hota hai mein <naam>.old-<waqt>).
// Likha gaya local yahan taake plugin ye Fixed Road agarche core-system.js abhi nahi updated.
function ensureWritableDir(dir) {
    const ok = () => {
        try {
            fs.mkdirSync(dir, { recursive: true })
            const probe = path.join(dir, `.w${process.pid}`)
            fs.writeFileSync(probe, '1')
            fs.unlinkSync(probe)
            return true
        } catch { return false }
    }
    if (ok()) return true
    try { fs.chmodSync(dir, 0o777) } catch {}
    if (ok()) return true
    try {
        const backup = `${dir}.old-${Date.now()}`
        fs.renameSync(dir, backup)
        fs.mkdirSync(dir, { recursive: true })
        for (const f of fs.readdirSync(backup)) {
            try { fs.cpSync(path.join(backup, f), path.join(dir, f), { recursive: true }) } catch {}
        }
        return ok()
    } catch { return false }
}

// Reserve agar folder database nahi sakta hai likha gaya (istemal hota hai saath MARKER).
const MARKER_FALLBACK = path.join(os.tmpdir(), 'haimiya-restart.json')

// Likhein info restart; agar folder database rejected, istemal karein folder temporary.
function writeMarker(info) {
    const json = JSON.stringify(info)
    try {
        ensureWritableDir('./database/kernel/runtime')
        fs.writeFileSync(MARKER, json)
        return
    } catch (e) {
        console.error('[RESTART] Marker database mein nakaam, istemal karein folder temporary:', e.message)
    }
    try { fs.writeFileSync(MARKER_FALLBACK, json) } catch (e) {
        // Fixed aage barhein restart; sirf paigham "online dobara" jo nahi hoga diedit
        console.error('[RESTART] Marker Reserve bhi nakaam:', e.message)
    }
}

// Read karein marker se Location bunyadi, phir Reserve.
function readMarker() {
    for (const file of [MARKER, MARKER_FALLBACK]) {
        try {
            const info = JSON.parse(fs.readFileSync(file, 'utf8'))
            try { fs.unlinkSync(file) } catch {}
            return info
        } catch {}
    }
    return null
}

// Info restart jo zyada boodha se ye dianggap basi aur diabaikan.
const MARKER_TTL = 5 * 60 * 1000

// Pause pehle Process turned OFF, taake paigham, database, aur session sempat likha hua.
const FLUSH_DELAY = 1500

// Pause baad Connection Open pehle kabar "online dobara" bheja gaya
// (index.js bhi waiting 5 second pehle bhej raha Notification tersambung).
const READY_DELAY = 5500

// Limit waqt waiting bot tersambung wapis.
const READY_TIMEOUT = 3 * 60 * 1000

// Method restart bhara hua. Sakta hai tabdeel kiya gaya ke zariye config.js: global.restartMode = 'auto' | 'exit' | 'spawn'
// - exit : Process turned OFF, phir ON kiya gaya dobara ki taraf se pengelolanya (panel, pm2, docker).
// - spawn : Process running salinan khud khud phir Dead (VPS, Termux, Terminal normal).
// - auto : chunein khud ke mutabiq lingkungan.

// id paigham command restart jo ho chuka processed; mencegah paigham jo Sent repeat
// baad bot menyala dobara memicu restart repeating.
global.__restartHandled ||= new Set()

let restarting = false

// ───────── helper ─────────
function pickMethod() {
    const forced = String(global.restartMode || 'auto').toLowerCase()
    if (forced === 'exit' || forced === 'spawn') return forced

    const managed =
        'pm_id' in process.env ||          // pm2
        !!process.env.P_SERVER_UUID ||     // Pterodactyl
        !!process.env.DYNO ||              // Heroku
        fs.existsSync('/.dockerenv')       // Docker

    return managed ? 'exit' : 'spawn'
}

async function relaunch() {
    const method = pickMethod()
    console.log(`[RESTART] Merestart bot (Method: ${method})`)

    if (method === 'spawn') {
        const child = spawn(process.execPath, [...process.execArgv, ...process.argv.slice(1)], {
            cwd: process.cwd(),
            env: process.env,
            detached: true,
            stdio: 'inherit'
        })

        // make sure karein Process naya sahi-sahi Road pehle jo purana turned OFF
        await new Promise((resolve, reject) => {
            child.once('spawn', resolve)
            child.once('error', reject)
        })

        child.unref()
        process.exit(0)
    }

    // code non-nol taake Manager Process menganggapnya zaroorat hai ON kiya gaya repeat
    process.exit(1)
}

// Intezar karein bot tersambung dobara, phir edit paigham "Merestart..." toh kabar online.
async function announceOnline(info, previous = null) {
    const deadline = Date.now() + READY_TIMEOUT

    while (Date.now() < deadline) {
        const sock = global.sock
        const open = sock && sock !== previous && (sock.ws?.isOpen ?? !!sock.user)

        if (open) {
            await sleep(READY_DELAY)
            if (global.sock !== sock) continue

            const took = ((Date.now() - info.at) / 1000).toFixed(1)
            const text = `Bot ho chuka online dobara (${took} second).`

            try {
                if (info.key) await sock.sendMessage(info.jid, { text, edit: info.key })
                else await sock.sendMessage(info.jid, { text })
            } catch {
                try { await sock.sendMessage(info.jid, { text }) } catch {}
            }
            return
        }

        await sleep(1500)
    }
}

// ───────── baad bot menyala se restart ─────────
// Executed waqt plugin loaded: agar maujood hai info restart jo abhi bhi naya, kabari chat pemicunya.
;(function resumeAfterRestart() {
    const info = readMarker()
    if (!info || !info.jid || Date.now() - info.at > MARKER_TTL) return
    if (info.id) global.__restartHandled.add(info.id)

    announceOnline(info).catch(e => console.error('[RESTART]', e.message))
})()

// ───────── plugin ─────────
let handler = async (m, { sock, jid, text, reply, example }) => {
    const id = m.id || m.key?.id
    if (id && global.__restartHandled.has(id)) return // paigham purana jo Sent repeat

    if (restarting) return reply('Restart abhi bhi walking, thora intezar karein.')

    const arg = (text || '').trim().toLowerCase()
    const soft = ['soft', 'reconnect'].includes(arg)
    if (arg && !soft && arg !== 'hard') return example('soft (empty karein ke liye restart full)')

    restarting = true
    if (id) global.__restartHandled.add(id)

    const sent = await reply(soft ? 'Menyambungkan repeat Connection...' : 'Merestart bot...')
    const info = { jid, key: sent?.key, id, at: Date.now(), mode: soft ? 'soft' : 'full' }

    try {
        if (soft) {
            // putus Connection; index.js automatic menyambung repeat mein kuch second
            sock.end(new Error('restart soft'))
            announceOnline(info, sock).finally(() => { restarting = false })
            return
        }

        writeMarker(info)
        try { saveDB(global.kdb) } catch {}

        await sleep(FLUSH_DELAY)
        await relaunch()
    } catch (e) {
        restarting = false
        try { fs.unlinkSync(MARKER) } catch {}
        try { fs.unlinkSync(MARKER_FALLBACK) } catch {}
        console.error('[RESTART]', e)
        await sock.sendMessage(jid, { text: `Nakaam restart: ${e.message}`, ...(sent?.key ? { edit: sent.key } : {}) }).catch(() => null)
    }
}

handler.command = ['restart']
handler.tags = ['owner']
handler.owner = true

export default handler
