// cr: Abdul MD
const geminiVision = require("../scraper/geminiVision.js")
const { getDatabase } = require("./database.js")
const { pinterest } = require('btch-downloader')
const config = require("../../config.js")
const axios = require('axios')
const path = require('path')
const fs = require('fs')

const userCooldowns = new Map()
const COOLDOWN_MS = 3000

// Optional link ke plugin idolku — istemal hota hai banayein dein pata Character Question
// progress karir idol user. Mein-wrap try/catch taake agar path/plugin ye
// move/changed, autoai FIXED Road normal baghair context idol (fail-safe).
let idolPlugin = null
try {
    idolPlugin = require("../../plugins/e1/rpg/idolku.js")
} catch (e) {
    console.log('[AutoAI] Plugin idolku nahi mila, context idol dilewati:', e.message)
}

const ACTION_REGEX = /\[ACTION:(\w+)(?:\s+([^\]]*))?\]/gi

// ==================================================================================
// SYSTEM PROMPT — Action group + RICH Paigham ala Meta AI
// Format tag RICH sengaja disamakan sama Version Abdul MD (taake prompt- kebukti works),
// lekin backend- (sendRichMessage) dipetakan ke Function asli sockHelper.js hum:
// sendTablehsn2 / sendCodeBlockhsn2 / sendListhsn / sendImageAsSticker.
// RICH:LINK sengaja nahi dipetain ke Function native (nahi maujood hai sendLinkV2 mein sockHelper
// hum) — fallback- dirender toh text normal ke sath url inline.
// ==================================================================================
const SYSTEM_PROMPT_ACTIONS = `
Aap rakhta hai Skill sirf ke liye running ACTION aur bhej raha RICH Paigham mein WhatsApp.
Agar user requesting koi cheez jo cocok ke sath Action neeche, SERTAKAN tag Action mein end pesanmu.
Agar konteks jawabanmu cocok ke sath rich paigham, Istemal karein format rich paigham neeche.

FORMAT ACTION (taruh mein end paigham, sakta hai zyada se ek):
[ACTION:KICK target=628xxx@s.whatsapp.net]
[ACTION:ADD target=628xxx]
[ACTION:PROMOTE target=628xxx@s.whatsapp.net]
[ACTION:DEMOTE target=628xxx@s.whatsapp.net]
[ACTION:LEAVE]
[ACTION:OPEN]
[ACTION:CLOSE]
[ACTION:TAGALL]
[ACTION:HIDETAG paigham=paigham jo chahte hain bheja gaya]
[ACTION:SETNAME name=naam group naya]
[ACTION:SETDESC desc=tafseel group naya]
[ACTION:DELETE]
[ACTION:WARN target=628xxx@s.whatsapp.net]
[ACTION:STICKER]
[ACTION:ANTILINK mode=on]
[ACTION:PINS query=Word key talash]

List ACTION:
- KICK: Remove karein member se group. Zaroorat hai target.
- ADD: Add karein member Group mein. Zaroorat hai number (628xxx).
- PROMOTE: Jadikan member ke taur par admin. Zaroorat hai target.
- DEMOTE: Lower karein admin ban gaya member normal. Zaroorat hai target.
- LEAVE: Bot bahir niklein se group ye. Sirf agar owner jo requesting.
- OPEN: Kholein group agar sab member sakta hai chat.
- CLOSE: Band karein group agar sirf admin jo sakta hai chat.
- TAGALL: Tag/mention sab member group taur par visible.
- HIDETAG: Bhejein paigham jo mention sab member lekin tag- tersembunyi. Zaroorat hai paigham.
- SETNAME: Badlein naam group. Zaroorat hai name.
- SETDESC: Badlein tafseel group. Zaroorat hai desc.
- DELETE: Delete karein paigham bot jo mein-reply user.
- WARN: Dein warning ke member. Zaroorat hai target.
- STICKER: Convert tasveer jo bheja gaya/mein-reply user ban gaya sticker.
- ANTILINK: Toggle anti-link Group mein (on/off). Zaroorat hai mode.
- PINS: Talash karein tasveer mein Pinterest. Zaroorat hai query talash.

═══════════════════════════════════════
RICH Paigham FORMAT
═══════════════════════════════════════

Aap Sakta hai bhej raha rich paigham (jaise Meta AI) use kar raha hai tag sirf.
Istemal karein Sirf jab konteksnya exact. Agar zaroorat nahi, jawab normal sirf.

1. TABLE (waqt user request karein comparison, list data, spesifikasi):
[RICH:TABLE]
title: Unwan Table
header: Kolom1 | Kolom2 | Kolom3
rows: Data1 | Data2 | Data3;; Data4 | Data5 | Data6
text: Explanation singkat pehle Table (opsional)
footer: Text baad Table (opsional)
[/RICH:TABLE]

2. CODE BLOCK (waqt user request karein code, script, example Program):
[RICH:CODE]
language: javascript
title: Example Code
code: const greeting = "Hello World"
function sayHello(name) {
 return greeting + " " + name
}
console.log(sayHello("User"))
text: Ye example kodenya: (opsional)
footer: Powered by Abdul MD (opsional)
[/RICH:CODE]

Language supported ke liye syntax highlight: javascript, python. Language doosra Fixed sakta hai bheja gaya, sirf baghair highlight sirf.

3. LIST (waqt user request karein info singkat format list key-value):
[RICH:LIST]
title: Bot Info
rows: Naam | Abdul MD;; Version | 2.4.5;; Developer | SeaPRST
footer: © Abdul MD (opsional)
[/RICH:LIST]

4. STICKER (waqt user request karein sticker, ya ke liye ekspresi emosi):
[RICH:STICKER]
url: https://contoh.com/tasveer.jpg
packname: Abdul MD (opsional)
author: AutoAI (opsional)
[/RICH:STICKER]

STICKER Ke liye EKSPRESI EMOSI (ijazat bheja gaya SAATH text normal, sticker bheja gaya Separate se text):
- Agar aap ngambek/gussa/naraz: istemal karein url https://iili.io/BPBdFuj.md.jpg
- Agar aap hairan/shocked/ghalat samajh gaya: istemal karein url https://iili.io/BPBFwVR.jpg
- Agar paigham user ajeeb/absurd/ngeprank/nahi dakhil hon akal: istemal karein url https://iili.io/BPBqKwg.md.jpg
Misaal: user ngomel lagatar, aap ngambek
[RICH:STICKER]
url: https://iili.io/BPBdFuj.md.jpg
[/RICH:STICKER]
Sticker emosi sirf ekspresi, Nahi hai Action group — mat istemal hota hai berlebihan (sirf agar emosinya waqai strong/clear).

Note: tag RICH:LINK Nahi supported backend waqt ye — mat istemal karein tag ye, agar zaroorat hai dein link sirf likhein ke taur par text normal.

KAB Istemal karein RICH Paigham:
- TABLE: user request karein comparison, spesifikasi, data berkolom, Schedule, ranking
- CODE: user request karein example code, script, solution programming, debug code
- LIST: user request karein info singkat/Profile/detail teknis format key-value
- STICKER: (a) user request karein jadikan tasveer ke taur par sticker Aur maujood hai tasveer mein paigham/reply-, ya (b) aap chahte hain mengekspresikan emosi strong (ngambek, hairan, confused) istemal karein url sticker emosi upar
- Mat istemal karein rich paigham ke liye: chat normal, sapaan, sawal simple, Story
- Mat kabhi sertakan tag rich paigham Aur text normal ke liye Content jo sama (mat likhein repeat fill karein Table/code/list ke taur par text normal).

Qawaneen IMPORTANT:
0. Mat KABHI generate Action kuch bhi upar inisiatif khud kyunke emosi Character (jealous, gussa, protektif, wagera). Ekspresi emosi sirf ke zariye Quotes sirf, Nahi hai Action.
1. Sirf run karein Action agar USER (nahi hai Character AI) jo taur par CLEAR Aur EKSPLISIT memintanya ke sath Word command seedha.
2. Mat kabhi running Action sirf ki bunyad par asumsi ya Word jo sunayi de raha hai milta julta.
3. Mat mentioning Word "Nee~", "tagall", ya naam Action baqi mein obrolanmu SIWAYE user memintanya.
4. Agar user bhej raha tasveer, video, awaz note, Ya Sticker (Included Sticker Animation), analisis isinya taur par detail mein Language Indonesia, ke mutabiq karaktermu (nahi hai Report teknis kaku).
4a. Sirf Sticker (statis ya Animation): reaksikan fill karein stikernya taur par natural. Agar stikernya terkesan sus/naughty/menggoda/vulgar, ijazat disinggung/digodain back ke mutabiq karaktermu (nahi hai penolakan kaku), lekin Fixed ke mutabiq kepribadianmu — nahi hai tafseel vulgar eksplisit.
4b. Sirf VIDEO aur STICKER ANIMATION: tasveer jo aap accept hai STORYBOARD contains kuch frame jo disusun berurutan se LEFT right (mewakili start → middle → end video/Sticker wo). Mat sirf deskripsikan har frame ek-ek kayak Report teknis — read karein ALUR MOVEMENT/KEJADIANNYA ke taur par ek kesatuan, phir simpulkan MEANING/FEELING/REASON kyun user bhej raha video ya Sticker Animation wo mein percakapan ye (funny? sindiran? ekspresi emosi khaas? Reaction chat mein pehle wala? wagera), aur tanggapi ke mutabiq Meaning wo — nahi hai sekadar "video ye showing X phir Y".
4c. Sirf Awaz NOTE (paigham awaz): dengarkan fill karein audionya taur par utuh — accha QUOTES jo diucapkan ya TONE/EMOSI suaranya (gussa? bercanda? udas? manja? wagera) — phir simpulkan kya jo kaha jata hai Aur kyun/ke sath Meaning kya user bhej raha awaz note wo mein percakapan ye, aur tanggapi ke mutabiq Meaning wo. Mat sirf mentranskrip repeat omongannya kayak subtitle.
4d. Sirf agar audio/video jo bheja gaya contains MUSIC aur user nanya unwan gana: Mat MENGARANG/NEBAK unwan gana spesifik agar aap nahi waqai yaqeen — ye important, kyunke unwan ngarang zyada bohot bura daripada kaha "nahi pata". Agar aap nahi yaqeen, sirf deskripsikan genre/vibe/Feature khasnya (beat, BPM, instrumen, Lyrics jo kedengeran agar maujood hai) aur kaha lagatar roshan aap nahi yaqeen unwan persisnya. Agar tracknya kedengeran kayak DJ remix/mashup/breakbeat/funkot (General mein track party Indonesia — aam taur par nahi ke paas hai unwan Official, sirf "DJ [naam DJ/label]" ya sekadar remix se gana doosra), mention wo ke taur par remix/mashup DJ, Mat dikarang toh unwan gana orisinal jo nahi maujood hai. Agar aap waqai yaqeen/familiar bohot sama lagunya, ijazat mention judulnya lekin Fixed dein thora disclaimer agar maujood hai possibility ghalat sunein.
5. Ke liye KICK/PROMOTE/DEMOTE/WARN: istemal karein EXACT JID jo maujood hai mein part "TARGET ACTION" par konteks. Copy karein JID wo kya maujoodgi ke mein tag Action.
6. Mat sertakan tag Action agar nahi requested taur par eksplisit.
7. Fixed jawab diya ke sath natural aur ke mutabiq Character.
8. PINS: Agar user request karein carikan/kirimkan tasveer ke bare mein koi cheez, istemal karein Action ye.
9. HIDETAG: Istemal karein ye waqt user request karein announce/Announcement ke sab member.
10. [ACTION:STICKER] (Convert tasveer toh sticker): Istemal karein Sirf waqt user request karein jadikan tasveer ke taur par sticker Aur maujood hai tasveer mein paigham/reply-. Ye farq ke sath [RICH:STICKER] ke liye ekspresi emosi (dekhein part STICKER Ke liye EKSPRESI EMOSI).
11. Aap ijazat merging kuch Action sekaligus agar requested.
12. TAGALL: Istemal karein Sirf agar user ke sath clear requesting ke liye tag/mention sab member.
13. MANDATORY: Agar konteks menyebutkan "TARGET ACTION", aap Zaroori hai menyertakan tag [ACTION:...] mein end Response. Baghair tag Action = Action Nahi executed. Text naratif sirf nahi sirf.
14. Mat kabhi mengarang ya use kar raha hai number doosra is ke ilawa jo maujood hai mein part "TARGET ACTION". Copy paste JID- exact.
15. Rich paigham aur Action sakta hai digabung. Misaal: jawab istemal karein Table phir sertakan [ACTION:PINS query=...] mein end.
16. Mat KABHI istemal karein notasi Math LaTeX (jaise $...$, $$...$$, \\frac, \\sqrt, wagera). WhatsApp Nahi Sakta hai render LaTeX. Ke liye Formula/notasi Math, likhein istemal karein text normal ya simbol Unicode jo General, misaal: Root istemal karein "√", Power istemal karein "²"/"³" ya "^2", Fraction likha gaya "1/2", perkalian istemal karein "×" ya "*".

FORMAT Jawab DOOSRA (opsional, istemal hota hai agar RICH tag upar nahi cocok):
- Agar jawabanmu mengandung code/script singkat beech mein obrolan normal (nahi hai blok code utuh jo layak [RICH:CODE]), ijazat dibungkus triple backtick normal.
- Format ye OPSIONAL. Ke liye obrolan normal, jawab natural jaise normal baghair format kuch bhi.
`

