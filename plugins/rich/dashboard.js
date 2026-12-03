// cr: Abdul MD
// Live Dark-Navy Glassmorphic Bot Dashboard HTML Card
'use strict'
const os = require('os')
const { sendHtml } = require('../../lib/richsend')

function fmtUptime(sec) {
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  return `${d}d ${h}h ${m}m ${s}s`
}

module.exports = {
  name: 'dashboard',
  command: ['dashboard', 'statushtml', 'botui'],
  category: 'rich',
  emoji: '📊',
  desc: 'Abdul MD ka khubsurat live HTML dashboard dekhein',
  usage: '',
  run: async ({ sock, from, msg, plugins, reply }) => {
    try {
      const usedMem = (process.memoryUsage().rss / 1024 / 1024).toFixed(1)
      const totalMem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(1)
      const up = fmtUptime(process.uptime())
      const totalPlugins = Array.isArray(plugins) ? plugins.length : (plugins && plugins.size) || '500+'
      const botname = global.botname || 'Abdul MD'
      const owner = global.ownername || 'Abdul MD'
      const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
      *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
      body{margin:0;padding:12px;background:radial-gradient(circle at top,#0f1b3d,#060b18);color:#e6f1ff;display:flex;justify-content:center;}
      .card{width:100%;max-width:390px;background:rgba(15,25,55,0.85);border:1px solid rgba(56,189,248,0.35);border-radius:20px;padding:18px;box-shadow:0 14px 36px rgba(0,0,0,0.6);}
      .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}
      .name{font-size:20px;font-weight:900;color:#f8fafc;letter-spacing:.5px;}
      .pill{font-size:11px;padding:4px 10px;border-radius:99px;background:rgba(16,185,129,0.18);color:#34d399;border:1px solid rgba(16,185,129,0.4);font-weight:700;}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
      .box{background:rgba(6,11,24,0.7);border:1px solid rgba(56,189,248,0.2);border-radius:14px;padding:12px;}
      .box small{display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;}
      .box b{font-size:16px;color:#38bdf8;}
      .ft{margin-top:14px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;}
      </style></head><body><div class="card">
        <div class="top"><div class="name">✦ ${botname}</div><div class="pill">● ONLINE</div></div>
        <div class="grid">
          <div class="box"><small>⏱️ Uptime</small><b>${up}</b></div>
          <div class="box"><small>💾 RAM Usage</small><b>${usedMem} MB</b></div>
          <div class="box"><small>⚡ Commands</small><b>${totalPlugins}</b></div>
          <div class="box"><small>🖥️ System RAM</small><b>${totalMem} GB</b></div>
        </div>
        <div class="ft"><span>👑 Owner: ${owner}</span><span>Roman Urdu v4</span></div>
      </div></body></html>`
      await sendHtml(sock, from, html, { label: `📊 ${botname} Live Dashboard`, quoted: msg })
    } catch (e) {
      return reply('❌ Dashboard load karne mein masla aa gaya: ' + e.message)
    }
  }
}
