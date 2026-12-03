// cr: Abdul MD
// Helper Feature Group: poll, giveaway, XP chat, absen, aur captcha.

import fs from 'fs'
import path from 'path'
import { saveDB, sleep } from '../core/system.js'
import { isChatBanned } from '../core/data.js'
import { memberId } from '../platform/wa.js'
import { toPN, ensureUser, persist, matchPlugin, matchSub } from '../engine/plugins.js'

export const store = () => {
    if (!global.kdb.sosial) global.kdb.sosial = {}
    return global.kdb.sosial
}
export const save = () => { try { saveDB(global.kdb) } catch {} }

// ───────── data Feature Group: Saved PER GROUP mein global.kdb.groups[jid] ─────────
//   groups[jid].poll polling Active / aakhri is Group
//   groups[jid].giveaway giveaway Active / aakhri is Group
//   groups[jid].xp { on, users } XP chat is Group
//   groups[jid].absen { [Number]: { streak, total, ... } } absen is Group
//   groups[jid].captcha { on, mode, timeout, pending } captcha is Group
// Data purana (global.kdb.sosial.poll / giveaway / xp / absen / captcha) moved automatic ke grupnya har ek.
const LEGACY_GROUP_KEYS = ['poll', 'giveaway', 'xp', 'absen', 'captcha']
const migratedDbs = new WeakSet()

function migrateLegacyGroupData() {
    const s = global.kdb.sosial
    if (!s) return false
    const groups = (global.kdb.groups ||= {})
    let changed = false
    for (const k of LEGACY_GROUP_KEYS) {
        const tbl = s[k]
        if (!tbl) continue
        for (const [jid, v] of Object.entries(tbl)) {
            if (!v) continue
            if (k === 'captcha' && jid === '__pending') {
                // antrean verifikasi captcha pehle ek list saath -> dipecah Group mein asalnya
                for (const p of Object.values(v)) {
                    if (!p?.group || !p?.key) continue
                    const c = ((groups[p.group] ||= {}).captcha ||= {})
                    ;(c.pending ||= {})[p.key] = p
                }
                continue
            }
            const g = (groups[jid] ||= {})
            if (k === 'captcha') g.captcha = { ...v, ...(g.captcha || {}) }
            else if (!(k in g)) g[k] = v
        }
        delete s[k]
        changed = true
    }
    return changed
}

const readyGroups = () => {
    const db = global.kdb
    if (db && !migratedDbs.has(db)) {
        migratedDbs.add(db)
        if (migrateLegacyGroupData()) save()
    }
}

/** Blok data ek Group (created agar abhi maujood nahi hai). */
export const groupData = (jid) => {
    readyGroups()
    const groups = (global.kdb.groups ||= {})
    return (groups[jid] ||= {})
}

/** Blok data ek Group BAGHAIR membuatnya (ke liye path pasif jo Road har Message). */
export const peekGroup = (jid) => {
    readyGroups()
    return global.kdb.groups?.[jid] || null
}

/** Tamam Group jo ke paas hai data `key`: [[jid, blokGrup], ...] (ke liye pemeriksa Time / sweeper). */
export const groupsWith = (key) => {
    readyGroups()
    return Object.entries(global.kdb.groups || {}).filter(([, g]) => g && g[key])
}

export const num = (jid) => String(jid || '').split('@')[0].split(':')[0]
export const rupiah = (n) => Number(n || 0).toLocaleString('id-ID')

// "30s" "10m" "2h" "1d" -> ms (null agar valid nahi hai)
export function parseDuration(str) {
    const m = String(str || '').trim().toLowerCase().match(/^(\d+)\s*(s|m|h|d|detik|menit|jam|hari)$/)
    if (!m) return null
    const n = Number(m[1])
    const unit = { s: 1e3, detik: 1e3, m: 6e4, menit: 6e4, h: 36e5, jam: 36e5, d: 864e5, hari: 864e5 }[m[2]]
    return n * unit
}
export function formatDuration(ms) {
    ms = Math.max(0, ms)
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60
    return [d && `${d}hr`, h && `${h}j`, mi && `${mi}m`, (!d && !h && s) && `${s}dtk`].filter(Boolean).join(' ') || '0d'
}

// Date WIB (UTC+7) ke taur par 'YYYY-MM-DD'
export const wibDate = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10)
export const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

// key user konsisten (Phone Number agar sakta)
export async function userKey(sock, m) { return toPN(sock, m.sender) }

// add karein Money RPG ke user
export async function addMoney(sock, jid, pushName, amount) {
    const pn = await toPN(sock, jid)
    const u = ensureUser({ sender: pn, pushName: pushName || num(pn) })
    u.money = (Number(u.money) || 0) + amount
    persist()
    return u.money
}

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// save karein sock aakhri taake timer / sweeper sakta send kar raha hai Message
export const rememberSock = (sock) => { if (sock) global.__sosialSock = sock }
export const getSock = () => global.__sosialSock

// ───────── Stage 2: RPG ─────────
// data game (tower, Map, saham) mein global.kdb.sosial.game
export const gameStore = () => {
    const s = store()
    if (!s.game) s.game = {}
    for (const k of ['tower', 'map', 'stock']) if (!s.game[k]) s.game[k] = {}
    return s.game
}

// user RPG (sama ke sath jo used .me / .inventory)
export async function rpgUser(sock, m) {
    const pn = await toPN(sock, m.sender)
    return { pn, user: ensureUser({ sender: pn, pushName: m.pushName || num(pn) }) }
}
export { persist }

// Power tempur se data RPG jo pehle se maujood hai (level, Sword, armor)
export function combatStats(u) {
    const lvl = Math.max(1, Number(u.level) || 1)
    const sword = Math.min(Number(u.sword) || 0, 1) * 15 + Math.min(Number(u.goldsword) || 0, 1) * 30
    const armor = Math.min(Number(u.armor) || 0, 1) * 8
    return { atk: 10 + lvl * 2 + sword, def: 2 + Math.floor(lvl / 2) + armor }
}

// simulasi duel automatic. Returning { win, hpLeft, rounds }
export function simulateFight(playerHp, p, monster) {
    let hp = playerHp, mhp = monster.hp, rounds = 0
    const hit = (atk, def) => Math.max(1, Math.round((atk - def * 0.5) * (0.8 + Math.random() * 0.4)))
    while (hp > 0 && mhp > 0 && rounds < 60) {
        rounds++
        mhp -= hit(p.atk, monster.def || 0)
        if (mhp <= 0) break
        hp -= hit(monster.atk, p.def)
    }
    return { win: mhp <= 0 && hp > 0, hpLeft: Math.max(0, hp), rounds }
}

// Week ISO ke taur par key, mis. '2026-W43' (zona WIB)
export function weekKey(t = Date.now()) {
    const d = new Date(t + 7 * 36e5)
    const dt = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
    const day = dt.getUTCDay() || 7
    dt.setUTCDate(dt.getUTCDate() + 4 - day)
    const y0 = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1))
    return `${dt.getUTCFullYear()}-W${String(Math.ceil(((dt - y0) / 864e5 + 1) / 7)).padStart(2, '0')}`
}

// ───────── JPM: broadcast Group, auto broadcast, status Group, push Contact ─────────
// Used plugins/jpm/* aur plugins/pushkontak/*. Settings delay save hota hai mein global.kdb.sosial.jpm,
// job repeating (auto JPM / auto SWGC) save hota hai mein global.__jpmJobs taake Fixed utuh waqt plugin mein-reload.
export const JPM_DEFAULTS = { delayJpm: 3000, delayJpmTag: 3000, delayAutoSwgc: 60000, delayPushKontak: 2000 }
export const JPM_MIN_INTERVAL = 5000

export const jpmCfg = () => ({ ...JPM_DEFAULTS, ...(store().jpm || {}) })
export const jpmSetCfg = (key, value) => {
    const s = store()
    if (!s.jpm) s.jpm = {}
    s.jpm[key] = value
    save()
}

export const jpmJobs = () => (global.__jpmJobs ||= { autoJpm: null, autoJpmTag: null, autoSwgc: null, pushRunning: false })

// "60000" (ms) / "30s" / "5m" / "1h" -> ms (null agar nahi interval)
export function parseInterval(raw) {
    const mt = String(raw || '').toLowerCase().match(/^(\d+(?:\.\d+)?)(ms|s|m|h)?$/)
    if (!mt) return null
    return Math.round(parseFloat(mt[1]) * { ms: 1, s: 1e3, m: 6e4, h: 36e5 }[mt[2] || 'ms'])
}

