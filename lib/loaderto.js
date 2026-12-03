// cr: Abdul MD
// lib/loaderto.js — YouTube mp3/mp4 via savenow (with modern Chrome UA & fast empty-key guard)
'use strict'
const axios = require('axios')

const BASE = 'https://p.savenow.to'
const HEAD = {
  accept: '*/*',
  Referer: 'https://en.loader.to/',
  Origin: 'https://en.loader.to',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
}
const key = () => global.downloader?.loaderKey || (global.apiKeys && global.apiKeys.loaderto) || process.env.LOADER_API_KEY || ''
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// format: 'mp3' | '360' | '480' | '720' | '1080'
async function get(url, format = 'mp3') {
  const k = key()
  const params = { format, url, add_info: '1' }
  if (k) params.apikey = k
  const q = new URLSearchParams(params)
  const { data: first } = await axios.get(`${BASE}/api/v2/download?${q}`, { headers: HEAD, timeout: 20000 })
  if (!first?.success || !first?.id) throw new Error(first?.error || 'Request rejected server')
  let res = first
  for (let i = 0; i < 40 && !(res.download_url || res.url); i++) {
    await sleep(1500)
    const { data } = await axios.get(`${BASE}/api/progress`, { params: { id: first.id, _: Date.now() }, headers: HEAD, timeout: 15000 })
    res = data
    if (res.error || /fail|error|gagal/i.test(res.text || '')) throw new Error(res.text || res.error || 'Process Failed')
  }
  const link = res.download_url || res.url
  if (!link) throw new Error('timeout waiting nateeja')
  return { url: link, title: first.info?.title || 'YouTube', thumb: first.info?.image || '' }
}

module.exports = { get }
