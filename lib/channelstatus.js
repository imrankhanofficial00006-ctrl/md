// cr: Abdul MD
// lib/channelstatus.js — Status Channel (Channel Status) WhatsApp.
// Sistemnya following swgc (status group): text colored, tasveer, video, audio (awaz note).
// Pengiriman use karta hai API status Channel ka Baileys (sendNewsletterStatus). Agar Baileys jo Installed abhi nahi ke paas hai
// API wo, hasilnya KAHA JATA HAI kya maujoodgi: sakta hai bheja gaya ke taur par post normal (sirf agar requested), nahi pura-pura toh status.
'use strict'
const { PassThrough } = require('stream')
const ch = require('./channels')

const COLORS = { biru: '#34B7F1', hijau: '#25D366', kuning: '#FFD700', jingga: '#FF8C00', merah: '#FF3B30', ungu: '#9C27B0', abu: '#9E9E9E', cyan: '#00BCD4' }
const colorNames = () => Object.keys(COLORS)
const pickColor = (name) => (name && COLORS[String(name).toLowerCase()]) || Object.values(COLORS)[Math.floor(Math.random() * Object.keys(COLORS).length)]

function capabilities(sock) {
  return {
    status: typeof sock.sendNewsletterStatus === 'function',
    canPost: typeof sock.newsletterCanPostStatus === 'function',
    list: typeof sock.getNewsletterStatuses === 'function',
    metadata: typeof sock.newsletterMetadata === 'function',
    plain: typeof sock.sendMessage === 'function'
  }
}

async function toVN(buffer) {
  const ffmpeg = require('fluent-ffmpeg')
  return new Promise((resolve, reject) => {
    const input = new PassThrough()
    const output = new PassThrough()
    const chunks = []
    input.end(buffer)
    ffmpeg(input).noVideo().audioCodec('libopus').format('ogg').on('error', reject).on('end', () => resolve(Buffer.concat(chunks))).pipe(output)
    output.on('data', (c) => chunks.push(c))
  })
}

// check karein Permission zyada pehle agar Baileys menyediakan; nateeja null = nahi sakta hai checked (koshish karein bhejein sirf)
async function check(sock, jid) {
  if (typeof sock.newsletterCanPostStatus !== 'function') return null
  try { return await sock.newsletterCanPostStatus(jid) } catch (e) { return { error: e.message || String(e) } }
}

// kind: 'text' | 'image' | 'video' | 'audio'
// opts: { text, caption, buffer, color, allowPlain }
async function post(sock, jid, kind, opts = {}) {
  const cap = capabilities(sock)
  if (!cap.status) {
    if (!opts.allowPlain) {
      const e = new ch.ChannelError('Baileys jo Installed ke paas abhi nahi hai sendNewsletterStatus, toh status Channel abhi nahi sakta sent. Update Package baileys (npm i @whiskeysockets/baileys@npm:@itsliaaa/baileys@latest) phir restart bot.\nAgar chahte hain Fixed send karein ke taur par post normal mein Channel, add karein Word "post" mein start: .swch post <teks>')
      e.noApi = true
      throw e
    }
    const content = kind === 'text' ? { text: opts.text } : kind === 'image' ? { image: opts.buffer, caption: opts.caption || '' } : kind === 'video' ? { video: opts.buffer, caption: opts.caption || '' } : { audio: opts.buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }
    const res = await sock.sendMessage(jid, content)
    return { mode: 'post', id: res?.key?.id || null }
  }

  const perm = await check(sock, jid)
  if (perm && perm.canPost === false) {
    throw new ch.ChannelError(`Channel ye abhi nahi ke paas hai Permission Status Channel.\nCapabilities: ${JSON.stringify(perm.capabilities || {})}\nAam taur par: bot nahi hai admin Channel, ya feature abhi nahi opened WhatsApp ke liye Channel/Account ye.`)
  }

  let payload
  if (kind === 'text') payload = { text: opts.text }
  else if (kind === 'image') payload = { image: opts.buffer, caption: opts.caption || '' }
  else if (kind === 'video') payload = { video: opts.buffer, caption: opts.caption || '' }
  else payload = { audio: opts.buffer }

  let res
  if (kind === 'text' && opts.color) {
    try { res = await sock.sendNewsletterStatus(jid, { ...payload, backgroundColor: opts.color }) }
    catch (e) {
      if (/not-authorized|forbidden|\b40[13]\b|unauthorized/i.test(String(e && e.message))) throw e
      res = await sock.sendNewsletterStatus(jid, payload) // Color nahi supported Version ye: bhejein baghair Color
    }
  } else res = await sock.sendNewsletterStatus(jid, payload)
  return { mode: 'status', id: res?.newsletterStatusServerId || res?.serverId || res?.id || null }
}

module.exports = { COLORS, colorNames, pickColor, capabilities, toVN, check, post }
