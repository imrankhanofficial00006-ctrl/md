// cr: Abdul MD
// lib/railway-server.js — 10-Server (50 Slots Each = 500 Total) Pairing Portal + ForceJoin Gate + Owner Menu
'use strict'

const http = require('http')
const fs = require('fs')
const path = require('path')
const config = require('../config.js')
const referral = require('./referral.js')
const subbot = require('./subbot.js')
const pairverify = require('./pairverify.js')
const forcejoin = require('./forcejoin.js')
const botcustom = require('./botcustom.js')
const menuflow = require('./menuflow.js')

const OWNER_MENU_PASSWORD = process.env.OWNER_MENU_PASSWORD || '8408920173'
let started = false

function readBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve) => {
    let data = ''
    let aborted = false
    req.on('data', (c) => {
      data += c
      if (data.length > maxBytes) {
        aborted = true
        req.destroy()
        resolve({ __tooLarge: true })
      }
    })
    req.on('end', () => {
      if (aborted) return
      try { resolve(JSON.parse(data || '{}')) } catch { resolve({}) }
    })
    req.on('error', () => resolve({}))
  })
}

function isAuthed(req, body) {
  const pass = String(req.headers['x-admin-pass'] || body?.password || '').trim()
  return pass === OWNER_MENU_PASSWORD
}

function escHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))
}