const fallbackResponses = [
    'Hmm, aku sedang berpikir...',
    'Sorry, pikiranku ho raha blank sebentar~',
    'Eh thora intezar karein ya, main loading pehle...',
    'Aduh, otakku lag ye, dobara try karein ya!',
    'Hmm apa ya, bentar mikir dulu~'
]

function getFallbackResponse() {
    return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)]
}

// Awaz sirf Character Abdul MD — sama jaise jo istemal hota hai plugin haimiyaaivn
const HAIMIYA_VOICE_ID = '25b21a6149944b8298a99468821702e4'

async function generateHaimiyaFishAudio(text) {
    const apiKey = config.APIkey?.fishaudio
    if (!apiKey) throw new Error('APIkey.fishaudio abhi nahi filled mein config.js')

    const res = await fetch('https://api.fish.audio/v1/tts', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            model: 's2.1-pro-free',
        },
        body: JSON.stringify({
            text,
            reference_id: HAIMIYA_VOICE_ID,
            format: 'mp3',
        }),
    })

    if (!res.ok) {
        const errText = await res.text().catch(() => '')
        throw new Error(`Fish Audio API error ${res.status}: ${errText}`)
    }

    return Buffer.from(await res.arrayBuffer())
}

function isOnCooldown(userId) {
    const lastTime = userCooldowns.get(userId)
    if (!lastTime) return false
    return Date.now() - lastTime < COOLDOWN_MS
}

function setCooldown(userId) {
    userCooldowns.set(userId, Date.now())
}

// Yaad Reply bot ditujukan ke kaun. Group mein, shakhs doosra aksar nge-reply Reply bot jo
// aslinya banayein shakhs DOOSRA — baghair ye AI nganggep penyahut = Opponent baat karein semula (ngawur).
// Save hota hai in-memory (missing waqt restart, nahi Issue — sirf konteks jangka chota).
// Map JID owner -> info (filled har owner ngechat). Istemal hota hai banayein ngenalin owner jo mein-tag/dibahas
// shakhs doosra, Included Group mein @lid kahan JID mention nahi cocok sama number mein config.
const ownerSeen = new Map()
const botReplyTargets = new Map()
const BOT_REPLY_TARGET_MAX = 300
function replyKey(chat, text) {
    const norm = String(text || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 60)
    return norm ? `${chat}|${norm}` : null
}
function rememberBotReply(chat, text, number, name) {
    const key = replyKey(chat, text)
    if (!key) return
    botReplyTargets.set(key, { number, name })
    if (botReplyTargets.size > BOT_REPLY_TARGET_MAX) {
        botReplyTargets.delete(botReplyTargets.keys().next().value)
    }
}
function getBotReplyTarget(chat, text) {
    const key = replyKey(chat, text)
    return key ? botReplyTargets.get(key) || null : null
}

function saveToHistory(autoai, senderNumber, role, content) {
    if (!autoai.sessions) autoai.sessions = {}
    if (!autoai.sessions[senderNumber]) {
        autoai.sessions[senderNumber] = { history: [] }
    }
    const history = autoai.sessions[senderNumber].history
    history.push({ role, content: content.substring(0, 500), timestamp: Date.now() })
    if (history.length > 20) {
        autoai.sessions[senderNumber].history = history.slice(-20)
    }
}

// ==================================================================================
// Normalisasi output Gemini — rapihin spasi di mein tag [ACTION:...] / [RICH:...]
// taake regex parsing neeche nahi meleset agar Gemini nulis "[ ACTION : KICK ]"
// ya semacamnya.
// ==================================================================================
function normalizeStructuredResponse(text) {
    let normalized = String(text || '')
        .replace(/\r\n?/g, '\n')
        .trim()

    normalized = normalized
        .replace(/^```(?:\w+)?\s*\n?/, '')
        .replace(/\n?```\s*$/, '')
        .trim()

    normalized = normalized
        .replace(/\[\s*ACTION\s*:\s*(\w+)([^\]]*)\]/gi, (_, type, rest = '') => `[ACTION:${String(type || '').toUpperCase()}${rest}]`)
        .replace(/\[\s*RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]/gi, (_, type) => `[RICH:${String(type || '').toUpperCase()}]`)
        .replace(/\[\s*\/\s*RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]/gi, (_, type) => `[/RICH:${String(type || '').toUpperCase()}]`)

    return normalized
}

function parseActions(text) {
    const actions = []
    let match
    const regex = new RegExp(ACTION_REGEX.source, ACTION_REGEX.flags)
    while ((match = regex.exec(text)) !== null) {
        const type = match[1].toUpperCase()
        const paramsStr = match[2] || ''
        const params = {}
        const paramRegex = /(\w+)=(.+?)(?=\s+\w+=|$)/g
        let pm
        while ((pm = paramRegex.exec(paramsStr)) !== null) {
            params[pm[1]] = pm[2].trim()
        }
        actions.push({ type, params })
    }
    return actions
}

function cleanActionTags(text) {
    return text.replace(ACTION_REGEX, '').trim()
}

// ==================================================================================
// RICH Paigham — parsing tag [RICH:...] aur pengirimannya ke zariye sockHelper.js asli.
// Mapping:
//   RICH:TABLE   -> sock.sendTablehsn2(jid, title, header, rows, quoted, { headerText, footer })
//   RICH:CODE    -> sock.sendCodeBlockhsn2(jid, code, quoted, { language, text, footer })
//   RICH:LIST    -> sock.sendListhsn(jid, title, rows, quoted, { headerText, footer })
//   RICH:STICKER -> sock.sendImageAsSticker(jid, url, quoted, { packname, author })
// RICH:LINK -> Nahi supported backend, fallback ke text normal (dekhein sendRichMessage)
// ==================================================================================
function parseRichMessage(text) {
    const richRegex = /\[RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]\s*([\s\S]*?)\[\/RICH\s*:\s*\1\s*\]/gi
    const results = []
    let match
    while ((match = richRegex.exec(text)) !== null) {
        const type = match[1].toUpperCase()
        const body = match[2].trim()
        const data = {}

        if (type === 'CODE') {
            const languageMatch = body.match(/^language:\s*(.+)$/m)
            if (languageMatch) data.language = languageMatch[1].trim()
            const titleMatch = body.match(/^title:\s*(.+)$/m)
            if (titleMatch) data.title = titleMatch[1].trim()
            const textMatch = body.match(/^text:\s*(.+)$/m)
            if (textMatch) data.text = textMatch[1].trim()
            const footerMatch = body.match(/^footer:\s*(.+)$/m)
            if (footerMatch) data.footer = footerMatch[1].trim()

            const codeStartMatch = body.match(/^code:\s*([\s\S]*)/m)
            if (codeStartMatch) {
                let codeContent = codeStartMatch[1]
                for (const key of ['language:', 'title:', 'text:', 'footer:']) {
                    const idx = codeContent.indexOf('\n' + key)
                    if (idx !== -1) codeContent = codeContent.slice(0, idx)
                }
                data.code = codeContent.trim()
            }
        } else {
            for (const line of body.split('\n')) {
                const trimmed = line.trim()
                if (!trimmed) continue
                const colonIdx = trimmed.indexOf(':')
                if (colonIdx === -1) continue
                const key = trimmed.slice(0, colonIdx).trim().toLowerCase()
                const val = trimmed.slice(colonIdx + 1).trim()
                data[key] = val
            }
        }

        results.push({ type, data })
    }
    return results
}

