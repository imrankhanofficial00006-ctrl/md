// cr: Abdul MD
// Radar MBG — data Public Eat Bergizi Free (Body Gizi Nasional)
//   .radarmbg prov
//   .radarmbg kabko <kodeProv>        misaal: .radarmbg kabko 31
//   .radarmbg kec <kodeKabko>         misaal: .radarmbg kec 31.71
//   .radarmbg kel <kodeKec>           misaal: .radarmbg kel 31.71.01
//   .radarmbg School <kodeKel>       misaal: .radarmbg School 31.71.01.1001
//   .radarmbg menu <idSekolah>
// Portal BGN use karta hai Cloudflare Turnstile. Session taken ke zariye browser headless normal (baghair trik penyamaran)
// aur mein-cache 15 minute; agar portal Fixed rejected, command hoga jawab diya nakaam.
import fs from 'fs'
import os from 'os'
import path from 'path'

const BASE_URL = 'https://www.bgn.go.id/radar-mbg'
const SESSION_FILE = path.join(os.tmpdir(), 'radar_mbg_session.json')
const CACHE_TTL = 15 * 60 * 1000
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
const MAX_ROWS = 40

const PORSI_MAP = {
    small: 'Porsi Chota (TK/PAUD & SD Class 1–3)',
    large: 'Porsi Bada (SD Class 4–6, SMP, SMA/SMK, Teacher & Power pendidik)',
    balita: 'Balita (Age 6–59 Month)',
    pregnant: 'Mother Hamil',
    nursing: 'Mother Menyusui',
    sample: 'Sample Food'
}

// ───────── browser & Session ─────────
async function launchBrowser() {
    const { default: puppeteer } = await import('puppeteer')
    const candidates = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']
    const executablePath = candidates.find(p => p && fs.existsSync(p))
    return puppeteer.launch({
        headless: 'new',
        ...(executablePath ? { executablePath } : {}),
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--window-size=1280,800']
    })
}

function readSession() {
    try {
        const d = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'))
        if (Date.now() - (d.timestamp || 0) < CACHE_TTL && d.cookies?.length) return d
    } catch {}
    return null
}

async function ensureSession() {
    const cached = readSession()
    if (cached) return cached
    const browser = await launchBrowser()
    try {
        const page = await browser.newPage()
        await page.setViewport({ width: 1280, height: 800 })
        await page.setUserAgent(UA)
        await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle2', timeout: 35000 })
        // dein waqt widget Turnstile complete kar raha hai verifikasinya khud
        const t0 = Date.now()
        while (Date.now() - t0 < 10000) {
            const ok = await page.evaluate(() => !document.querySelector('#mbg-turnstile') || (window.turnstile?.getResponse?.()?.length > 10)).catch(() => false)
            if (ok) break
            await new Promise(r => setTimeout(r, 600))
        }
        const cookies = await page.cookies()
        const data = { timestamp: Date.now(), cookies }
        try { fs.writeFileSync(SESSION_FILE, JSON.stringify(data)) } catch {}
        return data
    } finally {
        await browser.close().catch(() => {})
    }
}

