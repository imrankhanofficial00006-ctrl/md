// cr: Abdul MD
'use strict'
const referral = require('../../lib/referral.js')
const premx = require('../../lib/premx.js')
const { sendHtml } = require('../../lib/richsend.js')

module.exports = {
  name: 'premhtml',
  command: ['premhtml', 'refhtml'],
  category: 'rich',
  emoji: '💎',
  desc: 'Apna Premium aur Valid/Pending Referral progress HTML card mein dekhein',
  usage: '',
  run: async ({ sock, from, msg, sender, isOwner, reply }) => {
    try {
      const info = referral.getInfo(sender)
      const pStatus = isOwner ? 'OWNER ∞' : info.isPremium ? premx.fmt(info.premLeft) : 'Free User'
      const pct = Math.min(100, Math.round((info.validCount / Math.max(1, info.minRefs)) * 100))
      const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
      *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
      body{margin:0;padding:12px;background:radial-gradient(circle at top,#0f1b3d,#060b18);color:#e6f1ff;display:flex;justify-content:center;}
      .card{width:100%;max-width:390px;background:rgba(15,25,55,0.86);border:1px solid rgba(56,189,248,0.35);border-radius:20px;padding:18px;box-shadow:0 14px 36px rgba(0,0,0,0.6);}
      .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;}
      .ttl{font-size:17px;font-weight:900;color:#38bdf8;}
      .bdg{font-size:11px;padding:4px 10px;border-radius:99px;background:rgba(52,211,153,0.16);color:#34d399;border:1px solid #34d399;font-weight:700;}
      .codebox{background:#050814;border:1px dashed #38bdf8;border-radius:14px;padding:12px;text-align:center;margin-bottom:12px;}
      .codebox small{display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;}
      .codebox b{font-size:22px;letter-spacing:2px;color:#f8fafc;user-select:all;-webkit-user-select:all;}
      .pbar{background:#070d20;border-radius:99px;height:12px;overflow:hidden;border:1px solid rgba(56,189,248,0.28);margin:8px 0 12px;}
      .pfill{height:100%;width:${pct}%;background:linear-gradient(90deg,#0284c7,#34d399);}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
      .box{background:rgba(6,11,24,0.72);border:1px solid rgba(56,189,248,0.2);border-radius:12px;padding:10px;text-align:center;}
      .box small{display:block;font-size:10px;color:#94a3b8;margin-bottom:3px;}
      .box b{font-size:15px;color:#7dd3fc;}
      .note{margin-top:12px;font-size:12px;color:#cbd5e1;background:rgba(6,11,24,0.6);padding:10px 12px;border-radius:12px;line-height:1.5;}
      </style></head><body><div class="card">
        <div class="top"><div class="ttl">💎 ABDUL MD PREMIUM</div><div class="bdg">${pStatus}</div></div>
        <div class="codebox"><small>AAP KA REFERRAL CODE</small><b>${info.code}</b></div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#94a3b8;"><span>Premium Progress</span><b>${info.validCount} / ${info.minRefs} Valid (${pct}%)</b></div>
        <div class="pbar"><div class="pfill"></div></div>
        <div class="grid">
          <div class="box"><small>✅ Valid Refs</small><b>${info.validCount}</b></div>
          <div class="box"><small>⏳ Pending Refs</small><b>${info.pendingCount}</b></div>
          <div class="box"><small>⏱️ Connect Rule</small><b>${info.connectDays} Din</b></div>
          <div class="box"><small>🎁 Reward</small><b>${info.premDays} Din Prem</b></div>
        </div>
        <div class="note">Refer kiya hua user <b>${info.connectDays} din</b> nahi WhatsApp se connected rahega tab valid hoga. <b>${info.minRefs} valid referrals</b> par Premium khud unlock ho jayega!</div>
      </div></body></html>`
      await sendHtml(sock, from, html, { label: '💎 Abdul MD — Referral Progress Card', quoted: msg })
    } catch (e) {
      return reply('❌ Card load karne mein masla aa gaya: ' + e.message)
    }
  }
}