// pisahkan interval (Word pehla) se fill karein Message: "5m Salam" -> { interval: 300000, Text: 'Salam' }
export function splitInterval(text, fallbackMs = 60000) {
    const t = String(text || '').trim()
    const first = t.split(/\s+/)[0] || ''
    const ms = parseInterval(first)
    return ms === null ? { interval: fallbackMs, teks: t } : { interval: ms, teks: t.slice(first.length).trim() }
}

// tamam Group jagah bot maujood hai, siwaye Group jo mein-banchat
// blacklist JPM (blacklistjpm) aur blacklist sirf auto JPM (blautojpm) save hota hai mein global.kdb.sosial.jpm
export const jpmBlacklist = (auto = false) => [...(store().jpm?.[auto ? 'blAuto' : 'blacklist'] || [])]
export const jpmSetBlacklist = (auto, list) => jpmSetCfg(auto ? 'blAuto' : 'blacklist', [...new Set(list)])

// Option { auto: true } -> Group mein blacklist auto JPM bhi dilewati
export async function jpmGroups(sock, { auto = false } = {}) {
    const all = await sock.groupFetchAllParticipating()
    const skip = new Set([...jpmBlacklist(false), ...(auto ? jpmBlacklist(true) : [])])
    return Object.values(all).filter(g => !isChatBanned(g.id) && !skip.has(g.id))
}

// list mention + Text @Number ke liye tamam Group Member
export function tagList(meta) {
    const mentions = (meta.participants || []).map(p => p.id)
    return { mentions, text: mentions.map(id => `@${memberId(id)}`).join(' ') }
}

// media se Message jo mein-reply (ya se Message Command khud). kinds: Type jo received.
const MEDIA_KIND = { imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio', documentMessage: 'document', documentWithCaptionMessage: 'document' }
export async function getMedia(m, kinds = ['image', 'video']) {
    const node = m.quoted?.isMedia ? m.quoted : (m.isMedia ? m : null)
    if (!node || typeof node.download !== 'function') return null
    const kind = MEDIA_KIND[node.mtype]
    if (!kind || !kinds.includes(kind)) return null
    const info = node === m ? (m.msg || {}) : node
    const buffer = await node.download()
    if (!buffer) return null
    return { kind, buffer, mime: info.mimetype || '', fileName: info.fileName || 'file', ptt: !!info.ptt, caption: info.caption || '' }
}

// fill karein sendMessage se media + caption (+ mentions)
export function mediaContent(media, caption = '', mentions) {
    const c = { [media.kind]: media.buffer }
    if (caption && media.kind !== 'audio') c.caption = caption
    if (media.kind !== 'image') c.mimetype = media.mime
    if (media.kind === 'audio') c.ptt = media.ptt
    if (media.kind === 'document') c.fileName = media.fileName
    if (mentions) c.mentions = mentions
    return c
}

// send karein ke har target berurutan ke sath pause. send(target) zaroori melempar error agar Failed.
// flag global.__jpmRunning / __jpmStop used plugin stopjpm ke liye stop kar raha hai JPM jo ho raha Road
export async function jpmLoop(targets, delay, send, isStopped = () => false) {
    let ok = 0
    let fail = 0
    global.__jpmRunning = true
    try {
        for (const t of targets) {
            if (isStopped() || global.__jpmStop) break
            try { await send(t); ok++ } catch (e) { fail++; console.error('[JPM]', e?.message || e) }
            await sleep(delay)
        }
    } finally {
        global.__jpmRunning = false
        global.__jpmStop = false
    }
    return { ok, fail }
}

// job repeating named `name`. tick(isStopped) nahi hoga menumpuk agar putaran pehle wala abhi complete nahi hua.
export function jpmStartJob(name, ms, tick) {
    const jobs = jpmJobs()
    jpmStopJob(name)
    let busy = false
    const job = { ms, startedAt: Date.now(), timer: null }
    job.timer = setInterval(async () => {
        if (busy) return
        busy = true
        try { await tick(() => jobs[name] !== job) } catch (e) { console.error(`[JPM:${name}]`, e?.message || e) } finally { busy = false }
    }, ms)
    jobs[name] = job
    return job
}
export function jpmStopJob(name) {
    const jobs = jpmJobs()
    const job = jobs[name]
    if (!job) return false
    clearInterval(job.timer)
    jobs[name] = null
    return true
}

// status Group WhatsApp (sama jaise plugins/group/swgc.js): Text colored, Image, video, ya voice note
const STATUS_COLORS = [0x1E88E5, 0x25D366, 0xFFD600, 0xFF9800, 0xE53935, 0x8E24AA, 0x9E9E9E, 0x000000, 0x00BCD4]
export async function sendGroupStatus(sock, jid, { text = '', media = null, name, emoji = '✨' } = {}) {
    const { randomBytes } = await import('crypto')
    const contextInfo = {
        expiration: 86400,
        disappearingMode: { initiator: 0 },
        featureEligibilities: { cannotBeRanked: false, canBeReshared: true, canReceiveMultiReact: true },
        statusSourceType: 4,
        statusAttributions: [{ type: 10 }],
        isGroupStatus: true,
        statusAudienceMetadata: { audienceType: 2, listName: name || global.namebot || 'Bot', listEmoji: emoji }
    }
    const opts = { messageId: randomBytes(16).toString('hex').toUpperCase(), additionalNodes: [{ tag: 'meta', attrs: { is_group_status: 'true' } }] }
    const messageContextInfo = { messageSecret: randomBytes(32) }

    if (media) {
        const { generateWAMessageContent } = await import('@whiskeysockets/baileys')
        let payload, key
        if (media.kind === 'image') { payload = { image: media.buffer, caption: text }; key = 'imageMessage' }
        else if (media.kind === 'video') { payload = { video: media.buffer, caption: text }; key = 'videoMessage' }
        else if (media.kind === 'audio') { payload = { audio: await toVoiceNote(media.buffer), ptt: true, mimetype: 'audio/ogg; codecs=opus' }; key = 'audioMessage' }
        else throw new Error('Type media nahi supported ke liye status Group')
        const content = await generateWAMessageContent(payload, { upload: sock.waUploadToServer })
        const node = content[key]
        node.contextInfo = { ...(node.contextInfo || {}), ...contextInfo }
        return sock.relayMessage(jid, { [key]: node, messageContextInfo }, opts)
    }

    const color = STATUS_COLORS[Math.floor(Math.random() * STATUS_COLORS.length)]
    return sock.relayMessage(jid, {
        extendedTextMessage: {
            text,
            textArgb: 0xFFFFFFFF,
            backgroundArgb: (0xFF000000 | color) >>> 0,
            font: 7,
            contextInfo
        },
        messageContextInfo
    }, opts)
}

async function toVoiceNote(buffer) {
    const { PassThrough } = await import('stream')
    const ffmpeg = (mod => mod.default ?? mod)(await import('fluent-ffmpeg'))
    return new Promise((resolve, reject) => {
        const input = new PassThrough()
        const output = new PassThrough()
        const chunks = []
        input.end(buffer)
        ffmpeg(input).noVideo().audioCodec('libopus').format('ogg')
            .outputOptions(['-hide_banner', '-loglevel error'])
            .on('error', reject)
            .on('end', () => resolve(Buffer.concat(chunks)))
            .pipe(output)
        output.on('data', c => chunks.push(c))
    })
}

// Number PN (@s.whatsapp.net) tamam Group Member, baghair Account bot khud
export async function memberJids(sock, meta) {
    const me = memberId(sock.user?.id)
    const out = []
    for (const p of meta.participants || []) {
        const jid = await toPN(sock, p.phoneNumber || p.id)
        if (jid && jid.endsWith('@s.whatsapp.net') && memberId(jid) !== me && !out.includes(jid)) out.push(jid)
    }
    return out
}

// ───────── Push Contact: code unique & file VCF (used plugins/pushkontak/*) ─────────
// code Random (A-Z, 0-9) ke liye ditempel mein end Message push taake har Message different
export const pushKode = (n = 6) => Array.from({ length: n }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 36)]).join('')

