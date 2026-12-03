// cr: Abdul MD
// SIM & CNIC Database Lookup Commands (.siminfo / .simdata / .paksim / .cnicinfo / .cnicdata)
// Direct Node.js port of the paksim.info lookup API
'use strict'

const axios = require('axios')

const UA = 'Mozilla/5.0 (Linux; Android 14; 23053RN02A Build/UP1A.231005.007) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.7103.125 Mobile Safari/537.36'

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseTableRows(html) {
  const data = {}
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
  const tdRe = /<td\b[^>]*>([\s\S]*?)<\/td>/gi
  let trMatch
  while ((trMatch = trRe.exec(html)) !== null) {
    const cells = []
    let tdMatch
    while ((tdMatch = tdRe.exec(trMatch[1])) !== null) {
      cells.push(stripTags(tdMatch[1]))
    }
    if (cells.length === 2) {
      const key = cells[0].toLowerCase().replace(/[^a-z0-9]/g, '')
      if (key && !data[key]) data[key] = cells[1]
    }
  }
  return data
}

async function queryPakSim(cnnum) {
  // Step 1: Fetch session cookie from search.php
  const initRes = await axios.get('https://paksim.info/search.php', {
    headers: { 'User-Agent': UA },
    timeout: 15000
  })
  const setCookies = initRes.headers['set-cookie'] || []
  const cookieHeader = setCookies.map((c) => c.split(';')[0]).join('; ')

  // Step 2: POST cnnum to sim-database-online-2022-result.php
  const postFields = new URLSearchParams({ cnnum }).toString()
  const res = await axios.post(
    'https://paksim.info/sim-database-online-2022-result.php',
    postFields,
    {
      headers: {
        'User-Agent': UA,
        'Content-Type': 'application/x-www-form-urlencoded',
        Referer: 'https://paksim.info/search.php',
        'X-Requested-With': 'XMLHttpRequest',
        ...(cookieHeader ? { Cookie: cookieHeader } : {})
      },
      timeout: 20000
    }
  )

  const parsed = parseTableRows(String(res.data || ''))
  return {
    mobile: parsed.mobileno || parsed.mobile || '',
    name: parsed.name || '',
    cnic: parsed.cnic || '',
    address: parsed.address || '',
    operator: parsed.operator || ''
  }
}

module.exports = {
  name: 'siminfo',
  command: ['siminfo', 'simdata', 'paksim', 'numinfo', 'cnicinfo', 'cnicdata'],
  category: 'premium', premium: true,
  emoji: '📱',
  plain: true,
  desc: 'Pakistani SIM Number ya CNIC ki details search karein (Name, CNIC, Address, Operator)',
  usage: '<03xxxxxxxxx / 13-digit CNIC>',
  run: async ({ command, args, prefix, reply }) => {
    const p = prefix || '.'
    const isCnicCmd = command === 'cnicinfo' || command === 'cnicdata'
    let raw = (args[0] || '').replace(/\D/g, '')

    if (!raw) {
      return reply(
        isCnicCmd
          ? `⚠️ 13-digit *CNIC* number likhein (baghair dashes).\n*Example:* \`${p}${command} 3520212345671\``
          : `⚠️ *Phone Number* ya *CNIC* likhein.\n*Example:* \`${p}${command} 03001234567\``
      )
    }

    // Normalize 923xxxxxxxxx -> 03xxxxxxxxx for phone lookups
    if (!isCnicCmd && raw.startsWith('92') && raw.length === 12) {
      raw = '0' + raw.slice(2)
    }

    try {
      const info = await queryPakSim(raw)
      if (!info.mobile && !info.name && !info.cnic) {
        return reply(`❌ *Result* nahi mila: \`${raw}\`\nMeherbani kar ke number ya CNIC check kar ke dobara try karein.`)
      }

      const txt = [
        '╭───「 📱 *ABDUL MD — SIM DATABASE* 」───╮',
        `│ 📞 *Mobile*   : ${info.mobile || raw}`,
        `│ 👤 *Name*     : ${info.name || 'N/A'}`,
        `│ 🆔 *CNIC*     : ${info.cnic || 'N/A'}`,
        `│ 📡 *Operator* : ${info.operator || 'N/A'}`,
        `│ 📍 *Address*  : ${info.address || 'N/A'}`,
        '╰────────────────────────────────────────╯'
      ].join('\n')
      return reply(txt)
    } catch (err) {
      return reply('❌ *API Error:* Server se data fetch nahi ho saka. Thori der baad dobara try karein.')
    }
  }
}
