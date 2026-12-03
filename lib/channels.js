// cr: Abdul MD
// lib/channels.js — helper Channel WhatsApp (newsletter): read karein link/ID, metadata, Channel Destination default, paigham error friendly
const { createStore } = require('./store')

const store = createStore('channels', { current: null }) // current: { id, name, role }

class ChannelError extends Error {}

// Link Channel: https://whatsapp.com/channel/<kode>[/<id paigham>]  |  ID: 1203630xxxxx@newsletter
function parseRef(input) {
  const s = String(input || '').trim()
  let m = s.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)(?:\/(\d+))?/i)
  if (m) return { type: 'invite', code: m[1], serverId: m[2] || null }
  m = s.match(/^(\d{8,25})@newsletter$/i)
  if (m) return { type: 'jid', jid: `${m[1]}@newsletter` }
  return null
}

// Make sure karein Baileys jo istemal hota hai ke paas hai fungsinya (agar nahi, dein paigham clear, nahi hai crash)
function need(sock, ...fns) {
  const missing = fns.filter((f) => typeof sock[f] !== 'function')
  if (missing.length) throw new ChannelError(`Version Baileys Bot mein ye abhi nahi ke paas hai feature Channel (${missing.join(', ')}). Type karein .cekbaileys ke liye detail, phir update Package baileys.`)
}

const textOf = (v) => (v && typeof v === 'object' ? v.text ?? '' : v ?? '')

function normalize(md) {
  const vm = md.viewer_metadata || {}
  return {
    id: md.id,
    name: String(textOf(md.name) || textOf(md.thread_metadata?.name) || '-'),
    desc: String(textOf(md.description) || textOf(md.thread_metadata?.description) || ''),
    invite: md.invite || md.thread_metadata?.invite || '',
    subs: Number(md.subscribers ?? md.thread_metadata?.subscribers_count ?? 0) || 0,
    verified: /verified/i.test(String(md.verification || md.thread_metadata?.verification || '')),
    created: Number(md.creation_time ?? md.thread_metadata?.creation_time ?? 0) || 0,
    role: String(vm.role || vm.view_role || '').toUpperCase(),
    state: String(md.state?.type ?? md.state ?? '')
  }
}

async function metadata(sock, ref) {
  need(sock, 'newsletterMetadata')
  const md = ref.type === 'jid' ? await sock.newsletterMetadata('jid', ref.jid) : await sock.newsletterMetadata('invite', ref.code)
  if (!md || !md.id) throw new ChannelError('Channel nahi mila. Check karein link ya ID-.')
  return normalize(md)
}

const isAdminRole = (role) => role === 'OWNER' || role === 'ADMIN'
const link = (invite) => (invite ? `https://whatsapp.com/channel/${invite}` : '')

const getCurrent = () => store.data.current
function setCurrent(c) {
  store.data.current = c
  store.save()
}

// rawText = text baad command. Agar Word pehla hai link/ID Channel, wo toh Destination; agar nahi, istemal karein Channel default (.setch)
async function pickTarget(sock, rawText) {
  const raw = String(rawText || '')
  const m = raw.match(/^\s*(\S+)\s*([\s\S]*)$/)
  if (m && parseRef(m[1])) {
    const ref = parseRef(m[1])
    const md = await metadata(sock, ref)
    return { id: md.id, name: md.name, role: md.role, rest: m[2].trim(), serverId: ref.serverId, md }
  }
  const cur = getCurrent()
  if (!cur) throw new ChannelError('Abhi maujood nahi hai Channel Destination. Set karein pehle ke sath: .setch <link saluran>\n(ya likhein link Channel mein start ye Command)')
  return { id: cur.id, name: cur.name, role: cur.role || '', rest: raw.trim(), serverId: null, md: null }
}

// Bot ho chuka zaroor nahi hai admin? (Role nahi known = koshish karein sirf)
function assertCanPost(t) {
  if (t.role && !isAdminRole(t.role)) throw new ChannelError(`Account bot sirf "${t.role.toLowerCase()}" mein Channel *${t.name}*, nahi hai admin/owner, toh nahi sakta hai memposting.\nJadikan number bot admin Channel, phir repeat karein .setch.`)
}

function explain(err) {
  const m = String((err && (err.message || err)) || 'error nahi known')
  if (err instanceof ChannelError) return m
  if (/not-authorized|forbidden|\b40[13]\b|unauthorized/i.test(m)) return 'Account bot ke paas nahi hai Permission mein Channel ye (zaroori Owner/admin Channel).'
  if (/\b404\b|not-found|item-not-found/i.test(m)) return 'Channel ya Message nahi mila. Check karein link/ID-.'
  if (/time(d)? ?out/i.test(m)) return 'WhatsApp nahi merespons (timeout). Dobara try karein sebentar dobara.'
  return m
}

module.exports = { ChannelError, parseRef, need, normalize, metadata, isAdminRole, link, getCurrent, setCurrent, pickTarget, assertCanPost, explain }