// list JID -> fill karein file .vcf. nameOf(jid, index) opsional; default Name "WA[XX] Number"
export function buildVcf(jids, nameOf) {
    return jids.map((jid, i) => {
        const nomor = String(jid).split('@')[0].split(':')[0]
        const nama = nameOf ? nameOf(jid, i) : `WA[${pushKode(2)}] ${nomor}`
        return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${nama}`, `TEL;type=CELL;type=VOICE;waid=${nomor}:+${nomor}`, 'END:VCARD', ''].join('\n')
    }).join('')
}

// send karein file .vcf (Document) ke `to`. Returning true agar Sent.
export async function sendVcf(sock, to, jids, { fileName, caption = '', nameOf, quoted } = {}) {
    if (!jids.length) return false
    const safe = String(fileName || `kontak_${jids.length}`).replace(/[\\/:*?"<>|]+/g, '_')
    await sock.sendMessage(to, {
        document: Buffer.from(buildVcf(jids, nameOf), 'utf8'),
        fileName: safe.endsWith('.vcf') ? safe : `${safe}.vcf`,
        mimetype: 'text/vcard',
        caption
    }, quoted ? { quoted } : undefined)
    return true
}

// ═══════════════════════ GAME CARD: BLACKJACK & POKER ═══════════════════════

// ───────── BLACKJACK (Engine game) ─────────
// Used ki taraf se plugins/blackjack/*.js. Ek Table per Group, save hota hai mein Memory.
// Money RPG naya moved waqt Round complete (bot restart beech mein Round = maujood nahi hai Money missing).
// Rules: dealer lein Card pahunch gaya 17 (stop mein 17 naram), blackjack Pay karein 1,5x, dealer check karein blackjack zyada pehle.
// (digabung file mein ye; tamam Name neeche bersifat local, sirf `blackjackRun` jo diekspor)
const { blackjackRun } = (() => {

  const MIN_BET = 100
  const MAX_BET = 500_000
  const MAX_PLAYERS = 6
  const TURN_MS = 60_000
  const LOBBY_MS = 5 * 60_000
  const SUBS = ['join', 'start', 'hit', 'stand', 'double', 'hand', 'info', 'stop', 'top', 'help']

  const games = new Map() // jid Group -> Table

  // ───────── Card ─────────
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
  const SUITS = ['♠', '♥', '♦', '♣']
  const newShoe = () => shuffle(Array.from({ length: 4 }, () => RANKS.flatMap(r => SUITS.map(s => ({ r, s })))).flat())
  const label = (c) => `${c.r}${c.s}`

  function handValue(cards) {
      let total = 0, aces = 0
      for (const c of cards) {
          if (c.r === 'A') { aces++; total += 11 }
          else if (['J', 'Q', 'K'].includes(c.r)) total += 10
          else total += Number(c.r)
      }
      while (total > 21 && aces) { total -= 10; aces-- }
      return total
  }
  const isNatural = (cards) => cards.length === 2 && handValue(cards) === 21

  // ───────── Display ─────────
  const say = (game, text, mentions = []) =>
      game.sock.sendMessage(game.jid, { text, mentions }).catch(() => null)

  function playerRow(p, now) {
      const v = handValue(p.cards)
      const tag = p.state === 'bust' ? ' 💥 BUST' : p.state === 'bj' ? ' 🌟 BLACKJACK' : p.state === 'stand' ? ' ✋' : ''
      return `${now ? '▸' : '•'} @${num(p.jid)} : ${p.cards.map(label).join(' ')} = ${v}${tag}${p.doubled ? ' (x2)' : ''}`
  }

  function tableText(game, revealDealer = false) {
      const d = game.dealer
      const dealerLine = revealDealer
          ? `${d.map(label).join(' ')} = ${handValue(d)}`
          : `${label(d[0])} 🂠`
      const cur = game.players[game.turn]
      return [
          `╭─「 ♠ *BLACKJACK* ♥ 」`,
          `│ Bet : Rp ${rupiah(game.bet)} / orang`,
          `│ Dealer  : ${dealerLine}`,
          `│`,
          ...game.players.map(p => `│ ${playerRow(p, !revealDealer && p === cur && p.state === 'play')}`),
          `╰──────────────`
      ].join('\n')
  }

  const mentionsOf = (game) => game.players.map(p => p.jid)

  const HELP = [
      '♠ *BLACKJACK* ♥',
      '',
      'Kalahkan dealer (bot): total kartumu mendekati 21 baghair ke zariye.',
      'A = 1 ya 11, J/Q/K = 10.',
      '',
      '*Perintah*',
      '.bj <taruhan> ke liye Table (Max 6 Player)',
      '.bj-join shamil hon Table',
      '.bj-start start karein Round',
      '.bj-hit lein Card',
      '.bj-stand stop',
      '.bj-double Bet x2 + 1 Card aakhri',
      '.bj-hand dekhein Table',
      '.bj-stop cancel karein Table',
      '.bj-top Rank Profit',
      '',
      `Bet ${rupiah(MIN_BET)} - ${rupiah(MAX_BET)}. Blackjack Pay karein 1,5x. Dealer stop mein 17.`,
      `Har Turn ${TURN_MS / 1000} second, ke zariye wo automatic stand.`
  ].join('\n')

  // ───────── alur Game ─────────
  const drop = (game) => {
      clearTimeout(game.timer)
      clearTimeout(game.lobbyTimer)
      if (games.get(game.jid) === game) games.delete(game.jid)
  }

  const canDouble = (game, p) => p.cards.length === 2 && !p.doubled && p.state === 'play'

  async function next(game) {
      clearTimeout(game.timer)
      const idx = game.players.findIndex(p => p.state === 'play')
      if (idx === -1) return finish(game)

      game.turn = idx
      const p = game.players[idx]
      const opts = canDouble(game, p) ? '*.bj-hit*, *.bj-stand*, *.bj-double*' : '*.bj-hit*, *.bj-stand*'
      await say(game, `${tableText(game)}\n\n👉 Turn @${num(p.jid)} — ${opts} (${TURN_MS / 1000} dtk)`, mentionsOf(game))

      game.timer = setTimeout(async () => {
          if (games.get(game.jid) !== game || game.turn !== idx || p.state !== 'play') return
          p.state = 'stand'
          await say(game, `⏰ @${num(p.jid)} kehabisan Time, automatic *stand*.`, [p.jid])
          next(game).catch(() => null)
      }, TURN_MS)
      game.timer.unref?.()
  }

  async function finish(game) {
      clearTimeout(game.timer)
      // dealer lein Card pahunch gaya 17
      if (game.players.some(p => p.state !== 'bust') && !isNatural(game.dealer)) {
          while (handValue(game.dealer) < 17) game.dealer.push(game.shoe.pop())
      }
      const dv = handValue(game.dealer)
      const dNat = isNatural(game.dealer)
      const dBust = dv > 21

      const stats = (groupData(game.jid).blackjack ||= { users: {} })
      const lines = []

      for (const p of game.players) {
          const pv = handValue(p.cards)
          let result // 'bj' | 'win' | 'push' | 'lose'
          if (p.state === 'bust') result = 'lose'
          else if (p.state === 'bj') result = dNat ? 'push' : 'bj'
          else if (dNat) result = 'lose'
          else if (dBust || pv > dv) result = 'win'
          else if (pv === dv) result = 'push'
          else result = 'lose'

          const { user } = await rpgUser(game.sock, { sender: p.jid, pushName: p.name })
          let delta = 0
          if (result === 'bj') delta = Math.floor(p.bet * 1.5)
          else if (result === 'win') delta = p.bet
          else if (result === 'lose') delta = -Math.min(p.bet, Number(user.money) || 0) // ijazat nahi hai minus
          user.money = (Number(user.money) || 0) + delta

          const s = (stats.users[p.pn] ||= { name: p.name, win: 0, lose: 0, push: 0, net: 0 })
          s.name = p.name
          s.net += delta
          if (result === 'lose') s.lose++
          else if (result === 'push') s.push++
          else s.win++

          const txt = { bj: '🌟 Blackjack!', win: '✅ Win', push: '🤝 Seri', lose: p.state === 'bust' ? '💥 Bust' : '❌ Lose' }[result]
          lines.push(`${txt} @${num(p.jid)} : ${delta > 0 ? '+' : ''}${rupiah(delta)}`)
      }

      persist()
      save()
      const text = [
          tableText(game, true),
          '',
          dNat ? '🃏 Dealer blackjack!' : dBust ? '🃏 Dealer bust!' : `🃏 Dealer stop mein ${dv}`,
          ...lines,
          '',
          '_Main lagi: .bj <taruhan>_'
      ].join('\n')
      drop(game)
      return say(game, text, game.players.map(p => p.jid))
  }

  async function startRound(game) {
      // make sure karein tamam Player abhi bhi mampu paying Bet
      const keep = []
      for (const p of game.players) {
          const { user } = await rpgUser(game.sock, { sender: p.jid, pushName: p.name })
          if ((Number(user.money) || 0) >= game.bet) keep.push(p)
          else await say(game, `@${num(p.jid)} uangnya kam, removed se Table.`, [p.jid])
      }
      if (!keep.length) {
          drop(game)
          return say(game, 'Tamam Player kehabisan Money, Table cancelled.')
      }
      game.players = keep
      clearTimeout(game.lobbyTimer)
      game.status = 'play'
      game.shoe = newShoe()
      game.dealer = [game.shoe.pop(), game.shoe.pop()]
      for (const p of game.players) {
          p.cards = [game.shoe.pop(), game.shoe.pop()]
          p.state = isNatural(p.cards) ? 'bj' : 'play'
      }

      // dealer check karein blackjack zyada pehle
      if (isNatural(game.dealer)) {
          for (const p of game.players) if (p.state === 'play') p.state = 'stand'
          return finish(game)
      }
      return next(game)
  }

  // ───────── Command ─────────
  /**
 * Run karein ek Action blackjack.
 * @param cmd create | join | start | hit | stand | double | hand | info | stop | top | help
 */
  async function blackjackRun(m, { sock, text, jid, reply, isAdmin, isOwner }, cmd = 'create') {
      rememberSock(sock)
      let arg = String(text || '').trim()
      if (cmd === 'create') {
          const first = arg.split(/\s+/)[0]?.toLowerCase()
          if (SUBS.includes(first)) { cmd = first; arg = arg.slice(first.length).trim() }
      }

      const game = games.get(jid)
      const canManage = (g) => isAdmin || isOwner || g.host === m.sender

      if (cmd === 'help') return reply(HELP)

      if (cmd === 'top') {
          const users = Object.values(groupData(jid).blackjack?.users || {})
              .sort((a, b) => b.net - a.net).slice(0, 10)
          if (!users.length) return reply('Abhi maujood nahi hai jo main blackjack is Group mein. Start karein ke sath .bj <taruhan>')
          return reply(`♠ *TOP BLACKJACK*\n\n${users.map((u, i) =>
              `${i + 1}. ${u.name} — ${u.net >= 0 ? '+' : ''}${rupiah(u.net)} (${u.win}M ${u.lose}K ${u.push}S)`).join('\n')}`)
      }

      // ── ke liye Table ──
      if (cmd === 'create') {
          if (game) return reply(`Pehle se maujood hai Table is Group mein (${game.status === 'lobby' ? 'Players ka intezar ho raha hai, type karein .bj-join' : 'ho raha main'}).`)
          const bet = parseInt(arg.replace(/[^\d]/g, ''), 10)
          if (!bet || bet < MIN_BET || bet > MAX_BET) {
              return reply(`Format: .bj <taruhan>\nExample: .bj 5000\nBet ${rupiah(MIN_BET)} - ${rupiah(MAX_BET)}. Rules: .bj-help`)
          }
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < bet) return reply(`Money aap kam. Balance: Rp ${rupiah(user.money)}`)
          if (games.has(jid)) return reply('Pehle se maujood hai Table is Group mein.')

          const g = {
              jid, sock, bet, host: m.sender, status: 'lobby', turn: 0, dealer: [], shoe: [],
              players: [{ pn, jid: m.sender, name: m.pushName || num(m.sender), cards: [], bet, state: 'play', doubled: false }]
          }
          g.lobbyTimer = setTimeout(() => {
              if (games.get(jid) !== g || g.status !== 'lobby') return
              drop(g)
              say(g, 'Table blackjack closed kyunki nahi started mein 5 minute.')
          }, LOBBY_MS)
          g.lobbyTimer.unref?.()
          games.set(jid, g)
          return sock.sendMessage(jid, {
              text: `♠ *TABLE BLACKJACK OPENED* ♥\n\n👤 @${num(m.sender)} (host)\n💰 Bet: Rp ${rupiah(bet)} / orang\n\nIkut: *.bj-join*  (maks ${MAX_PLAYERS} Player)\nStart karein: *.bj-start*`,
              mentions: [m.sender]
          }, { quoted: m })
      }

      if (!game) return reply('Abhi maujood nahi hai Table blackjack is Group mein. Ke liye ke sath .bj <taruhan>')

      if (cmd === 'info' || cmd === 'hand') {
          if (game.status === 'lobby') {
              return sock.sendMessage(jid, {
                  text: `♠ *TABLE BLACKJACK* (waiting)\n💰 Bet: Rp ${rupiah(game.bet)}\n\n${game.players.map((p, i) => `${i + 1}. @${num(p.jid)}`).join('\n')}\n\nShamil hon: .bj-join | Start karein: .bj-start`,
                  mentions: mentionsOf(game)
              }, { quoted: m })
          }
          return sock.sendMessage(jid, { text: tableText(game), mentions: mentionsOf(game) }, { quoted: m })
      }

      if (cmd === 'stop') {
          if (!canManage(game)) return reply('Sirf Creator Table ya admin jo sakta cancel kar raha hai.')
          drop(game)
          return reply('Table blackjack cancelled. Maujood nahi hai Money jo moved.')
      }

      if (cmd === 'join') {
          if (game.status !== 'lobby') return reply('Round ho chuka walking, wait karein Round agla / Next.')
          if (game.players.some(p => p.jid === m.sender)) return reply('Aap pehle hi shamil hon Table ye.')
          if (game.players.length >= MAX_PLAYERS) return reply(`Table full (Max ${MAX_PLAYERS} pemain).`)
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < game.bet) return reply(`Money aap kam ke liye Bet Rp ${rupiah(game.bet)}. Balance: Rp ${rupiah(user.money)}`)
          if (game.status !== 'lobby' || game.players.some(p => p.pn === pn)) return
          game.players.push({ pn, jid: m.sender, name: m.pushName || num(m.sender), cards: [], bet: game.bet, state: 'play', doubled: false })
          return sock.sendMessage(jid, {
              text: `✅ @${num(m.sender)} shamil hon Table. Player: ${game.players.length}/${MAX_PLAYERS}`,
              mentions: [m.sender]
          }, { quoted: m })
      }

      if (cmd === 'start') {
          if (game.status !== 'lobby') return reply('Round ho chuka walking.')
          if (!canManage(game)) return reply('Sirf Creator Table ya admin jo sakta start kar raha hai.')
          game.status = 'starting' // cegah start ganda waqt waiting pengecekan Balance
          try { return await startRound(game) } catch (e) { drop(game); return reply(`[ ! ] ${e.message}`) }
      }

      // ── Action Player ──
      if (['hit', 'stand', 'double'].includes(cmd)) {
          if (game.status !== 'play') return reply('Round abhi start nahi hua.')
          const p = game.players[game.turn]
          if (!p || p.jid !== m.sender) {
              const mine = game.players.find(x => x.jid === m.sender)
              return reply(mine ? 'Abhi nahi giliranmu.' : 'Aap nahi shamil hon Table ye.')
          }
          if (p.state !== 'play') return reply('Aap pehle hi complete mein Round ye.')

          if (cmd === 'double') {
              if (!canDouble(game, p)) return reply('Double sirf sakta mein 2 Card pehla.')
              const { user } = await rpgUser(sock, m)
              if ((Number(user.money) || 0) < p.bet * 2) return reply('Uangmu kam ke liye double.')
              if (p.state !== 'play' || game.players[game.turn] !== p) return
              p.bet *= 2
              p.doubled = true
          }

          if (cmd === 'hit' || cmd === 'double') {
              p.cards.push(game.shoe.pop())
              const v = handValue(p.cards)
              if (v > 21) p.state = 'bust'
              else if (v === 21 || cmd === 'double') p.state = 'stand'
          } else {
              p.state = 'stand'
          }

          if (p.state === 'play') {
              clearTimeout(game.timer)
              return next(game)
          }
          return next(game)
      }
  }

  return { blackjackRun }
})()
export { blackjackRun }

// ───────── POKER Texas Hold'em (Engine game) ─────────
// Used ki taraf se plugins/poker/*.js. Ek Table per Group, save hota hai mein Memory.
// Har Player "Buy karein" chip sebesar buy-in; Money RPG naya moved waqt Player cash out
// (exit / tersingkir / Game Finished), toh restart bot nahi menghilangkan Money.
// Card Private sent ke zariye chat Private ke bot. Blind up 2x har 6 hand taake Game Finished.
// (digabung file mein ye; tamam Name neeche bersifat local, sirf `pokerRun` jo diekspor)
const { pokerRun } = (() => {

  const MIN_BUYIN = 1_000
  const MAX_BUYIN = 1_000_000
  const MAX_PLAYERS = 8
  const TURN_MS = 60_000
  const NEXT_MS = 7_000
  const LOBBY_MS = 10 * 60_000
  const BLIND_UP_EVERY = 6
  const SUBS = ['join', 'start', 'check', 'call', 'raise', 'fold', 'allin', 'hand', 'table', 'info', 'leave', 'stop', 'top', 'help']

  const games = new Map() // jid Group -> Table

  // ───────── Card & evaluation Hand ─────────
  const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
  const SUITS = ['♠', '♥', '♦', '♣']
  const newDeck = () => shuffle(SUITS.flatMap(s => RANKS.map((r, i) => ({ r, s, v: i + 2 }))))
  const label = (c) => `${c.r}${c.s}`
  const HAND_NAMES = ['High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush']

  function eval5(cs) {
      const v = cs.map(c => c.v).sort((a, b) => b - a)
      const flush = cs.every(c => c.s === cs[0].s)
      let straight = 0
      if (new Set(v).size === 5) {
          if (v[0] - v[4] === 4) straight = v[0]
          else if (v[0] === 14 && v[1] === 5 && v[2] === 4 && v[3] === 3 && v[4] === 2) straight = 5 // A-2-3-4-5
      }
      const cnt = {}
      for (const x of v) cnt[x] = (cnt[x] || 0) + 1
      const g = Object.entries(cnt).map(([k, c]) => [c, Number(k)]).sort((a, b) => b[0] - a[0] || b[1] - a[1])
      if (straight && flush) return [8, straight]
      if (g[0][0] === 4) return [7, g[0][1], g[1][1]]
      if (g[0][0] === 3 && g[1][0] === 2) return [6, g[0][1], g[1][1]]
      if (flush) return [5, ...v]
      if (straight) return [4, straight]
      if (g[0][0] === 3) return [3, g[0][1], g[1][1], g[2][1]]
      if (g[0][0] === 2 && g[1][0] === 2) return [2, g[0][1], g[1][1], g[2][1]]
      if (g[0][0] === 2) return [1, g[0][1], g[1][1], g[2][1], g[3][1]]
      return [0, ...v]
  }

  const cmpScore = (a, b) => {
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
          const d = (a[i] || 0) - (b[i] || 0)
          if (d) return d
      }
      return 0
  }

  function combos(arr, k, start = 0, cur = [], out = []) {
      if (cur.length === k) { out.push([...cur]); return out }
      for (let i = start; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop() }
      return out
  }

  function bestHand(cards) {
      let best = null
      for (const c of combos(cards, 5)) {
          const s = eval5(c)
          if (!best || cmpScore(s, best) > 0) best = s
      }
      return best
  }

  const handName = (s) => (s[0] === 8 && s[1] === 14 ? 'Royal Flush' : HAND_NAMES[s[0]])

  // pot main + side pot se total kontribusi har Player mein hand ye
  function buildPots(players) {
      const levels = [...new Set(players.map(p => p.total).filter(t => t > 0))].sort((a, b) => a - b)
      const pots = []
      let prev = 0
      for (const lv of levels) {
          const amount = players.reduce((n, p) => n + Math.max(0, Math.min(p.total, lv) - prev), 0)
          const eligible = players.filter(p => !p.folded && p.total >= lv)
          prev = lv
          if (amount <= 0) continue
          if (eligible.length) pots.push({ amount, eligible })
          else if (pots.length) pots[pots.length - 1].amount += amount
          else pots.push({ amount, eligible: players.filter(p => !p.folded) })
      }
      return pots
  }

  // ───────── Display ─────────
  const say = (game, text, mentions = []) => game.sock.sendMessage(game.jid, { text, mentions }).catch(() => null)
  const mentionsOf = (game) => game.players.map(p => p.jid)
  const STREET = { preflop: 'Pre-flop', flop: 'Flop', turn: 'Turn', river: 'River' }

  const potOf = (game) => game.players.reduce((n, p) => n + p.total, 0)

  function tableText(game, cur) {
      const n = game.players.length
      const sbI = n === 2 ? game.btn : (game.btn + 1) % n
      const bbI = n === 2 ? (game.btn + 1) % n : (game.btn + 2) % n
      const rows = game.players.map((p, i) => {
          const pos = [i === game.btn && 'D', i === sbI && 'SB', i === bbI && 'BB'].filter(Boolean).join('/')
          const state = p.folded ? ' ❌ fold' : p.allin ? ' 🔥 ALL-IN' : ''
          const bet = p.bet && !p.folded ? ` | bet ${rupiah(p.bet)}` : ''
          return `│ ${cur === p ? '▸' : '•'} @${num(p.jid)}${pos ? ` (${pos})` : ''} — ${rupiah(p.chips)}${bet}${state}`
      })
      return [
          `╭─「 ♣ *POKER* · Hand #${game.handNo} 」`,
          `│ Blind  : ${rupiah(game.sb)} / ${rupiah(game.bb)}`,
          `│ Board  : ${game.board.length ? game.board.map(label).join(' ') : '—'}  (${STREET[game.street] || ''})`,
          `│ Pot    : ${rupiah(potOf(game))}${game.currentBet ? ` | Bet abhi ${rupiah(game.currentBet)}` : ''}`,
          '│',
          ...rows,
          '╰──────────────'
      ].join('\n')
  }

  const HELP = [
      '♣ *POKER (Texas Hold\'em)* ♠',
      '',
      'Har Player sakta 2 Card Private (sent ke zariye chat Private bot), maujood hai 5 Card saath mein Table.',
      'Shape Hand Best se 7 Card Win. Main pahunch gaya rehta hai ek Player.',
      '',
      '*Perintah*',
      '.poker <buy-in> ke liye Table (example: .poker 10000)',
      '.poker-join shamil hon Table',
      '.poker-start start karein (Creator Table / admin, min 2 Player)',
      '.poker-check ke zariye baghair Bet',
      '.poker-call samakan Bet',
      '.poker-raise <x> raise karein Bet BAN GAYA x (example: .poker-raise 400)',
      '.poker-allin tamam chip',
      '.poker-fold Surrender mein hand ye',
      '.poker-hand send karein repeat kartumu (ijazat used chat mein Private bot)',
      '.poker-table dekhein Table',
      '.poker-leave exit & cash out',
      '.poker-stop bubarkan Table (Creator / admin)',
      '.poker-top Rank Profit is Group mein',
      '',
      `Buy-in ${rupiah(MIN_BUYIN)} - ${rupiah(MAX_BUYIN)}, Max ${MAX_PLAYERS} pemain.`,
      'Blind start = 1% / 2% se buy-in, up 2x har 6 hand.',
      `Har Turn ${TURN_MS / 1000} second: ke zariye wo automatic check (ya fold agar zaroori Pay karein).`,
      'Uang RPG baru berpindah saat cash out: untung/rugi = chip akhir - buy-in.'
  ].join('\n')

  // ───────── Money & Stats ─────────
  async function cashout(game, p) {
      const { user } = await rpgUser(game.sock, { sender: p.jid, pushName: p.name })
      let delta = p.chips - game.buyin
      if (delta < 0) delta = -Math.min(-delta, Number(user.money) || 0) // Balance ijazat nahi hai minus
      user.money = (Number(user.money) || 0) + delta
      const s = ((groupData(game.jid).poker ||= { users: {} }).users[p.pn] ||= { name: p.name, net: 0, games: 0, hands: 0 })
      s.name = p.name
      s.net += delta
      s.games++
      persist()
      save()
      return delta
  }

  const fmtDelta = (d) => `${d > 0 ? '+' : ''}${rupiah(d)}`

  const drop = (game) => {
      clearTimeout(game.timer)
      clearTimeout(game.lobbyTimer)
      clearTimeout(game.nextTimer)
      if (games.get(game.jid) === game) games.delete(game.jid)
  }

  async function sendHole(game, p) {
      const text = `♠ *POKER* — kartumu: *${p.cards.map(label).join('  ')}*\nMeja: ${game.board.length ? game.board.map(label).join(' ') : 'abhi maujood nahi hai Card saath'}`
      try {
          await game.sock.sendMessage(p.jid, { text })
          return true
      } catch { return false }
  }

  // ───────── alur hand ─────────
  async function endGame(game, title) {
      const lines = []
      for (const p of game.players) lines.push(`@${num(p.jid)} : ${rupiah(p.chips)} chip → ${fmtDelta(await cashout(game, p))}`)
      const mentions = mentionsOf(game)
      drop(game)
      return say(game, `🏁 *${title}*\n\n${lines.join('\n')}\n\n_Main dobara: .poker <buy-in>_`, mentions)
  }

  async function startHand(game) {
      if (games.get(game.jid) !== game) return
      // cash out Player jo exit / kehabisan chip
      const out = game.players.filter(p => p.leaving || p.chips <= 0)
      if (out.length) {
          const lines = []
          for (const p of out) lines.push(`${p.chips <= 0 ? '💀' : '👋'} @${num(p.jid)} ${p.chips <= 0 ? 'tersingkir' : 'exit'}: ${fmtDelta(await cashout(game, p))}`)
          game.players = game.players.filter(p => !out.includes(p))
          await say(game, lines.join('\n'), out.map(p => p.jid))
          if (games.get(game.jid) !== game) return
      }
      if (game.players.length < 2) return endGame(game, game.players.length ? `WINNER: @${num(game.players[0].jid)}` : 'Table closed')

      game.handNo++
      if (game.handNo > 1 && (game.handNo - 1) % BLIND_UP_EVERY === 0) {
          game.sb *= 2; game.bb *= 2
          await say(game, `📈 Blind up: ${rupiah(game.sb)} / ${rupiah(game.bb)}`)
      }
      game.status = 'hand'
      game.street = 'preflop'
      game.board = []
      game.deck = newDeck()
      game.btn = game.btn == null ? 0 : (game.btn + 1) % game.players.length
      const n = game.players.length
      for (const p of game.players) Object.assign(p, { cards: [], bet: 0, total: 0, folded: false, allin: false, acted: false })

      const sbI = n === 2 ? game.btn : (game.btn + 1) % n
      const bbI = n === 2 ? (game.btn + 1) % n : (game.btn + 2) % n
      const post = (p, amt) => {
          const pay = Math.min(amt, p.chips)
          p.chips -= pay; p.bet += pay; p.total += pay
          if (p.chips === 0) p.allin = true
      }
      post(game.players[sbI], game.sb)
      post(game.players[bbI], game.bb)
      game.currentBet = Math.max(...game.players.map(p => p.bet))
      game.minRaise = game.bb

      for (const p of game.players) p.cards = [game.deck.pop(), game.deck.pop()]
      const failed = []
      for (const p of game.players) if (!(await sendHole(game, p))) failed.push(p)

      await say(game, `🃏 *Hand #${game.handNo}* started! Card Private sent ke zariye chat Private bot.` +
          (failed.length ? `\n⚠️ ${failed.map(p => '@' + num(p.jid)).join(', ')} abhi nahi sakta dikirimi — chat bot taur par Private phir type karein *.poker-hand*.` : ''),
          failed.map(p => p.jid))
      game.cur = bbI
      return advance(game)
  }

  const findNext = (game, from) => {
      const n = game.players.length
      for (let i = 1; i <= n; i++) {
          const idx = (from + i) % n
          const p = game.players[idx]
          if (!p.folded && !p.allin && (!p.acted || p.bet < game.currentBet)) return idx
      }
      return -1
  }

  async function advance(game) {
      game.waiting = false
      clearTimeout(game.timer)
      if (games.get(game.jid) !== game) return
      const live = game.players.filter(p => !p.folded)
      if (live.length <= 1) return endHand(game)
      const canAct = live.filter(p => !p.allin)
      const done = canAct.length === 0
          || (canAct.length === 1 && canAct[0].bet >= game.currentBet)
          || canAct.every(p => p.acted && p.bet === game.currentBet)
      if (done) return nextStreet(game)
      const idx = findNext(game, game.cur)
      if (idx === -1) return nextStreet(game)
      game.cur = idx
      return prompt(game)
  }

  async function prompt(game) {
      const p = game.players[game.cur]
      const toCall = game.currentBet - p.bet
      const minTo = game.currentBet + game.minRaise
      const opts = []
      opts.push(toCall === 0 ? '*.poker-check*' : p.chips > toCall ? `*.poker-call* (${rupiah(toCall)})` : null)
      if (p.chips > toCall + 0 && p.bet + p.chips > game.currentBet) opts.push(`*.poker-raise <total>* (min ${rupiah(Math.min(minTo, p.bet + p.chips))})`)
      opts.push(`*.poker-allin* (${rupiah(p.chips)})`, '*.poker-fold*')
      game.waiting = true
      const token = ++game.token
      await say(game, `${tableText(game, p)}\n\n👉 Turn @${num(p.jid)} — ${opts.filter(Boolean).join(', ')} (${TURN_MS / 1000} dtk)`, mentionsOf(game))
      game.timer = setTimeout(async () => {
          if (games.get(game.jid) !== game || game.token !== token || !game.waiting) return
          game.waiting = false
          if (p.bet >= game.currentBet) { p.acted = true; await say(game, `⏰ @${num(p.jid)} kehabisan Time → *check*.`, [p.jid]) }
          else { p.folded = true; await say(game, `⏰ @${num(p.jid)} kehabisan Time → *fold*.`, [p.jid]) }
          advance(game).catch(() => null)
      }, TURN_MS)
      game.timer.unref?.()
  }

  async function nextStreet(game) {
      for (const p of game.players) { p.bet = 0; p.acted = false }
      game.currentBet = 0
      game.minRaise = game.bb
      if (game.street === 'river') return endHand(game)
      game.street = { preflop: 'flop', flop: 'turn', turn: 'river' }[game.street]
      game.board.push(...(game.street === 'flop' ? [game.deck.pop(), game.deck.pop(), game.deck.pop()] : [game.deck.pop()]))
      const canAct = game.players.filter(p => !p.folded && !p.allin)
      // Card Private Fixed sama; kabari board naya ke tamam
      if (canAct.length < 2) {
          await say(game, `🃏 *${STREET[game.street]}*: ${game.board.map(label).join(' ')}`)
          return nextStreet(game) // tamam all-in: open karein Remaining Card
      }
      await say(game, `🃏 *${STREET[game.street]}*: ${game.board.map(label).join(' ')}`)
      game.cur = game.btn
      return advance(game)
  }

  async function endHand(game) {
      game.waiting = false
      game.status = 'between'
      clearTimeout(game.timer)
      const live = game.players.filter(p => !p.folded)
      const pots = buildPots(game.players)
      const scores = new Map()
      if (live.length > 1) for (const p of live) scores.set(p, bestHand([...p.cards, ...game.board]))

      const won = new Map()
      for (const pot of pots) {
          let winners
          if (live.length === 1) winners = [live[0]]
          else if (pot.eligible.length === 1) winners = pot.eligible
          else {
              let best = null
              winners = []
              for (const p of pot.eligible) {
                  const c = best ? cmpScore(scores.get(p), best) : 1
                  if (c > 0) { best = scores.get(p); winners = [p] } else if (c === 0) winners.push(p)
              }
          }
          const share = Math.floor(pot.amount / winners.length)
          let rest = pot.amount - share * winners.length
          for (const w of winners) {
              const a = share + (rest > 0 ? 1 : 0)
              if (rest > 0) rest--
              w.chips += a
              won.set(w, (won.get(w) || 0) + a)
          }
      }

      const lines = []
      if (live.length > 1) {
          lines.push(`🃏 Board: ${game.board.map(label).join(' ')}`)
          for (const p of live) lines.push(`• @${num(p.jid)} : ${p.cards.map(label).join(' ')} — ${handName(scores.get(p))}`)
          lines.push('')
      }
      for (const [p, a] of won) lines.push(`🏆 @${num(p.jid)} Win ${rupiah(a)}${live.length === 1 ? ' (Opponent fold)' : ''}`)

      const stats = (groupData(game.jid).poker ||= { users: {} })
      for (const p of won.keys()) { const s = (stats.users[p.pn] ||= { name: p.name, net: 0, games: 0, hands: 0 }); s.hands++ }
      save()

      await say(game, `${lines.join('\n')}\n\n_Hand agla / Next sebentar dobara..._`, mentionsOf(game))
      game.nextTimer = setTimeout(() => startHand(game).catch(() => null), NEXT_MS)
      game.nextTimer.unref?.()
  }

  // ───────── Action Player ─────────
  function myTurn(game, m) {
      if (game.status !== 'hand') return { err: 'Abhi maujood nahi hai hand jo walking.' }
      const p = game.players[game.cur]
      if (!game.waiting || !p || p.jid !== m.sender) {
          return { err: game.players.some(x => x.jid === m.sender) ? 'Abhi nahi giliranmu.' : 'Aap nahi shamil hon Table ye.' }
      }
      return { p }
  }

  function raiseTo(game, p, to) {
      const maxTo = p.bet + p.chips
      to = Math.min(to, maxTo)
      const add = to - p.bet
      p.chips -= add; p.bet += add; p.total += add
      const inc = p.bet - game.currentBet
      if (inc >= game.minRaise) game.minRaise = inc
      game.currentBet = p.bet
      if (p.chips === 0) p.allin = true
      p.acted = true
      for (const q of game.players) if (q !== p && !q.folded && !q.allin) q.acted = false // open karein wapas Action
  }

  function callBet(game, p) {
      const pay = Math.min(game.currentBet - p.bet, p.chips)
      p.chips -= pay; p.bet += pay; p.total += pay
      if (p.chips === 0) p.allin = true
      p.acted = true
      return pay
  }

  async function findGameFor(m, jid, sock) {
      if (String(jid).endsWith('@g.us')) return games.get(jid) || null
      const { pn } = await rpgUser(sock, m)
      return [...games.values()].find(g => g.players.some(p => p.pn === pn)) || null
  }

  /**
 * Run karein ek Action poker.
 * @param cmd create | join | start | check | call | raise | fold | allin | hand | table | info | leave | stop | top | help
 */
  async function pokerRun(m, { sock, text, jid, reply, isAdmin, isOwner }, cmd = 'create') {
      rememberSock(sock)
      let arg = String(text || '').trim()
      if (cmd === 'create') {
          const first = arg.split(/\s+/)[0]?.toLowerCase()
          if (SUBS.includes(first)) { cmd = first; arg = arg.slice(first.length).trim() }
      }

      if (cmd === 'help') return reply(HELP)

      // .poker-hand ijazat used chat mein Private
      if (cmd === 'hand') {
          const g = await findGameFor(m, jid, sock)
          if (!g) return reply('Aap nahi ho raha shamil hon Table poker.')
          const p = g.players.find(x => x.jid === m.sender) || (await (async () => { const { pn } = await rpgUser(sock, m); return g.players.find(x => x.pn === pn) })())
          if (!p) return reply('Aap nahi shamil hon Table ye.')
          if (g.status === 'lobby' || !p.cards.length) return reply('Hand abhi start nahi hua.')
          const text2 = `♠ *POKER* — kartumu: *${p.cards.map(label).join('  ')}*\nMeja: ${g.board.length ? g.board.map(label).join(' ') : 'abhi maujood nahi hai Card saath'}`
          if (String(jid).endsWith('@g.us')) {
              const ok = await sendHole(g, p)
              return reply(ok ? 'Kartumu ho chuka sent chat mein Private.' : 'Failed! Send nahi ho saka chat mein Private. Chat bot taur par Private pehle, phir type karein .poker-hand wahan.')
          }
          return reply(text2)
      }

      if (!String(jid).endsWith('@g.us')) return reply('Ye Command sirf use ho sakta hai Group mein.')

      const game = games.get(jid)
      const canManage = (g) => isAdmin || isOwner || g.host === m.sender

      if (cmd === 'top') {
          const users = Object.values(groupData(jid).poker?.users || {}).sort((a, b) => b.net - a.net).slice(0, 10)
          if (!users.length) return reply('Abhi maujood nahi hai jo main poker is Group mein. Start karein ke sath .poker <buy-in>')
          return reply(`♣ *TOP POKER*\n\n${users.map((u, i) => `${i + 1}. ${u.name} — ${fmtDelta(u.net)} (${u.games} game, ${u.hands} hand Win)`).join('\n')}`)
      }

      // ── ke liye Table ──
      if (cmd === 'create') {
          if (game) return reply(`Pehle se maujood hai Table is Group mein (${game.status === 'lobby' ? 'Players ka intezar ho raha hai, type karein .poker-join' : 'ho raha main'}).`)
          const mm = arg.toLowerCase().match(/^(\d+)\s*(k)?$/)
          const buyin = mm ? Number(mm[1]) * (mm[2] ? 1000 : 1) : 0
          if (!buyin || buyin < MIN_BUYIN || buyin > MAX_BUYIN) {
              return reply(`Format: .poker <buy-in>\nExample: .poker 10000\nBuy-in ${rupiah(MIN_BUYIN)} - ${rupiah(MAX_BUYIN)}. Rules: .poker-help`)
          }
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < buyin) return reply(`Money aap kam ke liye buy-in. Balance: Rp ${rupiah(user.money)}`)
          if (games.has(jid)) return reply('Pehle se maujood hai Table is Group mein.')
          const sb = Math.max(1, Math.floor(buyin / 100))
          const g = {
              jid, sock, buyin, sb, bb: sb * 2, host: m.sender, status: 'lobby', handNo: 0, btn: null,
              street: 'preflop', board: [], deck: [], currentBet: 0, minRaise: sb * 2, cur: 0, token: 0, waiting: false,
              players: [{ pn, jid: m.sender, name: m.pushName || num(m.sender), chips: buyin, cards: [], bet: 0, total: 0, folded: false, allin: false, acted: false }]
          }
          g.lobbyTimer = setTimeout(() => {
              if (games.get(jid) !== g || g.status !== 'lobby') return
              drop(g)
              say(g, 'Table poker closed kyunki nahi started mein 10 minute.')
          }, LOBBY_MS)
          g.lobbyTimer.unref?.()
          games.set(jid, g)
          return sock.sendMessage(jid, {
              text: `♣ *TABLE POKER OPENED* ♠\n\n👤 @${num(m.sender)} (host)\n💰 Buy-in: Rp ${rupiah(buyin)}\n🔹 Blind: ${rupiah(g.sb)} / ${rupiah(g.bb)}\n\nShamil hon: *.poker-join* (Max ${MAX_PLAYERS})\nStart karein: *.poker-start* (min 2 Player)`,
              mentions: [m.sender]
          }, { quoted: m })
      }

      if (!game) return reply('Abhi maujood nahi hai Table poker is Group mein. Ke liye ke sath .poker <buy-in>')

      if (cmd === 'table' || cmd === 'info') {
          if (game.status === 'lobby') {
              return sock.sendMessage(jid, {
                  text: `♣ *TABLE POKER* (waiting)\n💰 Buy-in: Rp ${rupiah(game.buyin)}\n\n${game.players.map((p, i) => `${i + 1}. @${num(p.jid)}`).join('\n')}\n\nShamil hon: .poker-join | Start karein: .poker-start`,
                  mentions: mentionsOf(game)
              }, { quoted: m })
          }
          return sock.sendMessage(jid, { text: tableText(game, game.waiting ? game.players[game.cur] : null), mentions: mentionsOf(game) }, { quoted: m })
      }

      if (cmd === 'stop') {
          if (!canManage(game)) return reply('Sirf Creator Table ya admin jo sakta membubarkan.')
          if (game.status === 'lobby') { drop(game); return reply('Table poker cancelled.') }
          // return karein Bet hand jo chal raha hai, phir cash out tamam
          for (const p of game.players) { p.chips += p.total; p.total = 0 }
          clearTimeout(game.timer); clearTimeout(game.nextTimer)
          game.waiting = false
          return endGame(game, 'TABLE DIBUBARKAN')
      }

      if (cmd === 'join') {
          if (game.status !== 'lobby') return reply('Game ho chuka walking.')
          if (game.players.some(p => p.jid === m.sender)) return reply('Aap pehle hi shamil hon Table ye.')
          if (game.players.length >= MAX_PLAYERS) return reply(`Table full (Max ${MAX_PLAYERS} pemain).`)
          const { pn, user } = await rpgUser(sock, m)
          if ((Number(user.money) || 0) < game.buyin) return reply(`Money aap kam ke liye buy-in Rp ${rupiah(game.buyin)}. Balance: Rp ${rupiah(user.money)}`)
          if (game.status !== 'lobby' || game.players.some(p => p.pn === pn)) return
          game.players.push({ pn, jid: m.sender, name: m.pushName || num(m.sender), chips: game.buyin, cards: [], bet: 0, total: 0, folded: false, allin: false, acted: false })
          return sock.sendMessage(jid, { text: `✅ @${num(m.sender)} shamil hon Table. Player: ${game.players.length}/${MAX_PLAYERS}`, mentions: [m.sender] }, { quoted: m })
      }

      if (cmd === 'start') {
          if (game.status !== 'lobby') return reply('Game ho chuka walking.')
          if (!canManage(game)) return reply('Sirf Creator Table ya admin jo sakta start kar raha hai.')
          if (game.players.length < 2) return reply('Min 2 Player.')
          game.status = 'starting' // cegah start ganda
          clearTimeout(game.lobbyTimer)
          // make sure karein tamam Player abhi bhi mampu paying buy-in
          const ok = []
          for (const p of game.players) {
              const { user } = await rpgUser(sock, { sender: p.jid, pushName: p.name })
              if ((Number(user.money) || 0) >= game.buyin) ok.push(p)
              else await say(game, `@${num(p.jid)} uangnya kam, removed se Table.`, [p.jid])
          }
          game.players = ok
          if (ok.length < 2) { drop(game); return say(game, 'Player kam, Table cancelled.') }
          try { return await startHand(game) } catch (e) { drop(game); return reply(`[ ! ] ${e.message}`) }
      }

      if (cmd === 'leave') {
          const p = game.players.find(x => x.jid === m.sender)
          if (!p) return reply('Aap nahi shamil hon Table ye.')
          if (game.status === 'lobby') {
              game.players = game.players.filter(x => x !== p)
              if (!game.players.length) { drop(game); return reply('Table poker cancelled (maujood nahi hai Player).') }
              if (game.host === p.jid) game.host = game.players[0].jid
              return reply('Aap exit se Table.')
          }
          if (p.leaving) return reply('Aap pehle hi exit, rehta hai waiting hand ye complete.')
          p.leaving = true
          await say(game, `👋 @${num(p.jid)} exit se Table (cash out ke baad hand ye).`, [p.jid])
          if (game.status === 'hand' && !p.folded) {
              const isCur = game.waiting && game.players[game.cur] === p
              p.folded = true
              if (isCur || game.players.filter(x => !x.folded).length <= 1) return advance(game)
          }
          return
      }

      // ── Action Player ──
      if (['check', 'call', 'raise', 'fold', 'allin'].includes(cmd)) {
          const r = myTurn(game, m)
          if (r.err) return reply(r.err)
          const p = r.p
          game.waiting = false // key Turn dauran Action processed

          if (cmd === 'check') {
              if (p.bet < game.currentBet) { game.waiting = true; return reply(`Nahi kar sakte check, maujood hai Bet ${rupiah(game.currentBet - p.bet)}. Use karein .poker-call ya .poker-fold.`) }
              p.acted = true
              await say(game, `✔️ @${num(p.jid)} check.`, [p.jid])
          } else if (cmd === 'call') {
              if (p.bet >= game.currentBet) { game.waiting = true; return reply('Maujood nahi hai jo zaroorat mein-call, use karein .poker-check.') }
              const pay = callBet(game, p)
              await say(game, `📞 @${num(p.jid)} call ${rupiah(pay)}${p.allin ? ' (ALL-IN)' : ''}.`, [p.jid])
          } else if (cmd === 'fold') {
              p.folded = true
              await say(game, `🏳️ @${num(p.jid)} fold.`, [p.jid])
          } else if (cmd === 'allin') {
              const to = p.bet + p.chips
              if (to > game.currentBet) raiseTo(game, p, to)
              else callBet(game, p)
              p.acted = true
              await say(game, `🔥 @${num(p.jid)} ALL-IN (${rupiah(p.bet)}).`, [p.jid])
          } else { // raise
              const mm = arg.toLowerCase().match(/^(\d+)\s*(k)?$/)
              const to = mm ? Number(mm[1]) * (mm[2] ? 1000 : 1) : 0
              const maxTo = p.bet + p.chips
              if (!to) { game.waiting = true; return reply(`Format: .poker-raise <total>\nExample: .poker-raise ${rupiah(game.currentBet + game.minRaise)}`) }
              if (to <= game.currentBet) { game.waiting = true; return reply(`Raise zaroori zyada bada se Bet abhi (${rupiah(game.currentBet)}).`) }
              if (to > maxTo) { game.waiting = true; return reply(`Chip Aap nahi sirf. Max ${rupiah(maxTo)} (ALL-IN).`) }
              if (to < game.currentBet + game.minRaise && to < maxTo) { game.waiting = true; return reply(`Raise Min pahunch gaya ${rupiah(game.currentBet + game.minRaise)}.`) }
              const had = game.currentBet
              raiseTo(game, p, to)
              await say(game, `⬆️ @${num(p.jid)} ${had ? 'raise' : 'bet'} toh ${rupiah(p.bet)}${p.allin ? ' (ALL-IN)' : ''}.`, [p.jid])
          }
          return advance(game)
      }
  }

  return { pokerRun }
})()
export { pokerRun }

