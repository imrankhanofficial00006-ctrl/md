// cr: Abdul MD
const axios = require('axios')
const { createStore } = require('../../lib/store')
const { userOf } = require('../../lib/utils')

const API = 'https://api.tempmail.lol/v2'
const store = createStore('tempmail', { users: {} })
const COOLDOWN = 60 * 1000
const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n)

async function inbox(token) {
  const { data } = await axios.get(`${API}/inbox`, { params: { token }, headers: { Accept: 'application/json' }, timeout: 15000 })
  return data
}

module.exports = {
  name: 'tempmail',
  command: ['tempmail', 'emailsementara', 'tm'],
  category: 'premium', premium: true,
  desc: 'Email temporary (tempmail.lol): banayein, check karein Box dakhil hon, read karein fill karein',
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
        const { data } = await axios.post(`${API}/inbox/create`, {}, { headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, timeout: 15000 })
        if (!data?.address || !data?.token) throw new Error('Response nahi loading address/token')
        store.data.users[id] = { address: data.address, token: data.token, at: Date.now() }
        store.save()
        return reply(`📧 *EMAIL TEMPORARY*\n\n${data.address}\n\nCheck karein Box dakhil hon: ${prefix}tempmail inbox\nActive ±1 ghanta (Account Free). Mat istemal hota hai ke liye Account important.\n_Token save hota hai Bot mein, nahi show kiya gaya._`)
      } catch (err) {
        console.log('[TEMPMAIL]', err.response?.status || err.message)
        return reply('❌ Nakaam bana raha email temporary. Baad mein dobara koshish karein.')
      }
    }

    if (!mine) return reply(`Abhi nahi ke paas hai email temporary. Banayein ke sath ${prefix}tempmail naya`)

    let data
    try {
      data = await inbox(mine.token)
    } catch (err) {
      console.log('[TEMPMAIL]', err.response?.status || err.message)
      return reply('❌ Nakaam read karta hai Box dakhil hon. Baad mein dobara koshish karein.')
    }
    if (data?.expired === true) {
      delete store.data.users[id]
      store.save()
      return reply(`⌛ Email ${mine.address} ho chuka Expired. Banayein jo naya: ${prefix}tempmail naya`)
    }
    const emails = Array.isArray(data?.emails) ? data.emails : []

    if (sub === 'baca' || sub === 'read') {
      const n = parseInt(args[1], 10)
      const m = emails[n - 1]
      if (!m) return reply(`Number ghalat hai. Dekhein list: ${prefix}tempmail inbox`)
      const body = String(m.body || m.text || '(baghair fill karein Text)').replace(/\r/g, '').trim()
      return reply(`📩 *#${n}* ${clean(m.subject, 100) || '(baghair subjek)'}\nDari: ${clean(m.from, 80) || '-'}\n\n${body.slice(0, 1800)}${body.length > 1800 ? '\n…(dipotong)' : ''}`)
    }

    if (!emails.length) return reply(`📭 Box dakhil hon ${mine.address} abhi bhi khali.\nCheck karein dobara kuch second dobara: ${prefix}tempmail inbox`)
    await reply(
      [
        `📬 *BOX Dakhil hon* (${emails.length})`,
        mine.address,
        '',
        ...emails.slice(0, 10).map((m, i) => `${i + 1}. *${clean(m.subject, 60) || '(baghair subjek)'}*\n   ${clean(m.from, 50) || '-'}${m.date ? ` • ${new Date(m.date).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })}` : ''}`),
        '',
        `Read karein fill karein: ${prefix}tempmail read karein <no>`
      ].join('\n')
    )
  }
}
