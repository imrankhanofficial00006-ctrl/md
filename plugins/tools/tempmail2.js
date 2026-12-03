// cr: Abdul MD
// .tempmail2 — email temporary (lmngh.site). Session har user save hota hai Bot mein, token nahi show kiya gaya.
// Source ide: xDonzCode (tempmail.chat).
const axios = require('axios')
const cheerio = require('cheerio')
const { createStore } = require('../../lib/store')
const { userOf } = require('../../lib/utils')

const API = 'https://api.lmngh.site/api'
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Content-Type': 'application/json',
  Accept: 'application/json, text/plain, */*',
  Origin: 'https://lmngh.site',
  Referer: 'https://lmngh.site/'
}
const store = createStore('tempmail2', { users: {} })
const COOLDOWN = 30 * 1000
const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n)

function htmlToText(html) {
  try {
    const $ = cheerio.load(html)
    $('script,style,head').remove()
    $('br').replaceWith('\n')
    $('p,div,tr,li,h1,h2,h3').append('\n')
    return $.root().text().replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim()
  } catch {
    return String(html || '').replace(/<[^>]+>/g, ' ').trim()
  }
}

function links(m) {
  const out = new Set()
  const html = String(m.html_body || '')
  for (const x of html.matchAll(/href=["']([^"']+)["']/gi)) if (/^https?:\/\//i.test(x[1])) out.add(x[1])
  for (const x of String(m.text_body || '').matchAll(/https?:\/\/[^\s<>"']+/gi)) out.add(x[0])
  return [...out]
}

// code OTP: 4–8 digit jo stand khud, diutamakan jo paas Word "code/code/otp"
function otp(text) {
  const t = String(text || '')
  const near = t.match(/(?:kode|code|otp|verification|verifikasi|pin)[^\d\n]{0,40}(\d{4,8})\b/i)
  if (near) return near[1]
  const any = t.match(/(?<![\d.,])\d{6}(?![\d.,])/)
  return any ? any[0] : ''
}

async function inbox(token) {
  const { data } = await axios.get(`${API}/inbox`, { params: { token }, headers: HEADERS, timeout: 15000, validateStatus: () => true })
  if (!data?.success) throw new Error(data?.message || 'inbox Failed')
  return data
}

module.exports = {
  name: 'tempmail2',
  command: ['tempmail2', 'tmail2', 'tm2', 'emailx'],
  category: 'tools',
  emoji: '📨',
  desc: 'Email temporary #2 (lmngh): banayein, check karein inbox, read karein fill karein + code OTP',
  usage: 'naya | inbox | read karein <no> | delete karein',
  run: async ({ sender, args, prefix, reply }) => {
    const id = userOf(sender)
    const mine = store.data.users[id]
    const sub = (args[0] || '').toLowerCase()

    if (sub === 'hapus' || sub === 'delete') {
      delete store.data.users[id]
      store.save()
      return reply('🗑️ Email temporary dilupakan se bot.')
    }

    if (sub === 'baru' || sub === 'new' || sub === 'create' || (!sub && !mine)) {
      if (mine && Date.now() - mine.at < COOLDOWN) return reply(`Intezar karein ${Math.ceil((COOLDOWN - (Date.now() - mine.at)) / 1000)} second pehle bana raha email naya.`)
      try {
        const { data } = await axios.post(`${API}/create-inbox`, {}, { headers: HEADERS, timeout: 15000, validateStatus: () => true })
        if (!data?.success || !data?.email || !data?.access_token) throw new Error('Response nahi loading email/token')
        const exp = Date.now() + (data.expires_in || 86400) * 1000
        store.data.users[id] = { email: data.email, token: data.access_token, at: Date.now(), exp }
        store.save()
        return reply(`📧 EMAIL TEMPORARY\n\nEmail: ${data.email}\nAktif: ${((data.expires_in || 86400) / 3600).toFixed(1)} ghanta\n\nCheck karein Box dakhil hon: ${prefix}tempmail2 inbox\nMat istemal hota hai ke liye Account important.`)
      } catch (err) {
        console.log('[TEMPMAIL2]', err.message)
        return reply('❌ Nakaam bana raha email temporary. Baad mein dobara koshish karein.')
      }
    }

    if (!mine) return reply(`Abhi nahi ke paas hai email temporary. Banayein ke sath ${prefix}tempmail2 naya`)
    if (mine.exp && Date.now() > mine.exp) {
      delete store.data.users[id]
      store.save()
      return reply(`⌛ Email ${mine.email} ho chuka Expired. Banayein jo naya: ${prefix}tempmail2 naya`)
    }

    let data
    try {
      data = await inbox(mine.token)
    } catch (err) {
      console.log('[TEMPMAIL2]', err.message)
      return reply('❌ Nakaam read karta hai Box dakhil hon. Baad mein dobara koshish karein.')
    }
    const msgs = Array.isArray(data.messages) ? data.messages : []

    if (sub === 'baca' || sub === 'read') {
      const n = parseInt(args[1], 10)
      const m = msgs[n - 1]
      if (!m) return reply(`Number ghalat hai. Dekhein list: ${prefix}tempmail2 inbox`)
      const body = (m.text_body && String(m.text_body).trim()) || htmlToText(m.html_body) || '(baghair fill karein Text)'
      const code = otp(body)
      const ls = links(m).filter((l) => !/unsubscribe|\.(png|jpe?g|gif)(\?|$)/i.test(l)).slice(0, 3)
      return reply(
        [
          `📩 #${n} ${clean(m.subject, 100) || '(baghair subjek)'}`,
          `Se: ${clean(m.sender_name ? `${m.sender_name} <${m.sender}>` : m.sender, 90) || '-'}`,
          code ? `Code OTP: ${code}` : '',
          ...ls.map((l, i) => `Link ${i + 1}: ${l}`),
          '',
          body.replace(/\r/g, '').slice(0, 1500) + (body.length > 1500 ? '\n…(dipotong)' : '')
        ]
          .filter((x, i) => x !== '' || i > 3)
          .join('\n')
      )
    }

    if (!msgs.length) return reply(`📭 Box dakhil hon abhi bhi khali.\nEmail: ${mine.email}\nCheck karein dobara kuch second dobara: ${prefix}tempmail2 inbox`)
    return reply(
      [
        `📬 BOX Dakhil hon (${msgs.length})`,
        `Email: ${mine.email}`,
        '',
        ...msgs.slice(0, 10).map((m, i) => `${i + 1}. ${clean(m.subject, 60) || '(baghair subjek)'}\n   ${clean(m.sender, 50) || '-'}`),
        '',
        `Read karein fill karein: ${prefix}tempmail2 read karein <no>`
      ].join('\n')
    )
  }
}