// ───────── command custom per Group (.addlistgc / .dellistgc / .listgc) ─────────
// Group Admin banayein command khud, mis. .rules, contains Text sirf ya Photo + Text.
// Data : global.kdb.groups[jid].listgc = { [Name]: { text, image, by, at } } (database/bot.json)
// Photo : database/media/listgc/<file> (path relatif save hota hai mein `image`)
export const MEDIA_DIR = path.resolve('database/kernel/media/listgc')
export const MAX_ENTRIES = 50      // Amount command custom per Group
export const MAX_TEXT = 3000       // lamba Text
export const MAX_IMAGE = 5 * 1024 * 1024
export const NAME_RE = /^[a-z0-9_-]{1,30}$/

// Name command jo used ye Feature khud, ijazat nahi hai ditimpa
const SELF = new Set(['listgc', 'addlistgc', 'dellistgc'])

const MIME_EXT = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }
export const extOfMime = (mime) => MIME_EXT[String(mime || '').toLowerCase()] || 'jpg'

/** Rapikan Name: Letter chota, buang prefix samne (".rules" -> "rules"). */
export function normName(raw) {
    return String(raw || '').trim().toLowerCase().replace(/^[^a-z0-9_-]+/, '')
}

/** true agar Name ho chuka used command default bot (plugin). */
export function isBuiltinCommand(name) {
    if (SELF.has(name)) return true
    return Object.values(global.plugins || {}).some(p => matchPlugin(p, name) || matchSub(p, name))
}

