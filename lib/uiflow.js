// cr: Abdul MD
// lib/uiflow.js — helper Display naya ke liye .menu aur plugins/ui/*
//
// Pattern Button (ek Button "Tap Here!" -> sheet "Select Menu"):
// [ Channel (link) , Owner (link) , Command (list category) ]
const ui = require('./ui')
const { btn } = require('./interactive')
const { getUser, expNeeded, topUsers } = require('./db')
const { userOf } = require('./utils')
const { catIcon } = require('./menuicons')

const line = '──────────────────────'

// ---------------------------------------------------------------- ROW LIST ("command")
// Badge mein right Row = header ("81 Feature" / "🔥 Populer (65 Feature)")
function categoryRows(order, groups, prefix) {
  const popular = new Set(
    [...order]
      .filter((c) => groups[c].length >= 10)
      .sort((a, b) => groups[b].length - groups[a].length)
      .slice(0, 2)
  )
  return order.map((c) => {
    const n = groups[c].length
    return {
      header: popular.has(c) ? `🔥 Populer (${n} Feature)` : `${n} Feature`,
      title: `${catIcon(c)} ${ui.labelOf(c)}`,
      description: ui.longDescOf(c).slice(0, 72),
      id: `${prefix}menu ${c}`
    }
  })
}

function visualRows(prefix) {
  return [
    { header: 'Visual', title: '🎠 Katalog Category', description: 'Card bergambar jo sakta hai digeser', id: `${prefix}menu Card` },
    { header: 'Visual', title: '🪪 Card Main', description: 'Card player bergambar: level, balance, rank', id: `${prefix}Card` },
    { header: 'Visual', title: '📊 Dashboard', description: 'Status server: CPU, RAM, uptime, aur ping', id: `${prefix}dashboard` },
    { header: 'Visual', title: '🏆 Podium', description: 'Champion level Highest Bot mein ye', id: `${prefix}podium` }
  ]
}

function linkButtons(config) {
  if (!ui.OPTS.urlButtons) return []
  const L = config.links || {}
  const out = []
  if (/^https?:\/\//i.test(L.channel || '')) out.push(btn.url('Channel Official', L.channel))
  if (L.wa) out.push(btn.url('Owner se rabta karein', `https://${L.wa}`))
  return out
}

// ctx: { plugins, isOwner, prefix, config }
// withHome: add karein Row "Beranda" (wapis ke .menu) ke liye Screen is ke ilawa menu bunyadi.
function navButtons(ctx, { withHome = false, listTitle } = {}) {
  const { plugins, isOwner, prefix, config } = ctx
  const { groups, order } = ui.collect(plugins, isOwner)
  const rows = [
    ...(withHome ? [{ header: 'Menu', title: '🏠 Beranda', description: 'Wapis Menu par bunyadi', id: `${prefix}menu` }] : []),
    ...categoryRows(order, groups, prefix),
    ...visualRows(prefix)
  ]
  const links = linkButtons(config)
  const title = listTitle || (links.length ? 'Command' : '📂 DEKHEIN MENU')
  return [...links, btn.list(title, [{ title: 'Chunein MENU', rows }])]
}

// tasveer Card; agar canvas bermasalah, bhejein baghair tasveer (menu Fixed show)
async function safeImage(fn) {
  try {
    return { image: await fn() }
  } catch (err) {
    console.log('[UI] nakaam drawing Card, bhejein baghair tasveer:', err.message)
    return null
  }
}

// Card Profile user (Profile Photo WA, level, balance, rank) -> { image: Buffer } ya null
async function profileCard({ sock, msg, sender, isOwner, config }) {
  const n = userOf(sender)
  const u = getUser(sender)
  if (msg.pushName) u.name = msg.pushName
  const need = expNeeded(u.level)
  const pct = Math.min(100, Math.floor((u.exp / need) * 100))
  const ranking = topUsers('level', 1e9)
  const pos = ranking.findIndex((x) => x.id === n) + 1
  return safeImage(async () =>
    ui.render('card', {
      botName: config.botName,
      name: u.name || ui.maskNumber(n),
      number: ui.maskNumber(n),
      status: isOwner ? 'OWNER' : 'MEMBER',
      level: u.level,
      pct,
      exp: ui.fmt(u.exp),
      expNeed: ui.fmt(need),
      money: ui.rp(u.money),
      bank: ui.rp(u.bank),
      limit: u.limit,
      rank: pos,
      rankTotal: ranking.length,
      avatarBuffer: await ui.avatarOf(sock, sender)
    })
  )
}

module.exports = { categoryRows, visualRows, linkButtons, navButtons, safeImage, profileCard, line }