function startRailwayServer() {
  if (started) return
  started = true
  const port = parseInt(process.env.PORT || '3000', 10)

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url, `http://localhost:${port}`)
    const pathname = urlObj.pathname
    pairverify.rememberOriginFromReq(req)

    // ---- SHORT VERIFICATION REDIRECT LINK (/v, /v/<phone>, /verify, /s<OWNER_NUMBER>) ----
    const ownerSlug = 's' + pairverify.getOwnerVerifyNumber()
    if (
      pathname === '/v' ||
      pathname === '/verify' ||
      pathname === '/' + ownerSlug ||
      pathname.startsWith('/v/') ||
      pathname.startsWith('/verify/') ||
      pathname.startsWith('/' + ownerSlug + '/')
    ) {
      const parts = pathname.split('/').filter(Boolean)
      const pathPhone = parts.length >= 2 ? parts[1] : ''
      const qPhone = urlObj.searchParams.get('phone') || urlObj.searchParams.get('u') || ''
      const waTarget = pairverify.getWaRedirectUrl(pathPhone || qPhone)
      res.writeHead(302, { Location: waTarget, 'Cache-Control': 'no-store' })
      return res.end()
    }

    // ---- HEALTH CHECK ----
    if (pathname === '/health' || pathname === '/api/health') {
      const fj = forcejoin.getData()
      const servers = subbot.getServerList()
      const totalUsed = servers.reduce((a, s) => a + s.used, 0)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        status: 'ok',
        bot: botcustom.st.data.botname || config.botName,
        mainBot: (global.__mainPairState || {}).status || 'starting',
        uptime: Math.floor(process.uptime()),
        activeSubBots: subbot.activeCount(),
        totalSlotsUsed: totalUsed,
        totalCapacity: subbot.TOTAL_SERVERS * subbot.MAX_SLOTS_PER_SERVER,
        servers,
        forceJoinEnabled: !!fj.enabled,
        channels: fj.channels.length,
        groups: fj.groups.length
      }))
    }

    // ---- LIVE 10-SERVER SLOT & HEALTH LIST ----
    if (pathname === '/api/servers') {
      const servers = subbot.getServerList()
      const totalUsed = servers.reduce((a, s) => a + s.used, 0)
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify({
        ok: true,
        totalServers: subbot.TOTAL_SERVERS,
        slotsPerServer: subbot.MAX_SLOTS_PER_SERVER,
        totalCapacity: subbot.TOTAL_SERVERS * subbot.MAX_SLOTS_PER_SERVER,
        totalUsed,
        servers
      }))
    }

    // ---- FORCE-JOIN PUBLIC GATE DATA ----
    if (pathname === '/api/forcejoin') {
      const fj = forcejoin.getData()
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify({
        ok: true,
        enabled: !!fj.enabled,
        channels: (fj.channels || []).map((c) => ({ url: c.url, jid: c.jid || null })),
        groups: (fj.groups || []).map((g) => ({ url: g.url }))
      }))
    }

    // ---- LIVE MENU BANNER ----
    if (pathname === '/api/banner') {
      const candidates = [
        path.join(__dirname, 'media', 'menu_banner.jpg'),
        path.join(__dirname, '..', 'media', 'thumbnail.jpg')
      ]
      for (const imgPath of candidates) {
        try {
          if (fs.existsSync(imgPath)) {
            const buf = fs.readFileSync(imgPath)
            res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' })
            return res.end(buf)
          }
        } catch {}
      }
      res.writeHead(404)
      return res.end('No banner')
    }

    // ---- LIVE PAIRING STATUS POLLING ----
    if (pathname === '/api/status') {
      const target = String(urlObj.searchParams.get('target') || 'sub').toLowerCase()
      if (target === 'main') {
        const ms = global.__mainPairState || { status: 'starting' }
        res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
        return res.end(JSON.stringify({
          status: ms.status,
          phone: ms.phone || null,
          pairingCode: ms.code || null,
          qrDataUrl: ms.qrDataUrl || null
        }))
      }
      const phone = config.toDigits(urlObj.searchParams.get('phone') || '')
      const st = subbot.getStatus(config.toJid(phone))
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      return res.end(JSON.stringify(st))
    }

    if (pathname === '/api/main-status') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(global.__mainPairState || { status: 'starting' }))
    }

    // ---- OWNER MENU AUTH ----
    if (pathname === '/api/admin/auth' && req.method === 'POST') {
      const body = await readBody(req, 4096)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Ghalat password! Access denied.' }))
      }
      const fj = forcejoin.getData()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ok: true,
        mainBot: global.__mainPairState || { status: 'starting' },
        settings: {
          botname: botcustom.st.data.botname || config.botName,
          ownername: botcustom.st.data.ownername || config.ownerName,
          botdesc: botcustom.st.data.botdesc || '',
          bio: botcustom.st.data.bio || '',
          footer: botcustom.st.data.footer || global.footer || '',
          menuPromo: botcustom.st.data.menuPromo || global.menuPromo || '',
          menuAudio: botcustom.st.data.menuAudio || global.menuAudio || global.music || '',
          menuWithAudio: botcustom.st.data.menuWithAudio !== null ? !!botcustom.st.data.menuWithAudio : (global.menuWithAudio !== false),
          forceJoinEnabled: !!fj.enabled,
          channels: fj.channels.map((c) => c.url),
          groups: fj.groups.map((g) => g.url)
        }
      }))
    }

    // ---- OWNER MENU: MAIN BOT PAIRING (OWNER_NUMBER) ----
    if (pathname === '/api/admin/main/pair' && req.method === 'POST') {
      const body = await readBody(req, 4096)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      }
      const mode = body.mode === 'qr' ? 'qr' : 'code'
      const phone = config.toDigits(body.phone || config.OWNER_NUMBER)
      if (typeof global.__pairMainViaWeb !== 'function') {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Main bot pair handler unavailable' }))
      }
      try {
        const result = await global.__pairMainViaWeb(phone, mode)
        res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify(result))
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: e.message || 'Main bot pairing failed' }))
      }
    }

    // ---- OWNER MENU: FORCEJOIN CHANNEL/GROUP MANAGEMENT ----
    if (pathname === '/api/admin/forcejoin' && req.method === 'POST') {
      const body = await readBody(req, 8192)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized' }))
      }
      const action = String(body.action || '').toLowerCase()
      let result = { ok: false, error: 'Invalid action' }
      if (action === 'add_channel') {
        result = forcejoin.addChannel(body.url)
        if (result.ok && global.sock) {
          const arr = forcejoin.getData().channels
          const last = arr[arr.length - 1]
          forcejoin.resolveChannelJid(global.sock, last).catch(() => {})
        }
      }
      else if (action === 'del_channel') result = forcejoin.delChannel(body.index)
      else if (action === 'add_group') result = forcejoin.addGroup(body.url)
      else if (action === 'del_group') result = forcejoin.delGroup(body.index)
      else if (action === 'toggle') {
        const en = forcejoin.setEnabled(!!body.enabled)
        result = { ok: true, enabled: en }
      }
      const fj = forcejoin.getData()
      res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ...result,
        forceJoinEnabled: !!fj.enabled,
        channels: fj.channels.map((c) => c.url),
        groups: fj.groups.map((g) => g.url)
      }))
    }

    // ---- OWNER MENU SAVE ----
    if (pathname === '/api/admin/save' && req.method === 'POST') {
      const body = await readBody(req, 12 * 1024 * 1024)
      if (body.__tooLarge) {
        res.writeHead(413, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Image size 8MB se kam rakhein.' }))
      }
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized: Ghalat password.' }))
      }

      const applied = []
      const patch = {}
      if (typeof body.botname === 'string' && body.botname.trim()) patch.botname = body.botname.trim()
      if (typeof body.ownername === 'string' && body.ownername.trim()) patch.ownername = body.ownername.trim()
      if (typeof body.botdesc === 'string') patch.botdesc = body.botdesc.trim()
      if (typeof body.bio === 'string') patch.bio = body.bio.trim()
      if (typeof body.footer === 'string') patch.footer = body.footer.trim()
      if (typeof body.menuPromo === 'string') patch.menuPromo = body.menuPromo.trim()

      const prevAudio = botcustom.st.data.menuAudio || ''
      if (typeof body.menuAudio === 'string') {
        const cleanUrl = menuflow.normalizeAudioUrl(body.menuAudio)
        patch.menuAudio = cleanUrl
        if (cleanUrl && /^https?:\/\//i.test(cleanUrl)) {
          try {
            const dl = await menuflow.downloadAudioBuffer(cleanUrl, true)
            applied.push(`Menu Audio Cached (${(dl.buffer.length / 1024).toFixed(0)} KB)`)
          } catch (e) {
            applied.push(`Audio URL warning: ${e.message}`)
          }
        }
      }

      if (typeof body.menuWithAudio === 'boolean') {
        patch.menuWithAudio = body.menuWithAudio
        if (patch.menuAudio && patch.menuAudio !== prevAudio && !body.menuWithAudio) {
          patch.menuWithAudio = true
          applied.push('Menu Audio Auto-ON')
        }
      }

      botcustom.savePatch(patch)

      if (typeof body.bannerBase64 === 'string' && body.bannerBase64.includes('base64,')) {
        try {
          const buf = Buffer.from(body.bannerBase64.split('base64,')[1], 'base64')
          if (buf.length > 500) {
            botcustom.saveBannerBuffer(buf)
            applied.push('Banner updated')
          }
        } catch {}
      }

      const sock = global.mainSock || global.sock
      if (sock) {
        if (patch.botname && typeof sock.updateProfileName === 'function') {
          await sock.updateProfileName(patch.botname).then(() => applied.push('WA Name')).catch(() => {})
        }
        const bioToSet = patch.bio || patch.botdesc
        if (bioToSet && typeof sock.updateProfileStatus === 'function') {
          await sock.updateProfileStatus(bioToSet).then(() => applied.push('WA Bio')).catch(() => {})
        }
        if (typeof body.dpBase64 === 'string' && body.dpBase64.includes('base64,') && sock.user?.id && typeof sock.updateProfilePicture === 'function') {
          try {
            const dpBuf = Buffer.from(body.dpBase64.split('base64,')[1], 'base64')
            if (dpBuf.length > 500) {
              const meJid = config.toJid(sock.user.id)
              await sock.updateProfilePicture(meJid, dpBuf).then(() => applied.push('WA DP')).catch(() => {})
            }
          } catch {}
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ok: true,
        message: 'Bot settings save ho gayin!' + (applied.length ? ' (' + applied.join(', ') + ')' : '')
      }))
    }

    // ---- USER PAIRING ENDPOINT (ALL 10 INDEPENDENT SERVERS + FORCEJOIN GATE + SANITIZED PHONE) ----
    if (pathname === '/api/pair' && req.method === 'POST') {
      const body = await readBody(req, 16384)
      const mode = body.mode === 'qr' ? 'qr' : 'code'
      const refCode = String(body.refCode || '').trim().toUpperCase()
      const serverId = parseInt(body.serverId, 10) || 1
      const fj = forcejoin.getData()

      // Enforce Website Force-Join Channel Gate when enabled & channels are configured
      if (fj.enabled && fj.channels.length > 0 && body.channelConfirmed !== true) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({
          ok: false,
          code: 'CHANNEL_REQUIRED',
          error: 'Pehle official WhatsApp Channel follow karein aur neeche confirmation checkbox tick karein.'
        }))
      }

      let cleanPhone = ''
      if (mode === 'code') {
        const v = config.validatePhone(body.phone)
        if (!v.ok) {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ ok: false, code: v.code, error: v.error }))
        }
        cleanPhone = v.digits
      } else {
        cleanPhone = config.toDigits(body.phone || '')
      }

      const userJid = cleanPhone ? config.toJid(cleanPhone) : `qr_${Date.now()}@s.whatsapp.net`
      if (refCode && cleanPhone) referral.redeem(userJid, refCode)

      try {
        const result = await subbot.startConnect(userJid, cleanPhone, null, { mode, serverId })
        const status = result.ok ? 200 : (result.code === 'SERVER_BUSY' ? 503 : result.code === 'TIMEOUT' ? 504 : 400)
        res.writeHead(status, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify(result))
      } catch (e) {
        console.log(`[API:/api/pair] server=S${serverId} target=${config.maskPhone(cleanPhone)} error=${e?.message || e}`)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, code: 'INTERNAL_ERROR', error: e.message || 'Pairing failed' }))
      }
    }

    // ---- RENDER 3D PAIRING PORTAL HTML ----
    const botname = escHtml(botcustom.st.data.botname || config.botName)
    const ownerNum = escHtml(config.OWNER_NUMBER)
    const upMin = Math.floor(process.uptime() / 60)
    const c = referral.cfg()
    const fj = forcejoin.getData()
    const mainConnected = (global.__mainPairState || {}).status === 'connected'
    const servers = subbot.getServerList()
    const totalUsed = servers.reduce((a, s) => a + s.used, 0)
    const totalCap = subbot.TOTAL_SERVERS * subbot.MAX_SLOTS_PER_SERVER
    const top = referral.leaderboard(5)
    const topHtml = top.length
      ? top.map((u, i) => `<div class="lb-row"><span>#${i + 1} +${escHtml(config.maskPhone(u.id))}</span><b>${u.valid} valid</b></div>`).join('')
      : '<div class="sub">Abhi koi valid referral nahi hua</div>'

    const hasChannelGate = !!(fj.enabled && fj.channels.length > 0)
    const gateChannelsHtml = fj.channels.map((ch, i) => {
      const href = /^https?:\/\//i.test(ch.url) ? escHtml(ch.url) : ''
      return `<div class="gate-ch"><span>📢 Channel ${i + 1}</span>${href ? `<a href="${href}" target="_blank" rel="noopener">Open & Follow ↗</a>` : `<code>${escHtml(ch.url)}</code>`}</div>`
    }).join('')

    const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${botname} — 10-Server Pairing Portal</title><style>
    *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
    body{margin:0;min-height:100vh;background:radial-gradient(circle at top,#0f1b3d,#060b18);color:#e6f1ff;display:flex;align-items:flex-start;justify-content:center;padding:26px 16px 40px;perspective:1400px;overflow-x:hidden;}
    .card{max-width:490px;width:100%;background:rgba(15,25,55,0.92);border:1px solid rgba(56,189,248,0.35);border-radius:22px;padding:24px;box-shadow:0 24px 55px rgba(0,0,0,0.65);position:relative;z-index:1;margin:auto;}
    .top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px;}
    .title{font-size:21px;font-weight:900;color:#f8fafc;text-shadow:0 2px 10px rgba(56,189,248,.45);}
    .top-right{display:flex;align-items:center;gap:6px;}
    .badge{padding:4px 10px;border-radius:99px;font-size:10px;font-weight:700;background:${mainConnected ? 'rgba(16,185,129,0.16)' : 'rgba(250,204,21,0.16)'};color:${mainConnected ? '#34d399' : '#facc15'};border:1px solid ${mainConnected ? 'rgba(16,185,129,0.4)' : 'rgba(250,204,21,0.4)'};}
    .menu-btn{padding:6px 11px;border-radius:10px;border:1px solid rgba(250,204,21,0.45);background:rgba(250,204,21,0.14);color:#fde047;font-size:11px;font-weight:800;cursor:pointer;}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;}
    .box{background:rgba(6,11,24,0.75);border:1px solid rgba(56,189,248,0.22);border-radius:12px;padding:10px;text-align:center;}
    .box small{display:block;font-size:10px;color:#94a3b8;} .box b{font-size:13px;color:#38bdf8;}
    .srv-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin-bottom:12px;}
    .srv-btn{padding:9px 10px;border-radius:11px;border:1px solid rgba(56,189,248,0.25);background:rgba(6,11,24,0.78);color:#e2e8f0;text-align:left;cursor:pointer;transition:all .15s;}
    .srv-btn.active{border-color:#38bdf8;background:rgba(2,132,199,0.32);box-shadow:0 0 12px rgba(56,189,248,0.25);}
    .srv-btn.full{opacity:.55;border-color:rgba(239,68,68,0.45);}
    .srv-top{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;}
    .srv-sub{font-size:11px;margin-top:3px;display:flex;justify-content:space-between;}
    .bar{height:4px;border-radius:99px;background:rgba(255,255,255,0.08);margin-top:5px;overflow:hidden;}
    .bar > i{display:block;height:100%;border-radius:99px;}
    .gate{margin:10px 0 12px;padding:12px;border-radius:13px;background:rgba(14,165,233,0.1);border:1px solid rgba(56,189,248,0.4);}
    .gate-title{font-size:12px;font-weight:800;color:#7dd3fc;margin-bottom:6px;}
    .gate-ch{display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(6,11,24,0.7);border-radius:8px;margin-top:5px;font-size:12px;}
    .gate-ch a{color:#34d399;font-weight:800;text-decoration:none;padding:3px 9px;border-radius:7px;background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.35);}
    .tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;}
    .tab{padding:10px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:rgba(6,11,24,0.7);color:#94a3b8;font-weight:700;font-size:13px;cursor:pointer;}
    .tab.active{background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border-color:transparent;}
    label{display:block;font-size:11px;color:#94a3b8;margin:10px 0 4px;font-weight:600;}
    input,textarea{width:100%;padding:10px 12px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:#070d20;color:#fff;font-size:13px;outline:none;}
    textarea{min-height:60px;resize:vertical;}
    .btn{width:100%;margin-top:14px;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:800;font-size:14px;cursor:pointer;}
    .btn:disabled{opacity:.55;cursor:not-allowed;}
    .btn-gold{background:linear-gradient(135deg,#d97706,#f59e0b);color:#0b0e14;}
    .btn-green{background:linear-gradient(135deg,#059669,#10b981);color:#fff;}
    .btn-sm{padding:7px 10px;border:none;border-radius:9px;background:#0284c7;color:#fff;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;}
    .flex-row{display:flex;gap:6px;align-items:center;}
    .fj-item{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;padding:5px 8px;background:rgba(255,255,255,0.04);border-radius:8px;margin-top:4px;word-break:break-all;}
    .fj-del{background:rgba(239,68,68,0.2);color:#f87171;border:none;border-radius:6px;padding:3px 7px;cursor:pointer;font-size:10px;font-weight:700;}
    .out{margin-top:14px;padding:14px;border-radius:14px;background:#050814;border:1px dashed #38bdf8;text-align:center;display:none;}
    .out b{font-size:30px;letter-spacing:4px;color:#34d399;display:block;user-select:all;-webkit-user-select:all;margin:4px 0;}
    .out img{max-width:220px;border-radius:12px;background:#fff;padding:6px;margin:8px auto;display:none;}
    .lb{margin-top:16px;background:rgba(6,11,24,0.65);border-radius:14px;padding:12px;}
    .lb h4{margin:0 0 8px;font-size:12px;color:#7dd3fc;}
    .lb-row{display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);}
    .sub{font-size:12px;color:#94a3b8;text-align:center;margin-top:8px;line-height:1.45;}
    .panel{display:none;margin-bottom:14px;padding:14px;border-radius:14px;background:rgba(6,11,24,0.96);border:1px solid rgba(250,204,21,0.4);}
    .preview{width:100%;max-height:140px;object-fit:cover;border-radius:10px;border:1px solid rgba(56,189,248,0.3);margin-top:6px;background:#050814;}
    .row-chk{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:#cbd5e1;cursor:pointer;}
    .row-chk input{width:auto;margin:0;}
    .divider{border-top:1px solid rgba(56,189,248,0.2);margin:14px 0 8px;padding-top:10px;}
    .owner-foot{margin-top:16px;padding-top:12px;border-top:1px solid rgba(56,189,248,0.18);text-align:center;font-size:11px;color:#94a3b8;}
    .owner-foot a{color:#38bdf8;text-decoration:none;font-weight:700;}
    .adm-out{margin-top:8px;padding:10px;border-radius:10px;background:#070d20;border:1px solid rgba(56,189,248,0.3);text-align:center;display:none;}
    .adm-out b{font-size:22px;color:#34d399;letter-spacing:3px;display:block;user-select:all;}
    .adm-out img{max-width:190px;background:#fff;padding:5px;border-radius:10px;margin:6px auto;display:none;}
    </style></head><body><div class="card">
      <div class="top">
        <div class="title">✦ ${botname}</div>
        <div class="top-right">
          <div class="badge">${mainConnected ? '● ONLINE' : '🟡 PORTAL LIVE'}</div>
          <button class="menu-btn" onclick="toggleAdminGate()">⚙️ Menu</button>
        </div>
      </div>

      <!-- PASSWORD-LOCKED OWNER MENU (Main Bot Pairing + Settings + ForceJoin) -->
      <div class="panel" id="adminGate">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <div style="font-size:13px;font-weight:800;color:#fde047;">🔐 Owner Control Panel</div>
          <button onclick="toggleAdminGate()" style="background:none;border:none;color:#94a3b8;font-size:14px;cursor:pointer;">✕</button>
        </div>
        <div id="passBox">
          <label>Owner Menu Password</label>
          <input type="password" id="adminPass" placeholder="Password likhein..." onkeydown="if(event.key==='Enter')unlockAdmin()">
          <button class="btn btn-gold" onclick="unlockAdmin()">🔓 Unlock Owner Menu</button>
          <div class="sub" id="authErr" style="color:#f87171;"></div>
        </div>
        <div id="adminForm" style="display:none;">
          <!-- Main Bot Owner Login -->
          <div style="padding:10px;border-radius:10px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.35);margin-bottom:10px;">
            <div style="font-size:12px;font-weight:800;color:#7dd3fc;">🤖 Main Bot Session (Owner: +${ownerNum})</div>
            <div class="sub" id="mainStat" style="text-align:left;margin:4px 0 8px;">Status: ${mainConnected ? '🟢 Connected' : '🟡 Not paired'}</div>
            <div class="flex-row">
              <button class="btn-sm" style="flex:1;" onclick="pairMain('code')">🔐 Pair Main Code</button>
              <button class="btn-sm" style="background:#2563eb;flex:1;" onclick="pairMain('qr')">📱 Main QR</button>
            </div>
            <div class="adm-out" id="mainOut">
              <b id="mainCode"></b>
              <img id="mainQr" alt="Main QR">
              <div class="sub" id="mainMsg"></div>
            </div>
          </div>

          <div class="divider">
            <img id="curBanner" class="preview" src="/api/banner" alt="Bot Banner">
            <label>🖼️ Upload Bot Menu Banner (JPG/PNG)</label>
            <input type="file" id="fBanner" accept="image/*">
            <label>👤 Upload Bot Profile DP (Optional)</label>
            <input type="file" id="fDp" accept="image/*">
            <label>🤖 Bot Name</label>
            <input id="sBotName" placeholder="Abdul MD">
            <label>👑 Owner Name</label>
            <input id="sOwnerName" placeholder="Abdul MD">
            <label>📝 Bot Description</label>
            <textarea id="sDesc" placeholder="Bot ki description likhein..."></textarea>
            <label>💬 Bot WhatsApp Bio / About</label>
            <input id="sBio" placeholder="Bot bio / status...">
            <label>🔖 Menu Footer</label>
            <input id="sFooter" placeholder="© Abdul MD">
            <label>📢 Menu Promo Line</label>
            <input id="sPromo" placeholder="Promo text...">
            <label>🎵 Menu Music URL (Direct MP3)</label>
            <input id="sMusic" placeholder="https://qu.ax/xxxxxx.mp3">
            <label class="row-chk"><input type="checkbox" id="sAudioOn"> 🎵 Menu ke sath MP3 Song bhejein</label>
            <button class="btn btn-gold" id="saveBtn" onclick="saveSettings()">💾 Save & Apply Bot Settings</button>
            <div class="sub" id="saveMsg"></div>
          </div>

          <div class="divider">
            <div style="font-size:12px;font-weight:800;color:#7dd3fc;">📢 ForceJoin Channels & Groups (Site Gate + Auto-Follow)</div>
            <label class="row-chk"><input type="checkbox" id="fjEnChk" onchange="fjAction('toggle', this.checked)"> Enable ForceJoin Gate & Auto-Follow</label>
            <label>Channel Link ya @newsletter JID Add Karein</label>
            <div class="flex-row">
              <input id="fjChIn" placeholder="https://whatsapp.com/channel/...">
              <button class="btn-sm" onclick="fjAction('add_channel', document.getElementById('fjChIn').value)">+ Add</button>
            </div>
            <div id="fjChList"></div>

            <label>Group Invite Link Add Karein</label>
            <div class="flex-row">
              <input id="fjGcIn" placeholder="https://chat.whatsapp.com/...">
              <button class="btn-sm" onclick="fjAction('add_group', document.getElementById('fjGcIn').value)">+ Add</button>
            </div>
            <div id="fjGcList"></div>
            <div class="sub" id="fjMsg"></div>
          </div>
        </div>
      </div>

      <div class="grid">
        <div class="box"><small>⏱️ Uptime</small><b>${upMin}m</b></div>
        <div class="box"><small>🖥️ Connected</small><b id="totSlots">${totalUsed}/${totalCap}</b></div>
        <div class="box"><small>🤖 Main Bot</small><b style="color:${mainConnected ? '#34d399' : '#facc15'}">${mainConnected ? 'ONLINE' : 'OFFLINE'}</b></div>
      </div>

      <label>🖥️ Pairing Server Chunein (10 Independent Servers × 50 Slots = 500 Total)</label>
      <div class="srv-grid" id="srvGrid"></div>

      ${hasChannelGate ? `
      <div class="gate" id="fjGateBox">
        <div class="gate-title">📢 Step 1: Official WhatsApp Channel Follow Karein (Required)</div>
        ${gateChannelsHtml}
        <label class="row-chk" style="margin-top:8px;color:#e2e8f0;font-weight:700;">
          <input type="checkbox" id="fjConfirm"> ✅ Maine upar diya gaya channel follow kar liya hai (pairing par auto-follow bhi hoga)
        </label>
      </div>` : ''}

      <div class="tabs">
        <button class="tab active" id="t-code" onclick="setMode('code')">🔐 Link with Code</button>
        <button class="tab" id="t-qr" onclick="setMode('qr')">📱 Scan QR Code</button>
      </div>
      <label>WhatsApp Number (Country Code ke sath — spaces/+ auto-clean ho jate hain)</label>
      <input id="ph" placeholder="923XXXXXXXXX">
      <label>Referral Code (Optional — e.g. ABDUL-1A2B3C)</label>
      <input id="rf" placeholder="ABDUL-XXXXXX">
      <button class="btn" id="go" onclick="pair()">🔐 Pairing Code Banayein (Server 1)</button>
      <div class="out" id="out">
        <div id="olbl" style="font-size:11px;color:#94a3b8;margin-bottom:4px;">AAP KA PAIRING CODE</div>
        <b id="code"></b>
        <img id="qrimg" alt="QR Code">
        <div class="sub" id="msg"></div>
        <a id="vbtn" href="/s${ownerNum}" target="_blank" rel="noopener" style="display:none;margin-top:10px;padding:11px 14px;border-radius:11px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-weight:800;font-size:13px;text-decoration:none;text-align:center;">✅ Verify Your Number (+${ownerNum})</a>
      </div>
      <div class="lb"><h4>🏆 Top Valid Referrers (${c.minRefs} Valid = Premium)</h4>${topHtml}</div>
      <div class="owner-foot">
        ✦ <b>${botname}</b> • Official Owner: <a href="https://wa.me/${ownerNum}" target="_blank" rel="noopener">+${ownerNum} (WhatsApp)</a>
      </div>
    </div><script>
    let mode='code', pollTimer=null, savedPass='', selectedServer=1;
    const hasChannelGate = ${hasChannelGate ? 'true' : 'false'};

    async function loadServers(){
      try{
        const r=await fetch('/api/servers');
        const d=await r.json();
        if(!d.ok) return;
        const tot=document.getElementById('totSlots');
        if(tot) tot.textContent=d.totalUsed+'/'+d.totalCapacity;
        const list=d.servers||[];
        const cur=list.find(s=>s.id===selectedServer);
        if(cur && (cur.full || !cur.healthy)){
          const open=list.find(s=>!s.full && s.healthy) || list.find(s=>!s.full);
          if(open) selectedServer=open.id;
        }
        const g=document.getElementById('srvGrid');
        g.innerHTML=list.map(s=>{
          const act=s.id===selectedServer;
          const pct=Math.min(100,Math.round((s.used/s.max)*100));
          const clr=s.full?'#ef4444':!s.healthy?'#f59e0b':s.used>=40?'#f59e0b':'#34d399';
          const status=s.full?'FULL':!s.healthy?'BUSY':s.used>=40?'HIGH':'OPEN';
          return '<button type="button" class="srv-btn'+(act?' active':'')+(s.full?' full':'')+'" onclick="pickServer('+s.id+')">'+
            '<div class="srv-top"><span>🖥️ '+s.name+(act?' ✓':'')+'</span><span style="color:'+clr+';font-size:10px;">● '+status+'</span></div>'+
            '<div class="srv-sub"><span>Connected</span><b style="color:'+clr+'">'+s.used+' / '+s.max+'</b></div>'+
            '<div class="bar"><i style="width:'+pct+'%;background:'+clr+';"></i></div>'+
          '</button>';
        }).join('');
        updatePairBtn();
      }catch{}
    }
    function pickServer(id){ selectedServer=id; loadServers(); }
    function updatePairBtn(){
      const b=document.getElementById('go');
      if(!b.disabled){
        b.textContent=mode==='code'
          ? '🔐 Pairing Code Banayein (Server '+selectedServer+')'
          : '📱 QR Code Banayein (Server '+selectedServer+')';
      }
    }
    loadServers();
    setInterval(loadServers, 10000);

    function toggleAdminGate(){
      const p=document.getElementById('adminGate');
      p.style.display = p.style.display==='block' ? 'none' : 'block';
    }
    function renderFjLists(channels, groups){
      const chEl=document.getElementById('fjChList');
      const gcEl=document.getElementById('fjGcList');
      chEl.innerHTML=(channels||[]).length
        ? channels.map((u,i)=>'<div class="fj-item"><span>'+(i+1)+'. '+u+'</span><button class="fj-del" onclick="fjAction(\\'del_channel\\','+(i+1)+')">Del</button></div>').join('')
        : '<div class="sub" style="margin:4px 0;">Koi channel add nahi hai</div>';
      gcEl.innerHTML=(groups||[]).length
        ? groups.map((u,i)=>'<div class="fj-item"><span>'+(i+1)+'. '+u+'</span><button class="fj-del" onclick="fjAction(\\'del_group\\','+(i+1)+')">Del</button></div>').join('')
        : '<div class="sub" style="margin:4px 0;">Koi group add nahi hai</div>';
    }
    async function fjAction(action, val){
      const m=document.getElementById('fjMsg'); m.textContent='⏳ Updating...';
      try{
        const body={ password:savedPass, action };
        if(action==='toggle') body.enabled=!!val;
        else if(action.startsWith('add_')) body.url=val;
        else body.index=val;
        const r=await fetch('/api/admin/forcejoin',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify(body)});
        const d=await r.json();
        m.style.color=d.ok?'#34d399':'#f87171';
        m.textContent=d.ok?'✅ Updated!':('❌ '+(d.error||'Failed'));
        if(d.channels) renderFjLists(d.channels, d.groups);
        if(d.ok && action==='add_channel') document.getElementById('fjChIn').value='';
        if(d.ok && action==='add_group') document.getElementById('fjGcIn').value='';
      }catch(e){ m.style.color='#f87171'; m.textContent='❌ '+e.message; }
    }
    async function unlockAdmin(){
      const pass=document.getElementById('adminPass').value.trim();
      const err=document.getElementById('authErr'); err.textContent='';
      try{
        const r=await fetch('/api/admin/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pass})});
        const d=await r.json();
        if(!d.ok){ err.textContent=d.error||'Ghalat password!'; return; }
        savedPass=pass;
        document.getElementById('passBox').style.display='none';
        document.getElementById('adminForm').style.display='block';
        const s=d.settings||{};
        document.getElementById('sBotName').value=s.botname||'';
        document.getElementById('sOwnerName').value=s.ownername||'';
        document.getElementById('sDesc').value=s.botdesc||'';
        document.getElementById('sBio').value=s.bio||'';
        document.getElementById('sFooter').value=s.footer||'';
        document.getElementById('sPromo').value=s.menuPromo||'';
        document.getElementById('sMusic').value=s.menuAudio||'';
        document.getElementById('sAudioOn').checked=!!s.menuWithAudio;
        document.getElementById('fjEnChk').checked=!!s.forceJoinEnabled;
        renderFjLists(s.channels, s.groups);
      }catch(e){ err.textContent='Error: '+e.message; }
    }
    async function pairMain(m){
      const out=document.getElementById('mainOut'), cd=document.getElementById('mainCode'), qr=document.getElementById('mainQr'), msg=document.getElementById('mainMsg');
      out.style.display='block'; cd.textContent='⏳'; qr.style.display='none'; msg.textContent='Main Bot session start ho raha hai...';
      try{
        const r=await fetch('/api/admin/main/pair',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify({password:savedPass,mode:m})});
        const d=await r.json();
        if(d.ok){
          if(d.alreadyLinked){ cd.textContent='✅ CONNECTED'; msg.textContent='Main Bot pehle se connected hai!'; }
          else if(d.mode==='qr' && d.qrDataUrl){ cd.textContent=''; qr.src=d.qrDataUrl; qr.style.display='block'; msg.textContent='Owner WhatsApp (+${ownerNum}) se QR scan karein!'; }
          else if(d.pairingCode){ cd.textContent=d.pairingCode.replace(/(.{4})(.{4})/,'$1-$2'); msg.textContent='Owner WhatsApp (+${ownerNum}) -> Linked Devices -> Link with phone number mein code daalein!'; }
        } else { cd.textContent='❌'; msg.textContent=d.error||'Failed'; }
      }catch(e){ cd.textContent='❌'; msg.textContent=e.message; }
    }
    function fileToB64(input){
      return new Promise((res)=>{
        const f=input.files&&input.files[0]; if(!f) return res('');
        const fr=new FileReader(); fr.onload=()=>res(fr.result||''); fr.onerror=()=>res(''); fr.readAsDataURL(f);
      });
    }
    async function saveSettings(){
      const btn=document.getElementById('saveBtn'), msg=document.getElementById('saveMsg');
      btn.disabled=true; btn.textContent='⏳ Saving...'; msg.textContent='';
      const bannerBase64=await fileToB64(document.getElementById('fBanner'));
      const dpBase64=await fileToB64(document.getElementById('fDp'));
      const payload={
        password:savedPass,
        botname:document.getElementById('sBotName').value,
        ownername:document.getElementById('sOwnerName').value,
        botdesc:document.getElementById('sDesc').value,
        bio:document.getElementById('sBio').value,
        footer:document.getElementById('sFooter').value,
        menuPromo:document.getElementById('sPromo').value,
        menuAudio:document.getElementById('sMusic').value,
        menuWithAudio:document.getElementById('sAudioOn').checked,
        bannerBase64, dpBase64
      };
      try{
        const r=await fetch('/api/admin/save',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify(payload)});
        const d=await r.json();
        msg.style.color=d.ok?'#34d399':'#f87171';
        msg.textContent=d.ok?('✅ '+d.message):('❌ '+(d.error||'Save failed'));
        if(d.ok && bannerBase64){
          document.getElementById('curBanner').src='/api/banner?t='+Date.now();
          document.getElementById('fBanner').value='';
        }
        if(d.ok && dpBase64) document.getElementById('fDp').value='';
      }catch(e){ msg.style.color='#f87171'; msg.textContent='❌ '+e.message; }
      btn.disabled=false; btn.textContent='💾 Save & Apply Bot Settings';
    }
    function setMode(m){
      mode=m;
      document.getElementById('t-code').className='tab'+(m==='code'?' active':'');
      document.getElementById('t-qr').className='tab'+(m==='qr'?' active':'');
      updatePairBtn();
    }
    async function pollStatus(target, phone){
      clearTimeout(pollTimer);
      try{
        const r=await fetch('/api/status?target='+encodeURIComponent(target)+'&phone='+encodeURIComponent(phone));
        const s=await r.json();
        const m=document.getElementById('msg'), q=document.getElementById('qrimg'), c=document.getElementById('code'), vb=document.getElementById('vbtn');
        if(s.status==='connected'){
          q.style.display='none';
          if(s.verified===false){
            c.textContent='🔐 VERIFY NUMBER'; c.style.display='block';
            m.textContent='Bot Server '+(s.serverId||selectedServer)+' par connect ho gaya hai! Use karne se pehle neeche button par click kar ke VERIFY message bhejein — foren reply milte hi bot unlock ho jayega.';
            if(vb){ vb.href=s.verifyUrl||('/s${ownerNum}/'+encodeURIComponent(s.phone||phone||'')); vb.style.display='block'; }
            loadServers();
            pollTimer=setTimeout(()=>pollStatus(target, s.phone||phone),3000);
            return;
          }
          c.textContent='✅ CONNECTED & VERIFIED!'; c.style.display='block';
          if(vb) vb.style.display='none';
          m.textContent='Mubarak ho! Number verified hai aur Full Bot Server '+(s.serverId||selectedServer)+' par active ho gaya hai — WhatsApp par .menu bhej kar test karein!';
          loadServers();
          return;
        }
        if(s.status==='logging_in'){
          m.textContent='🔄 Logging in... 5-10 second intezar karein, auto-connect ho raha hai!';
        } else if(mode==='qr' && s.qrDataUrl){
          q.src=s.qrDataUrl; q.style.display='block';
        }
        if(s.status!=='idle') pollTimer=setTimeout(()=>pollStatus(target, phone),2500);
      }catch{}
    }
    async function pair(){
      clearTimeout(pollTimer);
      const b=document.getElementById('go'), o=document.getElementById('out'), c=document.getElementById('code'), q=document.getElementById('qrimg'), m=document.getElementById('msg'), l=document.getElementById('olbl');
      const rawPhone=document.getElementById('ph').value;
      const cleanPhone=rawPhone.replace(/\\D/g,'');
      const channelConfirmed=!hasChannelGate || !!document.getElementById('fjConfirm')?.checked;

      if(hasChannelGate && !channelConfirmed){
        o.style.display='block'; l.textContent='CHANNEL REQUIRED'; c.textContent='📢'; c.style.display='block'; q.style.display='none';
        m.textContent='Pehle upar diya gaya official WhatsApp Channel follow karein aur confirmation box tick karein.';
        return;
      }
      if(mode==='code' && (cleanPhone.length<10 || cleanPhone.length>15)){
        o.style.display='block'; l.textContent='INVALID NUMBER'; c.textContent='❌'; c.style.display='block'; q.style.display='none';
        m.textContent='Sahi WhatsApp number daalein (10-15 digits, country code ke sath).';
        return;
      }

      b.disabled=true; b.textContent=mode==='code'?'⏳ Server '+selectedServer+' par code ban raha hai...':'⏳ Server '+selectedServer+' par QR ban raha hai...';
      try{
        const r=await fetch('/api/pair',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            mode,
            phone: rawPhone,
            serverId: selectedServer,
            refCode: document.getElementById('rf').value,
            channelConfirmed
          })
        });
        const d=await r.json(); const vb=document.getElementById('vbtn'); if(vb) vb.style.display='none'; o.style.display='block'; c.style.display='none'; q.style.display='none';
        if(d.ok){
          const assigned = d.assignedServerId || d.serverId || selectedServer;
          const reassignNote = d.reassigned ? (' (Auto-assigned to Server '+assigned+')') : '';
          if(d.alreadyLinked){
            l.textContent='SERVER '+assigned;
            if(d.verified===false){
              c.textContent='🔐 VERIFY NUMBER'; c.style.display='block';
              m.textContent='Bot connected hai! Use karne se pehle neeche button par click kar ke VERIFY message bhejein.';
              if(vb){ vb.href=d.verifyUrl||('/s${ownerNum}/'+encodeURIComponent(d.phone||cleanPhone||'')); vb.style.display='block'; }
              pollStatus('sub', d.phone || cleanPhone);
            } else {
              c.textContent='✅ CONNECTED & VERIFIED!'; c.style.display='block';
              m.textContent='Bot pehle se connected aur verified hai — .menu bhej kar test karein!';
            }
          } else if(d.mode==='qr' && d.qrDataUrl){
            l.textContent='SCAN QR CODE — SERVER '+assigned+reassignNote; q.src=d.qrDataUrl; q.style.display='block';
            m.textContent='WhatsApp -> Linked Devices -> Link a Device se scan karein!';
            pollStatus('sub', d.phone || cleanPhone);
          } else if(d.pairingCode){
            l.textContent='PAIRING CODE — SERVER '+assigned+reassignNote+' (TAP TO COPY)';
            c.textContent=d.pairingCode.replace(/(.{4})(.{4})/,'$1-$2'); c.style.display='block';
            m.textContent = '🔑 Code screen par ready hai! WhatsApp -> Linked Devices -> Link with phone number mein ye code enter karein.';
            pollStatus('sub', d.phone || cleanPhone);
          }
          loadServers();
        } else {
          l.textContent='ERROR ('+(d.code||'FAILED')+')'; c.textContent='❌'; c.style.display='block';
          m.textContent=d.error||'Masla aa gaya, dobara try karein.';
        }
      }catch(e){
        o.style.display='block'; l.textContent='NETWORK ERROR'; c.textContent='❌'; c.style.display='block';
        m.textContent='Server se rabta nahi ho saka: '+e.message;
      }
      b.disabled=false; updatePairBtn();
    }
    </script></body></html>`

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(html)
  })

  server.listen(port, '0.0.0.0', () => {
    console.log(`[RAILWAY] ${config.botName} 10-Server Pairing Portal live on port ${port}`)
  })
  server.on('error', (err) => console.log('[RAILWAY] Server warning:', err.message))
}

module.exports = { startRailwayServer }