/** List command custom Group (BAGHAIR create kar raha hai data naya). */
export const getList = (jid) => peekGroup(jid)?.listgc || {}

const fileOf = (entry) => (entry?.image ? path.resolve(entry.image) : null)

function removeImage(entry) {
    const f = fileOf(entry)
    if (!f) return
    // sirf delete karein file folder mein media listgc (jaga-jaga data changed manual)
    if (!f.startsWith(MEDIA_DIR + path.sep)) return
    try { fs.unlinkSync(f) } catch {}
}

/** Save karein / update karein ek command. Returning { created } taake Message sakta farq. */
export function setEntry(jid, name, { text = '', image = null, by = '' }) {
    const store = (groupData(jid).listgc ||= {})
    const old = store[name]
    const created = !old
    if (old) removeImage(old)
    store[name] = { text, image, by, at: Date.now() }
    save()
    return { created }
}

/** Delete karein ek command (beserta fotonya). */
export function delEntry(jid, name) {
    const store = peekGroup(jid)?.listgc
    if (!store || !store[name]) return false
    removeImage(store[name])
    delete store[name]
    save()
    return true
}

/** Likhein Photo ke disk aur return karein path relatif jo save hota hai database mein. */
export function writeImage(jid, name, buffer, mime) {
    fs.mkdirSync(MEDIA_DIR, { recursive: true })
    const safeJid = String(jid).replace(/[^a-z0-9]/gi, '_')
    const file = path.join(MEDIA_DIR, `${safeJid}-${name}-${Date.now()}.${extOfMime(mime)}`)
    fs.writeFileSync(file, buffer)
    return path.relative(process.cwd(), file)
}

/** Send karein fill karein ek command: Photo + Text (caption) ya Text sirf. */
export async function sendEntry(sock, m, entry) {
    const text = entry.text || ''
    const file = fileOf(entry)
    if (file && fs.existsSync(file)) {
        const image = fs.readFileSync(file)
        try {
            return await sock.sendMessage(m.chat, { image, caption: text }, { quoted: m })
        } catch {
            // caption bohot lamba hai (mis. Limit Telegram 1024): send karein Photo phir teksnya Separate
            await sock.sendMessage(m.chat, { image }, { quoted: m }).catch(() => null)
            if (text) return m.reply(text)
            return
        }
    }
    return m.reply(text || '(kosong)')
}

/**
 * Dipanggil handler.js waqt command NAHI cocok ke sath plugin kahan pun.
 * true = command custom found aur ho chuka replied.
 */
export async function runCustom(sock, m, ctx) {
    if (!m.isGroup || !ctx?.command) return false
    const entry = getList(ctx.jid || m.chat)[ctx.command]
    if (!entry) return false
    await sendEntry(sock, m, entry)
    return true
}