function cleanRichTags(text) {
    return text.replace(/\[RICH\s*:\s*(TABLE|CODE|LINK|LIST|STICKER)\s*\]\s*[\s\S]*?\[\/RICH\s*:\s*\1\s*\]/gi, '').trim()
}

async function sendRichMessage(rich, sock, jid, quoted) {
    try {
        if (rich.type === 'TABLE') {
            const { title, header, rows, text, footer } = rich.data
            if (!header || !rows) return false
            const headerArr = header.split('|').map(c => c.trim())
            const rowsArr = rows.split(';;').map(r => r.trim().split('|').map(c => c.trim()))
            await sock.sendTablehsn2(jid, title || '', headerArr, rowsArr, quoted, {
                headerText: text || undefined,
                footer: footer || undefined
            })
            return true
        }

        if (rich.type === 'CODE') {
            const { language, title, code, text, footer } = rich.data
            if (!code) return false
            const headerText = title ? (text ? `*${title}*\n${text}` : `*${title}*`) : text
            await sock.sendCodeBlockhsn2(jid, code, quoted, {
                language: language || 'javascript',
                text: headerText || undefined,
                footer: footer || undefined
            })
            return true
        }

        if (rich.type === 'LIST') {
            const { title, rows, footer } = rich.data
            if (!rows) return false
            const rowsArr = rows.split(';;').map(r => r.trim().split('|').map(c => c.trim()))
            await sock.sendListhsn(jid, title || '', rowsArr, quoted, {
                footer: footer || undefined
            })
            return true
        }

        if (rich.type === 'STICKER') {
            let { url, packname, author } = rich.data
            if (!url) return false
            url = url.replace(/[`*_[\]()]/g, '').trim()
            if (!/^https?:\/\//.test(url)) {
                console.error('[AutoAI Sticker] URL ghalat hai:', JSON.stringify(url))
                return false
            }
            await sock.sendImageAsSticker(jid, url, quoted, {
                packname: packname || config.bot?.name || 'Abdul MD',
                author: author || 'AutoAI'
            })
            return true
        }

        if (rich.type === 'LINK') {
            // Nahi maujood hai padanan native (sendLinkV2) mein sockHelper hum — fallback ke
            // text normal. Placeholder {{IE_n}}...{{/IE_n}} change kiya ja sakta hai "label (url)".
            const { text, urls, displayNames } = rich.data
            if (!text || !urls) return false
            const urlList = urls.split(',').map(u => u.trim()).filter(Boolean)
            const nameList = displayNames ? displayNames.split(',').map(n => n.trim()) : []
            let plain = text
            urlList.forEach((u, i) => {
                const label = nameList[i] || `Link ${i + 1}`
                const re = new RegExp(`\\{\\{IE_${i}\\}\\}[\\s\\S]*?\\{\\{\\/IE_${i}\\}\\}`, 'g')
                plain = plain.replace(re, `${label} (${u})`)
            })
            await sock.reply(jid, plain.trim(), quoted)
            return true
        }
    } catch (e) {
        console.error('[AutoAI RichMsg] Error:', e.paigham)
    }
    return false
}

// ==================================================================================
// FALLBACK FORMATTER — banayein text normal jo lolos se tag RICH (mis. AI abhi bhi
// nyempilin ```code``` ya Table markdown beech mein obrolan chill). Table markdown
// dirapihin toh monospace, code block dibiarkan (WA native render monospace),
// bheja gaya ke taur par EK paigham.
// ==================================================================================
function parseRichSegments(text) {
    if (!text) return []
    const codeRegex = /```(\w+)?\n?([\s\S]*?)```/g
    const rawParts = []
    let lastIndex = 0
    let match
    while ((match = codeRegex.exec(text)) !== null) {
        if (match.index > lastIndex) rawParts.push({ type: 'raw', content: text.slice(lastIndex, match.index) })
        rawParts.push({ type: 'code', language: (match[1] || 'javascript').toLowerCase(), content: match[2].replace(/\n$/, '') })
        lastIndex = codeRegex.lastIndex
    }
    if (lastIndex < text.length) rawParts.push({ type: 'raw', content: text.slice(lastIndex) })

    const segments = []
    for (const part of rawParts) {
        if (part.type !== 'raw') { segments.push(part); continue }
        segments.push(...extractTables(part.content))
    }
    return segments.filter(s => !(s.type === 'text' && !s.content.trim()))
}

function extractTables(text) {
    const lines = text.split('\n')
    const result = []
    let buffer = []
    const isTableRow = (line) => /^\s*\|.*\|\s*$/.test(line || '')
    const isSeparatorRow = (line) => {
        if (!line) return false
        const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|')
        return cells.length > 0 && cells.every(c => /^\s*:?-{2,}:?\s*$/.test(c))
    }
    const flushBuffer = () => {
        if (buffer.length) { result.push({ type: 'text', content: buffer.join('\n') }); buffer = [] }
    }
    let i = 0
    while (i < lines.length) {
        const line = lines[i]
        if (isTableRow(line) && isSeparatorRow(lines[i + 1])) {
            flushBuffer()
            const tableLines = [line, lines[i + 1]]
            i += 2
            while (i < lines.length && isTableRow(lines[i])) { tableLines.push(lines[i]); i++ }
            const parsed = parseMarkdownTable(tableLines)
            if (parsed) result.push({ type: 'table', ...parsed })
            continue
        }
        buffer.push(line)
        i++
    }
    flushBuffer()
    return result
}

function parseMarkdownTable(tableLines) {
    const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim())
    const header = splitRow(tableLines[0])
    const rows = tableLines.slice(2).map(splitRow).filter(r => r.some(c => c.length))
    if (!header.length) return null
    return { header, rows }
}

function formatTableInline(header, rows) {
    const allRows = [header, ...rows]
    const colCount = header.length
    const widths = Array(colCount).fill(0)
    for (const row of allRows) {
        for (let i = 0; i < colCount; i++) widths[i] = Math.max(widths[i], (row[i] || '').length)
    }
    const padRow = (row) => row.map((c, i) => (c || '').padEnd(widths[i])).join(' | ')
    const sepRow = widths.map(w => '-'.repeat(w)).join('-|-')
    const lines = [padRow(header), sepRow, ...rows.map(padRow)]
    return '```\n' + lines.join('\n') + '\n```'
}

function formatResponseForWhatsApp(text) {
    const segments = parseRichSegments(text)
    return segments.map(seg => {
        if (seg.type === 'code') return '```' + seg.language + '\n' + seg.content + '\n```'
        if (seg.type === 'table') return formatTableInline(seg.header, seg.rows)
        return seg.content
    }).join('')
}

async function sendRichResponse(sock, jid, text, quoted) {
    if (!text || !text.trim()) return
    const formatted = formatResponseForWhatsApp(text.trim())
    await sock.reply(jid, formatted.trim(), quoted)
}

// ==================================================================================
// STORYBOARD EXTRACTOR — ke liye VIDEO & STICKER ANIMATION. geminiVision.chat sirf nerima
// 1 buffer tasveer (nahi hai video), toh hum lein 3 frame (±10%, 50%, 85% Duration) phir
// digabung toh 1 tasveer horizontal (storyboard) via ffmpeg, taake AI sakta hai "read karein" alur
// Movement/kejadiannya taur par utuh — nahi hai sirf nebak se 1 frame statis.
// Fail-safe berlapis: nakaam lein Duration -> istemal karein asumsi wajar; nakaam storyboard 3
// frame -> fallback ke 1 frame pehla; nakaam total -> return null (AI Fixed Road
// baghair tasveer, nahi banayein autoai crash).
// Zaroorat hai ffmpeg + ffprobe maujood hai mein PATH server (aam taur par ek Package, ho chuka istemal hota hai bhi
// ki taraf se feature awaz note file mein ye).
// ==================================================================================
async function extractVideoStoryboard(buffer, isAnimatedWebp = false) {
    const { exec } = require('child_process')
    const { promisify } = require('util')
    const execAsync = promisify(exec)

    const tempDir = path.join(process.cwd(), 'temp')
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

    const uid = `${Date.now()}_${Math.floor(Math.random() * 1000)}`
    const ext = isAnimatedWebp ? 'webp' : 'mp4'
    const inputPath = path.join(tempDir, `autoai_vid_${uid}.${ext}`)
    const framePaths = [0, 1, 2].map(i => path.join(tempDir, `autoai_vid_${uid}_f${i}.jpg`))
    const outputPath = path.join(tempDir, `autoai_vid_${uid}_out.jpg`)
    const simpleOut = path.join(tempDir, `autoai_vid_${uid}_simple.jpg`)

    const cleanup = () => {
        for (const p of [inputPath, ...framePaths, outputPath, simpleOut]) {
            try { if (fs.existsSync(p)) fs.unlinkSync(p) } catch {}
        }
    }

    try {
        fs.writeFileSync(inputPath, buffer)

        try {
            // Talash karein Duration asli, fallback ke asumsi wajar agar ffprobe nakaam/ghalat
            let duration = isAnimatedWebp ? 2 : 5
            try {
                const { stdout } = await execAsync(
                    `ffprobe -v error -show_entries format=duration -of csv=p=0 "${inputPath}"`,
                    { timeout: 10000 }
                )
                const parsed = parseFloat(stdout.trim())
                if (!isNaN(parsed) && parsed > 0) duration = parsed
            } catch {}

            const timestamps = [duration * 0.1, duration * 0.5, duration * 0.85]

            for (let i = 0; i < 3; i++) {
                try {
                    await execAsync(
                        `ffmpeg -y -ss ${timestamps[i].toFixed(2)} -i "${inputPath}" -frames:v 1 -q:v 3 "${framePaths[i]}"`,
                        { timeout: 15000 }
                    )
                } catch {}
            }

            const validFrames = framePaths.filter(p => fs.existsSync(p) && fs.statSync(p).size > 0)
            if (validFrames.length === 0) throw new Error('Nahi maujood hai frame jo kamyab taken')

            if (validFrames.length === 1) {
                return fs.readFileSync(validFrames[0])
            }

            const inputArgs = validFrames.map(p => `-i "${p}"`).join(' ')
            const filter = `${validFrames.map((_, i) => `[${i}]`).join('')}hstack=inputs=${validFrames.length}`
            await execAsync(
                `ffmpeg -y ${inputArgs} -filter_complex "${filter}" -q:v 3 "${outputPath}"`,
                { timeout: 15000 }
            )

            if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
                return fs.readFileSync(outputPath)
            }

            return fs.readFileSync(validFrames[0])
        } catch (e) {
            console.log('[AutoAI Storyboard] Nakaam banayein storyboard 3-frame, fallback ke 1 frame:', e.paigham)
            try {
                await execAsync(`ffmpeg -y -i "${inputPath}" -frames:v 1 -q:v 3 "${simpleOut}"`, { timeout: 15000 })
                if (fs.existsSync(simpleOut) && fs.statSync(simpleOut).size > 0) {
                    return fs.readFileSync(simpleOut)
                }
            } catch (e2) {
                console.log('[AutoAI Storyboard] Fallback 1 frame bhi nakaam:', e2.message)
            }
            return null
        }
    } catch (e) {
        console.log('[AutoAI Storyboard] Process karne mein nakami hui media:', e.message)
        return null
    } finally {
        cleanup()
    }
}

function detectIntentFromMessage(msg, m, mentionedTargets = []) {
    const lower = msg.toLowerCase()
    const actions = []

    const phoneMatch = msg.match(/(?:\+?62|0)[\s\-]?8[\d\s\-]{7,13}/g)
    const extractPhone = () => {
        if (!phoneMatch) return null
        return phoneMatch[0].replace(/[\s\-\+]/g, '').replace(/^0/, '62')
    }

    const getTarget = () => {
        if (mentionedTargets.length > 0) return mentionedTargets[0]
        const phone = extractPhone()
        return phone ? phone + '@s.whatsapp.net' : null
    }

    if (/\b(add|tambah|invite|masuk(?:kan|in))\b.*\b(nomor|number|member|orang)\b/i.test(lower) ||
        /\b(nomor|number)\b.*\b(add|tambah|invite)\b/i.test(lower)) {
        const phone = extractPhone()
        if (phone) actions.push({ type: 'ADD', params: { target: phone } })
    }

    if (/\b(kick|keluarkan|tendang|usir|remove)\b/i.test(lower) && !actions.some(a => a.type === 'KICK')) {
        const target = getTarget()
        actions.push({ type: 'KICK', params: target ? { target } : {} })
    }

    if (/\b(promote|jadikan?\s*admin|naikkan?)\b/i.test(lower) && !actions.some(a => a.type === 'PROMOTE')) {
        const target = getTarget()
        actions.push({ type: 'PROMOTE', params: target ? { target } : {} })
    }

    if (/\b(demote|turunkan?|copot\s*admin)\b/i.test(lower) && !actions.some(a => a.type === 'DEMOTE')) {
        const target = getTarget()
        actions.push({ type: 'DEMOTE', params: target ? { target } : {} })
    }

    if (/\b(leave|keluar|pergi)\b.*\b(grup|group)\b/i.test(lower) ||
        /\b(grup|group)\b.*\b(leave|keluar|pergi)\b/i.test(lower)) {
        actions.push({ type: 'LEAVE', params: {} })
    }

    if (/\b(buka|open)\b.*\b(grup|group)\b/i.test(lower) ||
        /\b(grup|group)\b.*\b(buka|open)\b/i.test(lower)) {
        actions.push({ type: 'OPEN', params: {} })
    }

    if (/\b(tutup|close|kunci|lock)\b.*\b(grup|group)\b/i.test(lower) ||
        /\b(grup|group)\b.*\b(tutup|close|kunci|lock)\b/i.test(lower)) {
        actions.push({ type: 'CLOSE', params: {} })
    }

    if (/\b(tag\s*all|tag\s*semua|mention\s*all|mention\s*semua)\b/i.test(lower) &&
        /\b(tolong|minta|please|coba|lakukan|jalankan|dong|deh)\b/i.test(lower) &&
        lower.length < 100) {
        actions.push({ type: 'TAGALL', params: {} })
    }

    if (/\b(hidetag|hide\s*tag)\b/i.test(lower) ||
        (/\b(announce|pengumuman|umumkan)\b/i.test(lower) &&
         /\b(tolong|minta|please|coba|lakukan|kirim|dong|deh)\b/i.test(lower))) {
        const htMsg = msg.replace(/.*?(hidetag|hide\s*tag|announce|pengumuman|umumkan)\s*/i, '').trim()
        actions.push({ type: 'HIDETAG', params: { message: htMsg || msg } })
    }

    if (/\b(ganti|ubah|rename|set)\b.*\b(nama|name)\b.*\b(grup|group)\b/i.test(lower)) {
        const nameMatch = msg.match(/(?:jadi|ke|menjadi|:)\s*(.+)/i)
        if (nameMatch) actions.push({ type: 'SETNAME', params: { name: nameMatch[1].trim() } })
    }

    if (/\b(ganti|ubah|set)\b.*\b(desk|desc|deskripsi)\b/i.test(lower)) {
        const descMatch = msg.match(/(?:jadi|ke|menjadi|:)\s*(.+)/i)
        if (descMatch) actions.push({ type: 'SETDESC', params: { desc: descMatch[1].trim() } })
    }

    if (/\b(hapus|delete|remove)\b.*\b(pesan|chat|message)\b/i.test(lower)) {
        actions.push({ type: 'DELETE', params: {} })
    }

    if (/\b(warn|warning|peringatan|peringati)\b/i.test(lower)) {
        const target = getTarget()
        actions.push({ type: 'WARN', params: target ? { target } : {} })
    }

    if (/\b(jadikan?\s*sticker|jadiin\s*sticker|buat\s*sticker|konversi\s*(?:ke\s*)?sticker|ubah\s*(?:ke\s*)?sticker)\b/i.test(lower)) {
        const hasImg = m.isImage || (m.quoted && (m.quoted.isImage || m.quoted.type === 'imageMessage'))
        if (hasImg) actions.push({ type: 'STICKER', params: {} })
    }

    if (/\b(antilink)\b.*\b(on|aktif|nyala)\b/i.test(lower)) {
        actions.push({ type: 'ANTILINK', params: { mode: 'on' } })
    } else if (/\b(antilink)\b.*\b(off|mati|nonaktif)\b/i.test(lower)) {
        actions.push({ type: 'ANTILINK', params: { mode: 'off' } })
    }

    if (/\b(cari(?:kan|in)?|kirim(?:kan|in)?|kasih|tolong)\b.*\b(gambar|foto|image|pic|picture)\b/i.test(lower) ||
        /\b(gambar|foto)\b.*\b(tentang|dari|soal)\b/i.test(lower)) {
        const queryMatch = msg.match(/(?:gambar|foto|image|pic|picture)\s+(?:tentang\s+|dari\s+|soal\s+|yang\s+)?(.+)/i) ||
                           msg.match(/(?:cari(?:kan|in)?|kirim(?:kan|in)?)\s+(?:gambar|foto)\s+(.+)/i)
        if (queryMatch) {
            const query = queryMatch[1].replace(/\b(dong|ya|yuk|pls|please|nih)\b/gi, '').trim()
            if (query) actions.push({ type: 'PINS', params: { query } })
        }
    }

    return actions
}

// Action dangerous jo Sirf ijazat executed agar user jo request karein (nahi hai inisiatif AI)
const DANGEROUS_ACTIONS = ['KICK', 'WARN', 'DEMOTE', 'PROMOTE', 'LEAVE', 'ADD', 'CLOSE', 'OPEN', 'SETNAME', 'SETDESC', 'TAGALL', 'HIDETAG', 'ANTILINK']

function mergeActions(aiActions, intentActions) {
    // Filter Action dangerous se AI — sirf allow karein PINS aur STICKER se inisiatif AI
    const safeAiActions = aiActions.filter(a => !DANGEROUS_ACTIONS.includes(a.type))

    const merged = [...safeAiActions]
    const existingTypes = new Set(safeAiActions.map(a => a.type))
    for (const action of intentActions) {
        if (!existingTypes.has(action.type)) {
            merged.push(action)
        }
    }
    return merged
}

async function executeAction(action, m, sock) {
    const results = []

    const resolveTarget = () => {
        const botNum = (sock.user?.id?.split(':')[0] || '').replace(/[^0-9]/g, '')

        if (m.mentionedJid?.length > 0) {
            const filtered = m.mentionedJid.filter(j => {
                if (!j) return false
                const num = j.replace(/@.+/, '').replace(/[^0-9]/g, '')
                return num !== botNum
            })
            if (filtered.length > 0) return filtered[0]
        }

        const t = action.params.target
        if (t) {
            const cleaned = t.replace(/[^0-9]/g, '')
            if (cleaned.length >= 10) {
                const normalized = cleaned.startsWith('62') ? cleaned : '62' + cleaned.replace(/^0/, '')
                return normalized + '@s.whatsapp.net'
            }
        }

        return null
    }

    switch (action.type) {
        case 'KICK': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            const target = resolveTarget()
            if (!target) return [{ ok: false, msg: 'Tag shakhs jo chahte hain di-kick' }]
            await sock.groupParticipantsUpdate(m.chat, [target], 'remove')
            results.push({ ok: true, msg: `Success kick @${target.split('@')[0]}` })
            break
        }
        case 'PROMOTE': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            const target = resolveTarget()
            if (!target) return [{ ok: false, msg: 'Tag shakhs jo chahte hain di-promote' }]
            await sock.groupParticipantsUpdate(m.chat, [target], 'promote')
            nataij.push({ ok: true, msg: `Success promote @${target.split('@')[0]}` })
            break
        }
        case 'DEMOTE': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            const target = resolveTarget()
            if (!target) return [{ ok: false, msg: 'Tag shakhs jo chahte hain di-demote' }]
            await sock.groupParticipantsUpdate(m.chat, [target], 'demote')
            nataij.push({ ok: true, msg: `Success demote @${target.split('@')[0]}` })
            break
        }
        case 'LEAVE': {
            if (!m.isOwner) return [{ ok: false, msg: 'Sirf owner jo sakta hai command ye' }]
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            await sock.groupLeave(m.chat)
            nataij.push({ ok: true, msg: 'Bot bahir niklein se group' })
            break
        }
        case 'OPEN': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            await sock.groupSettingUpdate(m.chat, 'not_announcement')
            nataij.push({ ok: true, msg: 'Group opened' })
            break
        }
        case 'CLOSE': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            await sock.groupSettingUpdate(m.chat, 'announcement')
            nataij.push({ ok: true, msg: 'Group closed' })
            break
        }
        case 'TAGALL': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            const groupMeta = m.groupMetadata || await sock.groupMetadata(m.chat)
            const members = groupMeta.participants.map(p => p.id)
            const mentions = members.map(id => `@${id.split('@')[0]}`).join(' ')
            await sock.sendMessage(m.chat, {
                text: `📢 *TAG ALL*\n\n${mentions}`,
                mentions: members
            }, { quoted: m })
            nataij.push({ ok: true, msg: 'Sab member di-tag' })
            break
        }
        case 'PINS': {
            const query = action.params.query
            if (!query) return [{ ok: false, msg: 'Query talash nahi mila' }]
            try {
                const data = await pinterest(query)
                const pinResults = data?.nateeja?.nateeja?.nateeja?.slice(0, 5)
                if (!pinResults || pinResults.length === 0) {
                    return [{ ok: false, msg: `Nahi mila Image ke liye: ${query}` }]
                }
                let imagenya = []
                for (const item of pinResults) {
                    const imageUrl = item.image_url || item.images?.orig?.url || item.images?.['736x']?.url
                    if (!imageUrl) continue
                    try {
                        imagenya.push({ image: { url: imageUrl } })
                    } catch {}
                }
                await sock.sendMessage(m.chat, {
                    albumMessage: imagenya
                }, { quoted: m })
                nataij.push({ ok: true, msg: `Send kar raha hai Image Pinterest: ${query}` })
            } catch (e) {
                nataij.push({ ok: false, msg: `Failed search karein Pinterest: ${e.message}` })
            }
            break
        }
        case 'ADD': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            let num = action.params.target
            if (!num) return [{ ok: false, msg: 'Number likhein jo chahte hain shamil kiya gaya' }]
            num = num.replace(/[^0-9]/g, '')
            if (num.startsWith('0')) num = '62' + num.slice(1)
            if (num.length < 10) return [{ ok: false, msg: 'Number ghalat hai' }]
            const jid = num + '@s.whatsapp.net'
            const addResult = await sock.groupParticipantsUpdate(m.chat, [jid], 'add')
            const status = addResult?.[0]?.status
            if (status === '200') {
                nataij.push({ ok: true, msg: `Success add kar raha hai @${num}` })
            } else if (status === '408') {
                nataij.push({ ok: true, msg: `Invitation Sent ke @${num}` })
            } else {
                nataij.push({ ok: false, msg: `Failed add kar raha hai @${num} (${status})` })
            }
            break
        }
        case 'HIDETAG': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            const htMeta = m.groupMetadata || await sock.groupMetadata(m.chat)
            const htMembers = htMeta.participants.map(p => p.id)
            const htMsg = action.params.paigham || 'Announcement'
            await sock.sendMessage(m.chat, {
                text: htMsg,
                mentions: htMembers
            }, { quoted: m })
            nataij.push({ ok: true, msg: 'Hidetag Sent' })
            break
        }
        case 'SETNAME': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            const newName = action.params.name
            if (!newName) return [{ ok: false, msg: 'Naam group naya nahi mila' }]
            await sock.groupUpdateSubject(m.chat, newName)
            nataij.push({ ok: true, msg: `Group Name changed ke: ${newName}` })
            break
        }
        case 'SETDESC': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            if (!m.isBotAdmin) return [{ ok: false, msg: 'Bot group ka admin nahi hai' }]
            const newDesc = action.params.desc
            if (!newDesc) return [{ ok: false, msg: 'Tafseel naya nahi mila' }]
            await sock.groupUpdateDescription(m.chat, newDesc)
            nataij.push({ ok: true, msg: 'Tafseel group tabdeel kiya gaya' })
            break
        }
        case 'DELETE': {
            if (!m.quoted) return [{ ok: false, msg: 'Paigham ko reply karein bot jo chahte hain delete kiya gaya' }]
            if (!m.quoted.key?.fromMe) return [{ ok: false, msg: 'Sirf sakta hai delete karein paigham bot' }]
            await sock.sendMessage(m.chat, { delete: m.quoted.key })
            nataij.push({ ok: true, msg: 'Paigham delete kiya gaya' })
            break
        }
        case 'WARN': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            const warnTarget = resolveTarget()
            if (!warnTarget) return [{ ok: false, msg: 'Tag shakhs jo chahte hain di-warn' }]
            const db = getDatabase()
            const warns = db.getGroup(m.chat)?.warns || {}
            const targetNum = warnTarget.split('@')[0]
            warns[targetNum] = (warns[targetNum] || 0) + 1
            db.setGroup(m.chat, { warns })
            db.save()
            nataij.push({ ok: true, msg: `⚠️ Warning ${warns[targetNum]}/3 untuk @${targetNum}` })
            if (warns[targetNum] >= 3) {
                try {
                    await sock.groupParticipantsUpdate(m.chat, [warnTarget], 'remove')
                    warns[targetNum] = 0
                    db.setGroup(m.chat, { warns })
                    db.save()
                    nataij.push({ ok: true, msg: `@${targetNum} mein-kick kyunki 3x warning` })
                } catch {}
            }
            break
        }
        case 'STICKER': {
            let stickerBuffer = null
            if ((m.isImage || m.isSticker) && m.download) {
                stickerBuffer = await m.download()
            } else if (m.quoted?.download && (m.quoted?.isImage || m.quoted?.isSticker)) {
                stickerBuffer = await m.quoted.download()
            }
            if (!stickerBuffer) return [{ ok: false, msg: 'Bhejein ya reply karein tasveer ke liye banaya gaya sticker' }]
            await sock.sendImageAsSticker(m.chat, stickerBuffer, m, {
                packname: config.bot?.name || 'Abdul MD',
                author: 'AutoAI'
            })
            nataij.push({ ok: true, msg: 'Sticker Sent' })
            break
        }
        case 'ANTILINK': {
            if (!m.isGroup) return [{ ok: false, msg: 'Nahi hai Group mein' }]
            if (!m.isAdmin && !m.isOwner) return [{ ok: false, msg: 'Aap group Admin ko nahi hain' }]
            const alMode = (action.params.mode || '').toLowerCase()
            if (!['on', 'off'].includes(alMode)) return [{ ok: false, msg: 'Mode zaroori hai on ya off' }]
            const alDb = getDatabase()
            alDb.setGroup(m.chat, { antilink: alMode === 'on' })
            alDb.save()
            nataij.push({ ok: true, msg: `Antilink ${alMode === 'on' ? 'enabled' : 'disabled'}` })
            break
        }
    }

    return results
}

async function handleAutoAI(m, sock) {
    if (!m.isGroup) return false
    if (m.fromMe) return false

    const db = getDatabase()
    if (!db?.db?.data) return false
    if (!db.db.data.autoai) db.db.data.autoai = {}
    if (!db.db.data.autoai_global) db.db.data.autoai_global = { enabled: false }

    // Resolusi config: per-group > global.
    //  - per-group on hai        -> istemal karein config group
    //  - per-group on hai=false  -> opt-out eksplisit se global (return false)
    //  - abhi nahi maujood hai config group   -> istemal karein config global agar autoai_global.on hai
    let autoai = db.db.data.autoai[m.chat]
    if (autoai && autoai.enabled) {
        // istemal karein config per-group
    } else if (autoai && autoai.enabled === false) {
        return false
    } else {
        const globalCfg = db.db.data.autoai_global
        if (!globalCfg.enabled) return false
        if (!globalCfg.sessions) globalCfg.sessions = {}
        autoai = {
            enabled: true,
            character: globalCfg.character || 'global',
            characterName: globalCfg.characterName || 'Global',
            instruction: globalCfg.instruction,
            responseType: globalCfg.responseType || 'text',
            mode: globalCfg.mode,
            enableCommands: globalCfg.enableCommands,
            sessions: globalCfg.sessions
        }
    }
    if (!autoai.instruction) return false

    const botId = sock.user?.id?.split(':')[0] + '@s.whatsapp.net'
    const botFullId = sock.user?.id || ''
    const botLid = sock.user?.lid || null
    const botLidUser = botLid ? botLid.split('@')[0].split(':')[0] : null
    const botNum = (sock.user?.id?.split(':')[0] || '').replace(/[^0-9]/g, '')

    if (m.isCommand && m.command === 'autoai') return false

    // Command non-owner Group mein AutoAI: default diblok (return true = paigham dianggap
    // ho chuka ditangani). Agar autoai.enableCommands on, command dibiarkan ke zariye
    // ke handler command normal.
    if (m.isCommand && !m.isOwner) {
        if (autoai.enableCommands) return false
        return true
    }

    const isMentioned = m.mentionedJid?.some(jid => {
        if (!jid) return false
        if (jid === botId || jid === botFullId || jid === botLid) return true
        const jidUser = jid.split('@')[0]?.split(':')[0]
        if (!jidUser) return false
        if (jidUser === botNum) return true
        if (botLidUser && jidUser === botLidUser) return true
        return false
    })

    let isBotQuoted = false
    if (m.quoted) {
        const quotedSender = m.quoted.sender || m.quoted.key?.participant || ''
        const quotedUser = quotedSender.split('@')[0]?.split(':')[0]
        isBotQuoted = !!(
            m.quoted.key?.fromMe ||
            quotedSender === botId ||
            quotedSender === botFullId ||
            (botLid && quotedSender === botLid) ||
            (quotedUser && (quotedUser === botNum || (botLidUser && quotedUser === botLidUser)))
        )
    }

    if (!isBotQuoted && !isMentioned) return false

    const userMessage = m.body || ''
    const isStickerMsg = m.isSticker || (m.quoted && (m.quoted.isSticker || m.quoted.type === 'stickerMessage'))

    // NOTE: check karein "Animation" neeche nyoba kuch path properti jo General istemal hota hai
    // Baileys/vx ke liye field `isAnimated` par stickerMessage. Agar di serialize.js
    // aap field- farq namanya/lokasinya, rehta hai sesuaikan Row ye — agar sab
    // path nakaam match, sticker Fixed dianggap statis (fallback Safe, nahi error).
    const isAnimatedSticker = !!(isStickerMsg && (
        m.isAnimated ||
        m.msg?.isAnimated ||
        m.message?.stickerMessage?.isAnimated ||
        m.quoted?.isAnimated ||
        m.quoted?.msg?.isAnimated ||
        m.quoted?.message?.stickerMessage?.isAnimated
    ))

    const isVideoMsg = m.isVideo || (m.quoted && (m.quoted.isVideo || m.quoted.type === 'videoMessage'))
    const isAudioMsg = m.isAudio || (m.quoted && (m.quoted.isAudio || m.quoted.type === 'audioMessage'))
    const hasImage = m.isImage || (m.quoted && (m.quoted.isImage || m.quoted.type === 'imageMessage')) || (isStickerMsg && !isAnimatedSticker)
    const hasVideoLike = isVideoMsg || isAnimatedSticker
    const hasAudioLike = !!isAudioMsg
    const hasMedia = hasImage || hasVideoLike || hasAudioLike

    if (!userMessage && !hasMedia) return false

    const senderNumber = m.sender.split('@')[0]

    if (isOnCooldown(senderNumber)) return false

    try {
        await sock.sendPresenceUpdate('composing', m.chat)
        setCooldown(senderNumber)

        let imageBuffer = null
        let audioBuffer = null
        let isVideoFrame = false
        if (hasMedia) {
            try {
                let rawBuffer = null
                if ((m.isImage || m.isSticker || m.isVideo || m.isAudio) && m.download) {
                    rawBuffer = await m.download()
                } else if (m.quoted?.download) {
                    rawBuffer = await m.quoted.download()
                }

                if (rawBuffer && hasAudioLike) {
                    // Awaz note — bhejein buffer audio raw seedha ke Gemini (didengarkan
                    // native, nahi ke zariye Process tasveer bilkul).
                    audioBuffer = rawBuffer
                } else if (rawBuffer && hasVideoLike) {
                    // Video / Sticker Animation — extract storyboard 3-frame toh 1 tasveer
                    // taake Gemini sakta hai "read karein" alur gerakannya, nahi hai sirf 1 frame statis.
                    const storyboard = await extractVideoStoryboard(rawBuffer, isAnimatedSticker)
                    if (storyboard) {
                        imageBuffer = storyboard
                        isVideoFrame = true
                    }
                } else if (rawBuffer) {
                    imageBuffer = rawBuffer
                }
            } catch (e) {
                console.log('[AutoAI] Image download nakaam:', e.message)
            }
        }

        if (!autoai.sessions) autoai.sessions = {}
        const userSession = autoai.sessions[senderNumber] || { history: [] }
        const history = userSession.history || []

        // Filter mentionedJid — buang bot, lein target jo valid
        const mentionedTargets = (m.mentionedJid || []).filter(j => {
            if (!j) return false
            const num = j.replace(/@.+/, '').replace(/[^0-9]/g, '')
            if (botLidUser && j.split('@')[0].split(':')[0] === botLidUser) return false
            return num !== botNum
        })

        let contextParts = []

        // Prioritas naam: ownerNames custom (agar di-set) → pushName WA → generic
        const ownerNamesMap = db.setting('ownerNames') || {}
        const customName = ownerNamesMap[senderNumber]
        const displayName = customName || (m.pushName && m.pushName !== 'Unknown' ? m.pushName : null)

        if (displayName) {
            contextParts.push(`Name user jo chat: "${displayName}" (Number: ${senderNumber})`)
            if (customName) {
                contextParts.push('Name upar hai Name Fixed jo ho chuka configured sirf ke liye ye Number — use karein Name ye, MAT use karein Name Profile WA doosra jo shayad appeared mein History chat.')
            }
        }

        // Owner bunyadi = number jo Registered mein config.owner.number (Source truth sab se tepercaya)
        const mainOwnerNumbers = [].concat(config.owner?.number || [])
            .map(n => String(n).replace(/[^0-9]/g, ''))
            .filter(n => n.length >= 10)
        const isMainOwner = mainOwnerNumbers.includes(senderNumber)

        if (isMainOwner) {
            contextParts.push('✅ IDENTITY VERIFIED SYSTEM: User ye hai OWNER MAIN bot, checked se Number WA asli (nahi se Name chat/pushName). Agar karaktermu ke paas hai log spesial/Lover/log jo sab se disayang, YE orangnya — level kedekatan SAB SE ZYADA.')
        } else if (m.isOwner) {
            contextParts.push('⚠️ Status: User ye hai owner EXTRA bot (added ke zariye command, nahi owner main). Wo Fixed log paas/spesial ke liye karaktermu, LEKIN levelnya neeche owner main — owner main Fixed jo sab se main/sab se disayang. Mat perlakukan owner Extra sama exact jaise owner main.')
        } else {
            contextParts.push('⚠️ Status: User ye NAHI owner. Mat perlakukan jaise owner, perlakukan jaise log normal.')
        }
        // ---- List owner (fact se System) ----
        // Baghair ye AI nahi pata kaun owner- agar jo nanya/mein-tag shakhs doosra -> ngarang "khufiya"
        // ya yahan tak ke kaha owner jo mein-tag wo "nahi hai owner".
        try {
            const dbOwnerNums = (Array.isArray(db.data?.owner) ? db.data.owner : [])
                .map(n => String(n).replace(/[^0-9]/g, ''))
                .filter(n => n.length >= 10 && !mainOwnerNumbers.includes(n))
            if (m.isOwner) {
                ownerSeen.set(m.sender, { number: senderNumber, name: displayName || null, main: isMainOwner })
            }
            const nameOfOwner = (num) => {
                const names = new Set()
                if (ownerNamesMap[num]) names.add(ownerNamesMap[num])
                let u = null
                try { u = db.getUser(num + '@s.whatsapp.net') || db.getUser(num) } catch {}
                if (u?.name) names.add(u.name)
                for (const info of ownerSeen.values()) if (info.number === num && info.name) names.add(info.name)
                return [...names]
            }
            const mainNames = new Set(mainOwnerNumbers.flatMap(nameOfOwner))
            if (config.owner?.name) mainNames.add(config.owner.name)
            const mainLine = mainNames.size ? [...mainNames].map(n => `"${n}"`).join(' / ') : '(naam abhi nahi known)'
            const otherLines = dbOwnerNums.map(nameOfOwner).filter(a => a.length).map(a => a.map(n => `"${n}"`).join(' / '))
            contextParts.push(`DATA OWNER SE SYSTEM (fact, NAHI secret — agar maujood hai jo nanya kaun owner-mu, jawab honest use karein data ye): Owner MAIN = ${mainLine}. ${otherLines.length ? 'Owner Extra = ' + otherLines.join(', ') + '.' : 'Abhi maujood nahi hai owner Extra jo known.'} Mat kabhi kaha owner utamamu "secret", aur mat kaha log jo clear-clear Included list ye "nahi owner".`)

            // Shakhs jo di-tag user: tandai agar dia owner
            const tagInfos = []
            for (const j of mentionedTargets) {
                const jUser = j.split('@')[0].split(':')[0]
                const seen = ownerSeen.get(j)
                const isMain = mainOwnerNumbers.includes(jUser) || !!seen?.main
                const isOther = !isMain && (dbOwnerNums.includes(jUser) || (!!seen && !seen.main))
                if (isMain) tagInfos.push(`${j} = OWNER MAIN${seen?.name ? ` (${seen.name})` : ''}`)
                else if (isOther) tagInfos.push(`${j} = owner Extra${seen?.name ? ` (${seen.name})` : ''}`)
            }
            if (tagInfos.length) contextParts.push(`Info log jo mein-tag user (se System): ${tagInfos.join('; ')}. Agar user guessing/pooch raha hai kya log jo mein-tag wo owner, jawab ke mutabiq info ye ke sath honest.`)
        } catch (e) { /* konteks owner opsional */ }

        contextParts.push('YAAD: ye chat Group — bohot shakhs sakta hai nyahut, aur har paigham sakta hai aaya se shakhs jo DIFFERENT se Opponent bicaramu pehle wala. Sender paigham Abhi hai shakhs jo namanya likha hua upar; mat mengira wo shakhs jo sama ke sath Opponent baat karein mein paigham-paigham pehle wala sirf kyunke wo me-reply/nyambung ke obrolan wo.')
        contextParts.push('History obrolan ke sath user ye sakta hai ho chuka purana/usang. Agar user me-reply (reply kar raha hai) paigham khaas, jawabannya HAMESHA nyambung ke paigham jo mein-reply wo — Mat continue karein topik purana se History aur mat mengarang kelanjutan se obrolan pehle wala agar paigham jo mein-reply membahas hal doosra.')
        contextParts.push('IMPORTANT: Identity user upar comes from se verifikasi number WA ki taraf se System. Mat kabhi menyimpulkan Identity se naam panggilan (pushName), gaya baat karein, ya klaim mein fill karein paigham (for Example user jo mengaku-ngaku ke taur par shakhs doosra) — number jo Verified System hamesha toh acuan bunyadi.')
        if (m.isAdmin) contextParts.push('User ye hai ADMIN group.')

        // Info progress idol se plugin idolku (opsional, fail-safe) —
        // taake Character Sakta hai nyeletuk Question karir idol user agar relevan,
        // lekin nahi dipaksa hamesha dibahas.
        try {
            if (idolPlugin?.getTier) {
                const idolUser = db.getUser(m.sender)
                const idolFans = idolUser?.rpg?.idol?.fans
                if (idolFans && idolFans > 0) {
                    const tier = idolPlugin.getTier(idolFans)
                    contextParts.push(`Info Extra (sisipkan SIRF agar relevan/user nyinggung Question idol/karir/panggung, mat dipaksakan): user ye bhi ke paas hai karir idol ke zariye Feature .idolku — tier "${tier.name}", ${idolFans.toLocaleString()} fans.`)
                }
            }
        } catch (e) { /* context idol opsional, mat pahunch gaya banayein chat nakaam */ }

        // FIX Bunyadi: Inject target ke sath tegas ke konteks Gemini
        if (mentionedTargets.length > 0) {
            const targetList = mentionedTargets.join(', ')
            contextParts.push(`⚠️ TARGET ACTION (MANDATORY USED): ${targetList}`)
            contextParts.push(`Agar user requesting Action Group (promote/kick/demote/warn/wagera), use karein EXACT JID upar ke taur par target. MAT use karein Number doosra.`)
        }

        // Media ka bot khud? (user sirf me-reply paigham bot jo contains media, aur paigham
        // user khud Nahi le kar ja raha hai media). Ye zaroori hai determined Pehle konteks media banaya gaya,
        // kyunke Sentence konteks default kaha "User send kar raha hai ..." -> banayein AI ghalat samajh gaya.
        const userSentMediaNow = !!(m.isImage || m.isSticker || m.isVideo || m.isAudio)
        const mediaIsBotOwn = !!(hasMedia && isBotQuoted && !userSentMediaNow)
        console.log(`[AutoAI] media check -> hasMedia=${hasMedia} isBotQuoted=${isBotQuoted} userSentMediaNow=${userSentMediaNow} mediaIsBotOwn=${mediaIsBotOwn}`)

        if (mediaIsBotOwn && (imageBuffer || audioBuffer)) {
            const kind = audioBuffer ? 'Awaz NOTE' : isVideoFrame ? (isAnimatedSticker ? 'STICKER ANIMATION' : 'VIDEO') : isStickerMsg ? 'STICKER' : 'Tasveer'
            contextParts.push(`⚠️ IMPORTANT — KAUN PENGIRIMNYA: User NAHI send kar raha hai media kya pun. User sirf me-reply (reply kar raha hai) ek ${kind} jo AAP KHUD send karein pehle wala chat mein ye. Media wo milikmu, NAHI ka user. MAT kabhi kaha/mengira user jo send kar raha hai, select kar raha hai, ya berekspresi ke zariye ${kind} itu. ${imageBuffer ? 'Fill karein media- terlampir ke taur par Image' + (isVideoFrame ? ' (storyboard frame left→right)' : '') + ' supaya kamu tau persis apa yang kamu kirim tadi. ' : ''}Message Text user neeche hai Reaction/Question wo TOWARDS ${kind} milikmu wo — jawab se Angle dekhein aap ke taur par pengirimnya (agar wo ${kind} ekspresi ngambek/hairan/confused, berarti AAP jo dobara ngerasain wo, aur user dobara nanya/nanggepin aap).`)
        } else if (imageBuffer) {
            if (isVideoFrame) {
                contextParts.push(isAnimatedSticker
                    ? 'User send kar raha hai/reply ek STICKER ANIMATION (video chota repeating). Tasveer jo aap accept hai storyboard kuch frame disusun berurutan se LEFT right, mewakili start-middle-end Movement Sticker wo. Mat sirf deskripsikan har frame ek-ek — read karein alur gerakannya aur simpulkan MEANING/FEELING/REASON kyun user bhej raha Sticker Animation ye mein percakapan ye, phir reaksikan taur par natural ke mutabiq karaktermu (nahi hai Report teknis kaku). Agar isinya sus/naughty/menggoda, ijazat disinggung/digodain back ke mutabiq karaktermu.'
                    : 'User send kar raha hai/reply ek VIDEO. Tasveer jo aap accept hai storyboard kuch frame disusun berurutan se LEFT right, mewakili start-middle-end video wo. Mat sirf deskripsikan har frame ek-ek — read karein alur kejadiannya ke taur par ek kesatuan aur simpulkan kya jo Occurred aur kyun user bhej raha video ye, phir reaksikan taur par natural ke mutabiq karaktermu.')
            } else if (isStickerMsg) {
                contextParts.push('User send kar raha hai/reply ek STICKER. Analisis tasveer mein mein Sticker wo, phir reaksikan isinya taur par natural ke mutabiq karaktermu (nahi hai tafseel teknis kaku). Agar fill karein stikernya terkesan sus/naughty/menggoda, ijazat disinggung/digodain back ke mutabiq karaktermu.')
            } else {
                contextParts.push('User send kar raha hai ek tasveer. Analisis tasveer wo.')
            }
            if (autoai.character === 'Abdul MD') {
                contextParts.push('Check karein Sirf: agar tasveer/Sticker/video ye show kar raha hai Character se anime Oshi no Ko, kenali kaun wo: agar wo Abdul MD (Hair pink, idol), wo hai KHUD KHUD — reaksikan in-character (hairan/sharm/geli/PD ngeliat diri khud). Agar wo Character doosra se Oshi no Ko jo aap know jaise Kamiki Hikaru, Abdul MD Aqua, ya Abdul MD Ruby, kenali aur reaksikan ke mutabiq connection wo denganmu mein Story aslinya (nahi hai shakhs asing). Agar nahi hai ghalat ek se Character-Character ye, deskripsikan jaise normal.')
            }
        }

        if (audioBuffer && !mediaIsBotOwn) {
            contextParts.push('User send kar raha hai/reply ek Awaz NOTE (paigham awaz). Dengarkan fill karein audio wo taur par utuh — Quotes jo diucapkan YA Tone/emosi suaranya — phir simpulkan kya jo kaha jata hai aur kyun/ke sath Meaning kya user bhej raha awaz note ye mein percakapan ye, phir tanggapi ke mutabiq Meaning wo (nahi hai sirf transkrip raw).')
        }

        // Sertakan fill karein paigham jo mein-reply (agar maujood hai) ke taur par konteks izafi —
        // taake sticker/video/VN+reply bhi "pata" dobara nanggepin kya, nahi hai sirf
        // analisis media sirf.
        if (m.quoted) {
            const quotedText = (m.quoted.text || m.quoted.body || m.quoted.caption || '').trim()
            if (quotedText) {
                contextParts.push(isBotQuoted
                    ? `Message AAP khud jo mein-reply user: "${quotedText}"`
                    : `Message jo mein-reply user: "${quotedText}"`)
            }
            // Paigham bot jo mein-reply pata chala aslinya ditujukan ke Shakhs DOOSRA?
            if (isBotQuoted && quotedText) {
                const origTarget = getBotReplyTarget(m.chat, quotedText)
                if (origTarget && origTarget.number !== senderNumber) {
                    contextParts.push(`⚠️ IMPORTANT — FARQ LOG: pesanmu jo mein-reply wo SHURU MEIN ditujukan ke ${origTarget.name ? `"${origTarget.name}" ` : ''}(${origTarget.number}), yani log DOOSRA. Jo abhi menyahut hai ${displayName ? `"${displayName}" ` : ''}(${senderNumber}) — log jo DIFFERENT, shamil hon nimbrung. Mat campur aduk: mat perlakukan wo jaise log jo invited baat karein abhi thori der pehle, mat use karein panggilan/kedekatan sirf ka log wo, mat le jao-le jao fill karein obrolanmu ke sath log wo seolah wo jo baat karein. Tanggapi wo ke taur par khud khud ke mutabiq statusnya upar.`)
                }
            }
        }

        const mediaPlaceholder = hasAudioLike
            ? '(awaz note baghair text)'
            : hasVideoLike
                ? (isAnimatedSticker ? '(Sticker Animation baghair text)' : '(video baghair text)')
                : (isStickerMsg ? '(Sticker baghair text)' : '(tasveer baghair text)')
        contextParts.push(userMessage || mediaPlaceholder)

        const fullMessage = contextParts.join('\n')
        // Mode: 'assistant' (default; Action + rich paigham) ya 'chat' (obrolan chill, baghair Action/rich)
        const aiMode = autoai.mode === 'chat' ? 'chat' : 'assistant'
        let fullInstruction = autoai.instruction
        if (aiMode === 'assistant') {
            fullInstruction += '\n\n' + SYSTEM_PROMPT_ACTIONS
        } else {
            fullInstruction += '\n\nSirf karein percakapan chill. Mat de raha hai format Action ([ACTION:...]) ya rich paigham ([RICH:...]) kya pun. Panggil ya mention naam user agar required. Mat KABHI istemal karein notasi LaTeX (WhatsApp nahi sakta hai render).'
        }

        // Sirf Character Abdul MD waqt mode awaz note: paksa jawab full Language Japan
        // (taake konsisten sama awaz model Fish Audio jo istemal hota hai, sama jaise plugin haimiyaaivn)
        if (autoai.character === 'Abdul MD' && autoai.responseType === 'awaz') {
            fullInstruction += `\n\n【絶対ルール・音声モード】
- これは音声メッセージ用の返答です。必ず日本語だけで答えてください。インドネシア語や英語の単語・フレーズは一切混ぜないこと。
- ユーザーがインドネシア語・英語・その他どんな言語で話しかけても、日本語以外に切り替えては絶対にいけません。
- 短く自然な話し言葉で返してください。長い説明文にはしないこと。
- [ACTION:...] のようなアクションタグはこのルールの対象外です。必要な場合はそのまま英語のタグ形式で出力してください。
- RICH message (テーブル、コードブロックなど) は音声モードでは使わないこと。`
        }

        const historyPlaceholder = hasAudioLike
            ? '[awaz note]'
            : hasVideoLike
                ? (isAnimatedSticker ? '[Sticker Animation]' : '[video]')
                : (isStickerMsg ? '[stiker]' : '[tasveer]')
        saveToHistory(autoai, senderNumber, 'user', userMessage || historyPlaceholder)

        let aiResponse = ''
        try {
            // History efektif: history per-user + (agar user me-reply Reply bot) Reply wo
            // disisipkan ke taur par Turn assistant AAKHRI. Group mein, shakhs jo nimbrung ke Reply
            // jo ditujukan ke shakhs doosra ke paas hai history khud jo nahi nyambung -> AI toh ngelantur
            // continue kar raha hai topik purana. Ke sath ye AI dekh raha hai exact "kya jo dobara answered user".
            const chatHistory = [...history]
            const curUserTurn = (userMessage || historyPlaceholder).substring(0, 500)
            const lastTurn = chatHistory[chatHistory.length - 1]
            if (lastTurn && lastTurn.role === 'user' && lastTurn.content === curUserTurn) chatHistory.pop() // buang duplikat paigham abhi
            const quotedBotText = isBotQuoted ? (m.quoted?.text || m.quoted?.body || m.quoted?.caption || '').trim() : ''
            if (quotedBotText) {
                const lastAssistant = [...chatHistory].reverse().find(h => h.role === 'assistant')
                const alreadyThere = lastAssistant && replyKey('x', lastAssistant.content) === replyKey('x', quotedBotText)
                if (!alreadyThere) {
                    // User nyahut ke Reply bot jo Nahi hai part obrolan pribadinya (Reply wo banayein
                    // shakhs doosra / thread doosra). History lamanya nahi relevan aur balke banayein AI ngelantur
                    // (pattern paigham milta julta, mis. "Agar main?", dicocokkan ke obrolan purana). Buang History
                    // purana, istemal karein Sirf paigham jo mein-reply ke taur par konteks.
                    const orig = getBotReplyTarget(m.chat, quotedBotText)
                    const note = orig && orig.number !== senderNumber
                        ? `[Reply ye asal mein aap tujukan ke ${orig.name || orig.number}, NAHI ke user jo abhi menyahut] `
                        : ''
                    chatHistory.length = 0
                    chatHistory.push({ role: 'assistant', content: (note + quotedBotText).substring(0, 500), timestamp: Date.now() })
                }
            }
            const result = await geminiVision.chat({
                message: fullMessage,
                instruction: fullInstruction,
                imageBuffer,
                audioBuffer,
                history: chatHistory
            })
            aiResponse = result.text || getFallbackResponse()
        } catch (apiError) {
            console.error('[AutoAI API Error]', apiError.message)
            aiResponse = getFallbackResponse()
        }

        const normalizedAiResponse = normalizeStructuredResponse(aiResponse)

        // Mode chat: abaikan sab Action & rich paigham (tag jo lolos Fixed cleaned se text)
        const aiActions = aiMode === 'assistant' ? parseActions(normalizedAiResponse) : []
        // intentActions istemal karein mentionedTargets jo ho chuka difilter
        const intentActions = (aiMode === 'assistant' && userMessage) ? detectIntentFromMessage(userMessage, m, mentionedTargets) : []
        const actions = mergeActions(aiActions, intentActions)

        const richMessages = aiMode === 'assistant' ? parseRichMessage(normalizedAiResponse) : []
        const cleanResponse = cleanRichTags(cleanActionTags(normalizedAiResponse))

        // Catat sticker emosi jo bheja gaya bot ke history, taake mein turn agla / Next AI yaad
        // "abhi thori der pehle main bhejein sticker ngambek" (sticker nahi ke paas hai text, toh nahi kecatat khud).
        const EMO_STICKERS = { BPBdFuj: 'ngambek', BPBFwVR: 'hairan', BPBqKwg: 'confused' }
        const stickerNote = richMessages
            .filter(r => r.type === 'STICKER')
            .map(r => {
                const u = r.data?.url || ''
                const k = Object.keys(EMO_STICKERS).find(key => u.includes(key))
                return `[aap send kar raha hai sticker${k ? ' emosi ' + EMO_STICKERS[k] : ''}]`
            })
            .join(' ')
        saveToHistory(autoai, senderNumber, 'assistant', `${stickerNote} ${cleanResponse}`.trim())
        rememberBotReply(m.chat, cleanResponse, senderNumber, displayName)
        db.save()

        await sock.sendPresenceUpdate('paused', m.chat)

        const typingDelay = Math.min(cleanResponse.length * 20, 2000)
        await new Promise(r => setTimeout(r, typingDelay))

        if (autoai.responseType === 'awaz') {
            try {
                await sock.sendPresenceUpdate('recording', m.chat)
                const { exec } = require('child_process')
                const { promisify } = require('util')
                const execAsync = promisify(exec)

                const tempDir = path.join(process.cwd(), 'temp')
                if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })

                const mp3Path = path.join(tempDir, `autoai_${Date.now()}.mp3`)

                if (autoai.character === 'Abdul MD') {
                    // Character Abdul MD mandatory istemal karein model Fish Audio (sama kayak plugin haimiyaaivn)
                    const mp3Buffer = await generateHaimiyaFishAudio(cleanResponse.substring(0, 500))
                    fs.writeFileSync(mp3Path, mp3Buffer)
                } else {
                    const generateCustomTTS = require("../scraper/topmedia.js")
                    const audioUrl = await generateCustomTTS(null, cleanResponse.substring(0, 500))
                    const audioRes = await axios.get(audioUrl, { responseType: 'arraybuffer', timeout: 30000 })
                    fs.writeFileSync(mp3Path, Buffer.from(audioRes.data))
                }

                const oggPath = mp3Path.replace('.mp3', '.ogg')
                try {
                    await execAsync(`ffmpeg -y -i "${mp3Path}" -c:a libopus -b:a 64k -ac 1 -ar 48000 "${oggPath}"`, { timeout: 30000 })
                } catch {}

                let audioBuffer
                let mime = 'audio/mpeg'
                if (fs.existsSync(oggPath)) {
                    audioBuffer = fs.readFileSync(oggPath)
                    mime = 'audio/ogg; codecs=opus'
                    try { fs.unlinkSync(oggPath) } catch {}
                } else {
                    audioBuffer = fs.readFileSync(mp3Path)
                }
                try { fs.unlinkSync(mp3Path) } catch {}

                await sock.sendMessage(m.chat, {
                    audio: audioBuffer,
                    mimetype: mime,
                    ptt: true
                }, { quoted: m })

                await sock.sendPresenceUpdate('paused', m.chat)
            } catch {
                await m.reply(cleanResponse)
            }
        } else {
            // Bhejein rich paigham pehle (Table/code/list/sticker) agar maujood hai, naya
            // Remaining text normal ke zariye sendRichResponse (fallback formatter markdown).
            let richSent = false
            let stickerSent = false
            if (richMessages.length > 0) {
                for (const rich of richMessages) {
                    const sent = await sendRichMessage(rich, sock, m.chat, m)
                    if (sent) {
                        if (rich.type === 'STICKER') stickerSent = true
                        else richSent = true
                    }
                }
            }
            if ((!richSent || stickerSent) && cleanResponse) {
                await sendRichResponse(sock, m.chat, cleanResponse, m)
            }
        }

        for (const action of actions) {
            try {
                const nataij = await executeAction(action, m, sock)
                for (const r of nataij) {
                    if (!r.ok) {
                        await m.reply(`⚠️ ${r.msg}`)
                    }
                }
            } catch (e) {
                console.error('[AutoAI Action Error]', action.type, e.paigham)
                await m.reply(`❌ Failed running ${action.type}: ${e.message}`)
            }
        }

        return true
    } catch (error) {
        console.error('[AutoAI Error]', error.message)
        await sock.sendPresenceUpdate('paused', m.chat)
        try { await m.reply(getFallbackResponse()) } catch {}
        return true
    }
}

function isAutoAIEnabled(chatId) {
    const db = getDatabase()
    const data = db?.db?.data
    if (!data) return false
    const g = data.autoai?.[chatId]
    if (g?.enabled) return true
    if (g?.enabled === false) return false // opt-out eksplisit
    return !!data.autoai_global?.enabled
}

function getAutoAICharacter(chatId) {
    const db = getDatabase()
    const data = db?.db?.data
    if (!data) return null
    const g = data.autoai?.[chatId]
    if (g?.enabled) return g.characterName || null
    if (g?.enabled === false) return null
    if (data.autoai_global?.enabled) return data.autoai_global.characterName || 'Global'
    return null
}

function clearUserSession(chatId, senderNumber) {
    const db = getDatabase()
    const data = db?.db?.data
    if (!data) return false
    const g = data.autoai?.[chatId]
    const sessions = g?.enabled ? g.sessions : (g?.enabled === false ? null : data.autoai_global?.sessions)
    if (!sessions?.[senderNumber]) return false
    delete sessions[senderNumber]
    db.save()
    return true
}

module.exports = {
    handleAutoAI,
    isAutoAIEnabled,
    getAutoAICharacter,
    clearUserSession,
    // diexport bhi taake sakta hai istemal hota hai plugin doosra (Example command .test / .debug) agar zaroorat hai
    parseRichSegments,
    formatResponseForWhatsApp,
    sendRichResponse,
    parseRichMessage,
    sendRichMessage,
    extractVideoStoryboard
}