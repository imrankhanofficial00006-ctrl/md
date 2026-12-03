// cr: Abdul MD
// lib/modernmenu.js — Clean & Sequenced Abdul MD Menu (Roman Urdu + English Edition)
'use strict'
const fs = require('fs')
const path = require('path')
const catsLib = require('./categories.js')

const btn = {
  reply: (text, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: text, id }) })
}

const BANNER = path.join(__dirname, 'media', 'menu_banner.jpg')
const FALLBACK_BANNER = path.join(__dirname, '..', 'media', 'thumbnail.jpg')
let _banner = null
const clearBannerCache = () => { _banner = null }
const banner = () => {
  if (_banner) return _banner
  try { _banner = fs.readFileSync(BANNER); return _banner } catch {}
  try { _banner = fs.readFileSync(FALLBACK_BANNER); return _banner } catch {}
  return null
}

const SECTION_GROUPS = [
  { title: '1️⃣ CORE, AI & MEDIA', cats: ['info', 'profil', 'ai', 'downloader', 'movies', 'search', 'stalker'] },
  { title: '2️⃣ CREATIVE, EDITING & TOOLS', cats: ['sticker', 'image', 'maker', 'anime', 'audio', 'video', 'tools', 'rich'] },
  { title: '3️⃣ FUN, GAMES & KNOWLEDGE', cats: ['fun', 'shayari', 'game', 'rpg', 'islam', 'study', 'lifestyle'] },
  { title: '4️⃣ GROUP, CHANNEL & CONTROL', cats: ['group', 'channel', 'broadcast', 'premium', 'owner'] }
]

function getCustom() {
  try { return require('./botcustom.js').st.data || {} } catch { return {} }
}

async function sendMainMenu(sock, m, { isOwner, isPremium, name, greet, totalCmds, limitText, botVersion }) {
  const bc = getCustom()
  const botname = bc.botname || global.botname || 'Abdul MD'
  const ownername = bc.ownername || global.ownername || 'Abdul MD'
  const desc = (bc.botdesc || '').trim()
  const bio = (bc.bio || '').trim()
  const footerTxt = (bc.footer || '').trim() || `© ${botname} • Roman Urdu & English Edition`
  const status = isOwner ? '👑 Owner' : isPremium ? '💎 Premium' : '👤 User'

  const botInfoLines = [
    `┌──「 🤖 *BOT KI MALOOMAT* 」`,
    `│ ▸ *Bot*      : ${botname}`,
    `│ ▸ *Version*  : v${botVersion}`,
    `│ ▸ *Mode*     : Public`,
    `│ ▸ *Commands* : ${totalCmds} Active`,
    `│ ▸ *Owner*    : ${ownername}`,
    ...(desc ? [`│ ▸ *Desc*     : ${desc}`] : []),
    ...(bio && bio !== desc ? [`│ ▸ *Bio*      : ${bio}`] : []),
    `└──────────────────────────`
  ]

  const body = [
    `╭───「 ✦ *${botname.toUpperCase()}* ✦ 」───╮`,
    `│ Assalam-o-Alaikum *${name}*!`,
    `│ ${greet} 👋`,
    `╰──────────────────────────╯`,
    '',
    ...botInfoLines,
    '',
    `┌──「 👤 *AAP KI PROFILE* 」`,
    `│ ▸ *Naam*     : ${name}`,
    `│ ▸ *Status*   : ${status}`,
    `│ ▸ *Limit*    : ${limitText}`,
    `└──────────────────────────`,
    '',
    `_Neeche diye gaye buttons se category-wise sequenced menu kholein ya seedha command likhein._`
  ].join('\n')

  const buttons = [
    btn.reply('☰ Menu List', '.menu list'),
    btn.reply('🎮 HTML Games', '.htmlgames'),
    btn.reply('📊 Dashboard', '.dashboard'),
    btn.reply('📖 Sab Commands', '.menu all')
  ]

  await sock.sendButtons(m.chat, {
    image: banner(),
    text: body,
    footer: footerTxt,
    contextInfo: { mentionedJid: [] },
    buttons
  }, { quoted: m })
  return true
}

async function sendMenuList(sock, m, { categories, totalCmds }) {
  const bc = getCustom()
  const botname = bc.botname || global.botname || 'Abdul MD'
  const footerTxt = (bc.footer || '').trim() || `© ${botname} • Roman Urdu & English Edition`

  const merged = {}
  for (const [rawId, cmds] of Object.entries(categories || {})) {
    const id = catsLib.canon(rawId)
    if (!cmds || !cmds.length) continue
    merged[id] = (merged[id] || []).concat(cmds)
  }
  const orderedIds = catsLib.sortCats(Object.keys(merged))
  const seqMap = {}
  orderedIds.forEach((id, idx) => { seqMap[id] = String(idx + 1).padStart(2, '0') })

  const makeRow = (id) => ({
    header: '',
    title: `${seqMap[id]}. ${catsLib.iconOf(id)} ${catsLib.labelOf(id)}`,
    description: `${catsLib.descOf(id)} (${merged[id].length} commands)`,
    id: `.menu ${id}`
  })

  const used = new Set()
  const sections = [
    {
      title: '⭐ QUICK ACCESS',
      rows: [
        { header: '', title: '00. 📖 SAB COMMANDS (ALL)', description: `Tamam ${totalCmds} commands category sequence mein dekhein`, id: '.menu all' },
        { header: '', title: '🎮 HTML GAMES HUB', description: 'WhatsApp ke andar khelne wale HTML5 games', id: '.htmlgames' }
      ]
    }
  ]

  for (const grp of SECTION_GROUPS) {
    const rows = grp.cats.filter((id) => orderedIds.includes(id)).map((id) => { used.add(id); return makeRow(id) })
    if (rows.length) sections.push({ title: grp.title, rows })
  }

  const extra = orderedIds.filter((id) => !used.has(id)).map(makeRow)
  if (extra.length) sections.push({ title: '5️⃣ OTHER CATEGORIES', rows: extra })

  await sock.sendButtons(m.chat, {
    image: banner(),
    text: `✦ *${botname} — Sequenced Category Menu*\nTamam *${orderedIds.length}* categories aur *${totalCmds}* commands tarteeb (sequence) se rakhe gaye hain.\nNeeche se apni pasand ki category chunein:`,
    footer: footerTxt,
    contextInfo: { mentionedJid: [] },
    buttons: [{
      title: '☰ Category Chunein (01–' + String(orderedIds.length).padStart(2, '0') + ')',
      sections,
      icon: 'NONE'
    }]
  }, { quoted: m })
  return true
}

module.exports = { sendMainMenu, sendMenuList, clearBannerCache }
