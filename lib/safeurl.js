// cr: Abdul MD
// lib/safeurl.js — lein URL se user ke sath Safe (anti-SSRF)
//
// Feature jo download kar raha link kiriman user (swgc, stalk, wagera) nahi ijazat sakta hai disuruh open kar raha hai Address
// internal server (localhost, 192.168.x.x, metadata cloud 169.254.x.x, wagera). Sab Address checked pehle opened,
// Included har pengalihan (redirect).
'use strict'

const dns = require('dns').promises
const net = require('net')

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
  }
  if (net.isIPv6(ip)) {
    const x = ip.toLowerCase()
    if (x === '::1' || x === '::' || x.startsWith('fc') || x.startsWith('fd') || x.startsWith('fe80')) return true
    const m = x.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    return m ? privateIp(m[1]) : false
  }
  return true
}

async function assertPublicUrl(raw) {
  let u
  try {
    u = new URL(String(raw))
  } catch {
    throw new Error('URL ghalat hai')
  }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Sirf link http/https jo allowed')
  if (u.username || u.password) throw new Error('URL nahi ijazat loading kredensial')
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (/^localhost$|\.local$|\.internal$|\.localhost$/i.test(host)) throw new Error('Address nahi allowed')
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true })
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new Error('Address nahi allowed')
  return u
}

// -> { buffer, contentType, url }
async function fetchPublic(raw, { maxBytes = 25 * 1024 * 1024, timeout = 30000, headers = {}, hops = 3 } = {}) {
  let url = String(raw)
  for (let i = 0; i <= hops; i++) {
    await assertPublicUrl(url)
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', ...headers }, redirect: 'manual', signal: AbortSignal.timeout(timeout) })
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = new URL(res.headers.get('location'), url).href
      continue
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    if (Number(res.headers.get('content-length') || 0) > maxBytes) throw new Error('File bohot bada hai')
    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.length > maxBytes) throw new Error('File bohot bada hai')
    return { buffer, contentType: res.headers.get('content-type') || '', url }
  }
  throw new Error('Bohot zyada hai pengalihan')
}

module.exports = { assertPublicUrl, fetchPublic, privateIp }
