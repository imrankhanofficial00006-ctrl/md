// cr: Abdul MD
// lib/limit.js — pemakaian limit ke liye feature bhaari (owner freely limit)
'use strict'

const { getUser, save } = require("./db.js")

// -> null agar sirf, ya paigham penolakan
function lack(sender, cost, isOwner) {
  if (isOwner || !cost || require("./adapter/owner.js").isPremium(sender)) return null
  const u = getUser(sender)
  return u.limit >= cost ? null : `Limit aap nahi sirf (zaroorat hai ${cost}, Remaining ${u.limit}). Khareedein limit ke sath ${global.prefix || '.'}buylimit.`
}

function spend(sender, cost, isOwner) {
  if (isOwner || !cost || require("./adapter/owner.js").isPremium(sender)) return
  const u = getUser(sender)
  u.limit = Math.max(0, u.limit - cost)
  save()
}

module.exports = { lack, spend }
