// cr: Abdul MD
'use strict'
const ref = require('../../lib/referral.js')
const premx = require('../../lib/premx.js')
const { sendHtml } = require('../../lib/richsend.js')

module.exports = {
  name: 'vipcard',
  command: ['vipcard', 'premcard'],
  category: 'premium',
  emoji: '💳',
  desc: 'Exclusive VIP Member Dark-Navy Glassmorphic HTML Card',
  usage: '',
  run: async ({ sock, from, msg, sender, isOwner, prefix, reply }) => {
    const ref = require('../../lib/referral.js')
    const isPrem = isOwner || ref.getInfo(sender).isPremium
    if (!isPrem) {
      const info = ref.getInfo(sender)
      return reply([
        '╭───「 💎 *SIRF PREMIUM USERS KE LIYE* 」───╮',
        '│ Ye khas feature sirf *Abdul MD Premium* users ke liye hai!',
        `│ 📊 Aap ke Valid Referrals: *${info.validCount} / ${info.minRefs}*`,
        `│ 🎁 *${info.minRefs} doston* ko refer karein (2 din connected) aur Free Premium unlock karein!`,
        `│ ▸ Apna code: *${prefix || '.'}ref*`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    }
    const info = ref.getInfo(sender)
    const nm = (msg?.pushName || 'VIP Member').replace(/</g, '')
    const left = isOwner ? 'UNLIMITED ∞' : premx.fmt(info.premLeft)
    const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
    *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
    body{margin:0;padding:14px;background:radial-gradient(circle at top,#1e1b4b,#060b18);color:#f8fafc;display:flex;justify-content:center;}
    .vip{width:100%;max-width:390px;background:linear-gradient(135deg,rgba(15,23,42,0.94),rgba(30,41,59,0.9));border:2px solid #facc15;border-radius:22px;padding:20px;box-shadow:0 16px 40px rgba(0,0,0,0.65);}
    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}
    .tag{font-size:11px;padding:4px 12px;border-radius:99px;background:rgba(250,204,21,0.18);color:#facc15;border:1px solid #facc15;font-weight:800;}
    .nm{font-size:22px;font-weight:900;color:#fff;margin:4px 0 12px;}
    .row{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
    .box{background:rgba(6,11,24,0.75);border:1px solid rgba(250,204,21,0.3);border-radius:12px;padding:10px;text-align:center;}
    .box small{display:block;font-size:10px;color:#94a3b8;} .box b{font-size:15px;color:#facc15;}
    .ft{margin-top:14px;font-size:11px;color:#cbd5e1;text-align:center;}
    </style></head><body><div class="vip">
      <div class="top"><span style="font-weight:900;color:#38bdf8;">✦ ABDUL MD</span><span class="tag">👑 VIP MEMBER</span></div>
      <div class="nm">${nm}</div>
      <div class="row">
        <div class="box"><small>💎 Premium Time</small><b>${left}</b></div>
        <div class="box"><small>✅ Valid Referrals</small><b>${info.validCount}</b></div>
      </div>
      <div class="ft">Code: <b>${info.code}</b> • All VIP Commands Unlocked ✨</div>
    </div></body></html>`
    await sendHtml(sock, from, html, { label: '💳 Abdul MD — VIP Member Card', quoted: msg })
  }
}
