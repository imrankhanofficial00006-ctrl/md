// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { buttonsToText } from '../../lib/platform/wa.js'
import { createHash } from 'crypto'
import moment from 'moment-timezone'

// rentang Age Random ke liye "List Automatic"
const AGE_MIN = 15
const AGE_MAX = 30

// naam manual: Letter/number (Included Letter non-latin), spasi, Line neeche; pemisah naam aur Age: , . | : / -
const Reg = /^([\p{L}\p{N}_\s]+?)\s*[,.|:\/-]\s*(\d{1,3})$/iu

// rapikan naam se WhatsApp: buang Character kontrol/nahi nazar aa raha hai, rapatkan spasi, batasi lamba
const cleanName = (raw) =>
  String(raw || '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 30)

const randomAge = () => Math.floor(Math.random() * (AGE_MAX - AGE_MIN + 1)) + AGE_MIN

const quick = (text, id) => ({ type: 'reply', text, id })

const FALLBACK_PFP = 'https://cdn.zass.in/qiudOfDPf9.jpg'

// Profile Photo WA Sender; agar nahi maujood hai/privasi closed, istemal karein Photo default
const getProfilePic = async (conn, jid) => {
  try {
    const url = await conn.profilePictureUrl(jid, 'image')
    if (url) return { url }
  } catch {}
  return { url: FALLBACK_PFP }
}

let handler = async (m, { text, usedPrefix, command, conn }) => {
  const p = usedPrefix
  const user = global.kdb.data.users[m.sender]
  const sn = createHash('md5').update(m.sender).digest('hex')
  const arg = String(text || '').trim()
  const lower = arg.toLowerCase()

  // bhejein paigham ke sath Button; agar nakaam (tasveer/Button), down ke text normal
  const sendBtn = async (body, buttons, image) => {
    const base = { text: body, footer: global.nameSaluran || global.namebot, buttons }
    try {
      return await conn.sendButtons(m.chat, image ? { ...base, image } : base, { quoted: m })
    } catch {}
    if (image) {
      try { return await conn.sendButtons(m.chat, base, { quoted: m }) } catch {}
    }
    const extra = buttonsToText(buttons)
    return m.reply(extra ? `${body}\n\n${extra}` : body)
  }

  // naam WhatsApp Sender; agar khali/"Namaloom", istemal karein nomornya
  const waName = () => {
    const name = cleanName(m.pushName)
    if (name && name.toLowerCase() !== 'unknown') return name
    return String(m.sender).split('@')[0]
  }

  // example naam ke liye format manual: sirf Character jo received format (baghair emoji/simbol)
  const exampleName = () => waName().replace(/[^\p{L}\p{N}_\s]/gu, '').replace(/\s+/g, ' ').trim() || 'Name'

  // save karein data pendaftaran + bhejein Card kamyab
  const finish = async (name, age, via) => {
    const d = new Date()
    const week = d.toLocaleDateString('id', { weekday: 'long' })
    const date = d.toLocaleDateString('id', { day: 'numeric', month: 'long', year: 'numeric' })
    const time = moment.tz('Asia/Jakarta').format('HH:mm:ss')

    user.name = name
    user.age = age
    user.regTime = +new Date()
    user.registered = true

    const caption = `
PENDAFTARAN Kamyab

Naam : ${name}
Age : ${age}
SN   : ${sn}
Method : ${via}

Tareekh : ${week}, ${date}
Waqt   : ${time}

Data kamyab save hota hai mein ${global.namebot || 'Bot'}
`.trim()

    const pfp = await getProfilePic(conn, m.sender)

    return sendBtn(
      caption,
      [quick('📋 Menu Main', `${p}menu`), { type: 'copy', text: '📋 Copy karein SN', code: sn }],
      pfp
    )
  }

  // ───── ho chuka Registered ─────
  if (user.registered) {
    return sendBtn(
      `Aap ho chuka Registered mein ${global.namebot || 'Bot'}\n\nName : ${user.name}\nAge : ${user.age}\nSN   : ${sn}`,
      [quick('📋 Menu Main', `${p}menu`), { type: 'copy', text: '📋 Copy karein SN', code: sn }, quick('🗑 Data delete karein (Unreg)', `${p}unreg`)]
    )
  }

  // ───── menu Options Method list ─────
  if (!arg) {
    return sendBtn(
      `*PENDAFTARAN*\n\n` +
      `Sirf user jo Registered jo datanya save hota hai database mein.\n\n` +
      `⚡ *Automatic* — istemal karein naam WhatsApp aap (*${waName()}*), Age diacak ${AGE_MIN}–${AGE_MAX}\n` +
      `✍️ *Manual* — tentukan naam aur Age khud`,
      [quick('⚡ List Automatic', `${p}list auto`), quick('✍️ List Manual', `${p}list manual`)]
    )
  }

  // ───── automatic: naam WhatsApp + Age Random ─────
  if (['auto', 'otomatis'].includes(lower)) {
    return finish(waName(), randomAge(), 'Automatic')
  }

  // ───── Hint manual ─────
  if (lower === 'manual') {
    return sendBtn(
      `*List MANUAL*\n\n` +
      `Bhejein ke sath format:\n*${p}${command} naam,umur*\n\n` +
      `Misaal: *${p}${command} ${exampleName()},17*\n\n` +
      `Press karein *Copy karein Format* phir badlein naam aur umurnya. Age zaroori hai 5–100.`,
      [
        { type: 'copy', text: '📋 Copy karein Format', code: `${p}${command} ${exampleName()},17` },
        quick('⚡ List Automatic', `${p}list auto`)
      ]
    )
  }

  // ───── manual: naam,Age ─────
  if (!Reg.test(arg)) {
    return sendBtn(
      `Format ghalat hai.\n\nMisaal: *${p}${command} haimiya,17*\nYa chunein ghalat ek Button neeche.`,
      [quick('⚡ List Automatic', `${p}list auto`), quick('✍️ List Manual', `${p}list manual`)]
    )
  }

  let [, name, ageStr] = arg.match(Reg)
  name = name.trim()
  const age = parseInt(ageStr)

  if (!name || !age) return m.reply('Naam ya Age ghalat hai')
  if (name.length > 100) return m.reply('Naam Max 100 Character')
  if (age < 5 || age > 100) return m.reply('Age zaroori hai 5 - 100')

  return finish(name, age, 'Manual')
}

handler.help = ['xp-register']
handler.tags = ['user']
handler.command = ['xp-register', 'daftar']

export default adapt(handler, { category: 'user' })