async function api(endpoint) {
    const session = await ensureSession()
    const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`
    const headers = {
        'User-Agent': UA,
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        Referer: `${BASE_URL}/`,
        Cookie: (session.cookies || []).map(c => `${c.name}=${c.value}`).join('; ')
    }
    try {
        const res = await fetch(url, { headers, signal: AbortSignal.timeout(12000) })
        if (res.status === 200) return await res.json()
    } catch {}

    // Reserve: panggil se mein konteks browser
    const browser = await launchBrowser()
    try {
        const page = await browser.newPage()
        await page.setUserAgent(UA)
        if (session.cookies?.length) await page.setCookie(...session.cookies)
        await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {})
        const r = await page.evaluate(async (u) => {
            try {
                const x = await fetch(u, { headers: { Accept: 'application/json' } })
                const t = await x.text()
                try { return { ok: true, data: JSON.parse(t) } } catch { return { ok: false, error: t.slice(0, 150) } }
            } catch (e) { return { ok: false, error: e.message } }
        }, url)
        if (r?.ok) return r.data
        try { fs.unlinkSync(SESSION_FILE) } catch {}
        throw new Error('Portal BGN rejected Request (shayad verifikasi Cloudflare). Baad mein dobara koshish karein.')
    } finally {
        await browser.close().catch(() => {})
    }
}

// ───────── Display ─────────
const list = (title, rows, fmt) => {
    const shown = rows.slice(0, MAX_ROWS).map(fmt).join('\n')
    return `${title}\n\n${shown}${rows.length > MAX_ROWS ? `\n… aur ${rows.length - MAX_ROWS} baqi` : ''}`
}

const ACTIONS = {
    prov: {
        alias: ['prov', 'provinsi'],
        run: async () => {
            const rows = (await api('/api/region/v1/provinsi?page_size=50'))?.data || []
            if (!rows.length) return 'Data Province empty.'
            return list(`🗺️ *PROVINCE* (${rows.length})`, rows, p => `• *${p.kode_prov_dagri}* — ${p.provinsi}`) + `\n\nContinue karein: .radarmbg kabko <kode>`
        }
    },
    kabko: {
        alias: ['kabko', 'kabupaten', 'kota'], need: 'code Province, example: 31',
        run: async (k) => {
            const rows = (await api(`/api/region/v1/kabupaten-kota/dagri/${encodeURIComponent(k)}`))?.data || []
            if (!rows.length) return `Nahi maujood hai District/City ke liye code ${k}.`
            return list(`🏙️ *DISTRICT/CITY* (${rows.length})`, rows, x => `• *${x.kode_kabko_dagri}* — ${x.kabupaten_kota}`) + `\n\nContinue karein: .radarmbg kec <kode>`
        }
    },
    kec: {
        alias: ['kec', 'kecamatan'], need: 'code District/City, example: 31.71',
        run: async (k) => {
            const rows = (await api(`/api/region/v1/kecamatan/dagri/${encodeURIComponent(k)}`))?.data || []
            if (!rows.length) return `Nahi maujood hai kecamatan ke liye code ${k}.`
            return list(`🏘️ *KECAMATAN* (${rows.length})`, rows, x => `• *${x.kode_kec_dagri}* — ${x.kecamatan}`) + `\n\nContinue karein: .radarmbg kel <kode>`
        }
    },
    kel: {
        alias: ['kel', 'kelurahan'], need: 'code kecamatan, example: 31.71.01',
        run: async (k) => {
            const rows = (await api(`/api/region/v1/kelurahan/dagri/${encodeURIComponent(k)}`))?.data || []
            if (!rows.length) return `Nahi maujood hai kelurahan ke liye code ${k}.`
            return list(`🏡 *KELURAHAN* (${rows.length})`, rows, x => `• *${x.kode_kel_dagri}* — ${x.kelurahan}`) + `\n\nContinue karein: .radarmbg School <kode>`
        }
    },
    sekolah: {
        alias: ['sekolah', 'instansi'], need: 'code kelurahan, example: 31.71.01.1001',
        run: async (k) => {
            const rows = (await api(`/api/public-portal/public/v1/institutions?kode_kel_dagri=${encodeURIComponent(k)}&per_page=100`))?.data || []
            if (!rows.length) return `Nahi maujood hai School/instansi ke liye code ${k}.`
            return list(`🏫 *SCHOOL / INSTANSI* (${rows.length})`, rows, x => `• *${x.id}* — ${x.nama}${x.jenjang || x.tingkat ? ` (${x.jenjang || x.tingkat})` : ''}${x.sppg?.nama ? `\n   SPPG: ${x.sppg.nama}` : ''}`) + `\n\nCheck karein menu: .radarmbg menu <id>`
        }
    },
    menu: {
        alias: ['menu'], need: 'ID School, example: SD-10023',
        run: async (id) => {
            const json = await api(`/api/public-portal/public/v1/institutions/${encodeURIComponent(id)}/menus`)
            const d = json?.data || json
            if (!d || (typeof d === 'object' && !Object.keys(d).length)) return 'Menu abhi nahi dirilis ya instansi nahi mila.'
            const g = d.kandungan_gizi || d.gizi || {}
            const v = (x, u) => (x ? `${x} ${u}` : '-')
            const porsiRaw = d.porsi || d.target_porsi || []
            const porsi = Array.isArray(porsiRaw) && porsiRaw.length ? porsiRaw.map(p => PORSI_MAP[String(p).toLowerCase()] || p) : []
            return (
                `🍱 *MENU MBG Din Ye*\n\n` +
                `🏫 ${d.instansi?.nama || d.nama_sekolah || id}\n` +
                `📅 ${d.tanggal || new Date().toISOString().split('T')[0]}\n` +
                `🍽️ ${d.nama_menu || d.menu || 'Menu Eat Bergizi Free'}\n` +
                (d.deskripsi ? `📝 ${d.deskripsi}\n` : '') +
                `\n*Kandungan gizi*\n` +
                `• Taqat : ${v(g.energi ?? g.kalori, 'kkal')}\n• Protein : ${v(g.protein, 'g')}\n• Lemak : ${v(g.lemak, 'g')}\n• Karbohidrat : ${v(g.karbohidrat, 'g')}\n• Serat : ${v(g.serat, 'g')}\n` +
                (porsi.length ? `\n*Sasaran*\n${porsi.map(p => `• ${p}`).join('\n')}\n` : '') +
                `\n👨‍🍳 SPPG: ${d.sppg?.nama || d.nama_sppg || '-'}`
            )
        }
    }
}

let handler = async (m, { sock, text, reply, prefix, command }) => {
    const [act, ...rest] = String(text || '').trim().split(/\s+/)
    const arg = rest.join(' ').trim()
    const key = Object.keys(ACTIONS).find(k => ACTIONS[k].alias.includes((act || '').toLowerCase()))

    if (!key) {
        return reply(
            `🍱 *RADAR MBG — BGN*\n\n` +
            `${prefix + command} prov\n` +
            `${prefix + command} kabko <kodeProv>  (31)\n` +
            `${prefix + command} kec <kodeKabko>  (31.71)\n` +
            `${prefix + command} kel <kodeKec>  (31.71.01)\n` +
            `${prefix + command} School <kodeKel>  (31.71.01.1001)\n` +
            `${prefix + command} menu <idSekolah>  (SD-10023)\n\n` +
            `_Telusuri se Province pahunch gaya School, phir check karein menu & gizi din ye._`
        )
    }
    const a = ACTIONS[key]
    if (a.need && !arg) return reply(`Fill karein ${a.need}\nMisaal: ${prefix + command} ${key} ${a.need.split('contoh: ')[1]}`)

    await reply('⏳ Fetch kar raha hai data se portal BGN…')
    try {
        return reply(await a.run(arg))
    } catch (e) {
        return reply(`❌ ${e.message || 'Data fetch karne mein error aa gaya'}`)
    }
}

handler.command = ['radarmbg']
handler.help = ['radarmbg <prov|kabko|kec|kel|sekolah|menu>']
handler.tags = ['tools']
handler.limit = true

export default handler
