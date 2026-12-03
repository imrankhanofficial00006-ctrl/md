// cr: Abdul MD
const { dioRun, dioRegister } = require('../../lib/hitoshi-compat.cjs')
const { oneCommand } = require('../../lib/hitoshi-compat.cjs')

// ───────── logika feature (pehle wala mein lib/) ─────────
const libs = {
    "htmlcard": (module, exports, require) => {
// Sender Card HTML (rich response) ke liye Hitoshi.
// Card statis: sab data ditanam mein HTML, baghair fetch (sandbox WA memblokir network).
const DEFAULT_BOT_JID = "867051314767696@bot"
const KAPABILITAS = [34, 58, 29, 1, 67, 60, 55, 8]
const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("")
const randomResponseId = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`

function buildRichHtmlPayload(html, title = "Card", opts = {}) {
  // opts.quoted = object paigham (m) jo chahte hain mein-reply: kutipannya show mein mein Card, jaise Reply normal
  const q = require('./dquote').quoteOf(opts.quoted), qCtx = q && q.message ? { stanzaId: q.key.id, participant: q.key.participant || q.sender, remoteJid: q.chat, quotedMessage: q.message } : {}
  return {
    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: { capabilityMetadata: { capabilities: KAPABILITAS } } },
    botForwardedMessage: { message: { richResponseMessage: {
      messageType: 1,
      submessages: [{ messageType: 2, messageText: title }],
      unifiedResponse: { data: Buffer.from(JSON.stringify({
        response_id: randomResponseId(),
        sections: [{ view_model: { primitive: { __typename: "GenAIaeacdsnwHtmlPrimitive", payload: html, trusted_sources: [] }, __typename: "GenAISingleLayoutViewModel" } }],
      })).toString("base64") },
      contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: DEFAULT_BOT_JID }, forwardOrigin: 4, ...qCtx },
    } } },
  }
}

async function sendHtmlCard(sock, m, html, title, emoji = "✨", opts = {}) {
  try {
    await sock.relayMessage(m.chat, buildRichHtmlPayload(html, title, opts), {})
    try { await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }) } catch {}
    return true
  } catch (err) {
    console.error(`[HTMLCARD:${title}] nakaam bhejein:`, err.message)
    await sock.sendMessage(m.chat, { text: "❌ Card nakaam bheja gaya. Feature ye zaroorat hai WhatsApp Latest Version." }, { quoted: m })
    return false
  }
}

const safeJson = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028|\u2029/g, "")
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

const BASE_CSS = String.raw`
:root{--bg:#0f1115;--card:#181b22;--card2:#20242d;--ink:#fff;--soft:#a3aab8;--line:#2b303b;--acc:#22c55e;--acc2:#16a34a;--warn:#f59e0b;--red:#ef4444;--blue:#3b82f6;--sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
html,body{background:transparent;color:var(--ink);font-family:var(--sys);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
.stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;}
.app{width:100%;max-width:380px;border-radius:16px;overflow:hidden;position:relative;background:linear-gradient(180deg,#232733 0%,#171a21 30%,var(--bg) 70%);box-shadow:0 18px 40px rgba(0,0,0,.55);padding:14px 12px 16px;}
.top{display:flex;align-items:center;gap:9px;margin-bottom:12px;}
.logo{width:30px;height:30px;border-radius:9px;background:var(--acc);flex:none;display:flex;align-items:center;justify-content:center;font-size:16px;}
.meta{min-width:0;flex:1;}
.title{font-size:14px;font-weight:800;}
.sub{font-size:10.5px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;scrollbar-width:none;}
.chips::-webkit-scrollbar{display:none;}
.chip{flex:none;border:1px solid var(--line);background:var(--card);color:var(--soft);border-radius:20px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;}
.chip.on{background:var(--acc);border-color:var(--acc);color:#04130a;}
.btn{border:0;border-radius:10px;padding:10px 12px;font-size:13px;font-weight:800;cursor:pointer;background:var(--acc);color:#04130a;}
.btn.alt{background:var(--card2);color:var(--ink);border:1px solid var(--line);}
.btn.red{background:var(--red);color:#fff;}
.inp{width:100%;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;color:var(--ink);font-size:14px;outline:none;font-family:var(--sys);}
.inp:focus{border-color:var(--acc);}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;}
.row{display:flex;gap:8px;align-items:center;}
.muted{color:var(--soft);font-size:11px;}
.hide{display:none!important;}
`;

module.exports = { buildRichHtmlPayload, sendHtmlCard, safeJson, escapeHtml, BASE_CSS }
    },
    "dquote": (module, exports, require) => {
// kutipan ke liye Card HTML: istemal karein paigham user kya maujoodgi (header Fake bisnis nahi istemal hota hai)
const quoteOf = (q) => { try { return q && q.key && q.message && q.chat ? q : null } catch { return null } }
module.exports = { quoteOf, apply: (o) => o, enabled: () => false }
    },
    "cards/mines": (module, exports, require) => {
    // Card HTML statis: MINESWEEPER LIVE — Minesweeper 3 level, mode Flag, timer & record
    const { BASE_CSS, safeJson } = require("../htmlcard");

    const BODY = String.raw`
    <style>
    __BASECSS__
    .bd{display:grid;gap:3px;margin:10px 0;touch-action:manipulation}
    .c{aspect-ratio:1;border-radius:7px;border:1px solid var(--line);background:linear-gradient(#2a3350,#1d2540);color:var(--ink);font-weight:800;font-size:15px;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-user-select:none;padding:0}
    .c.o{background:var(--card);cursor:default}
    .c.m{background:#7f1d1d}.c.f{color:#fbbf24}
    .n1{color:#60a5fa}.n2{color:#4ade80}.n3{color:#f87171}.n4{color:#a78bfa}.n5{color:#fb923c}.n6{color:#22d3ee}.n7,.n8{color:#e5e7eb}
    .st{display:flex;gap:6px;justify-content:space-between}
    .pill{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:5px 11px;font-size:12px;font-weight:800}.pill b{color:var(--acc)}
    .msg{text-align:center;font-weight:800;min-height:22px;margin-bottom:4px}
    </style>
    <div class="stage"><div class="app">
     <div class="top"><div class="logo">💣</div><div class="meta"><div class="title">Minesweeper Live</div><div class="sub" id="who"></div></div></div>
     <div class="chips" id="lv"><button class="chip on" data-k="0">Asaan</button><button class="chip" data-k="1">Ho raha</button><button class="chip" data-k="2">Mushkil</button></div>
     <div class="st"><span class="pill">Ranjau <b id="mc">0</b></span><span class="pill">Time <b id="tm">0</b>d</span><span class="pill">Best <b id="bs">-</b></span></div>
     <div class="bd" id="bd"></div>
     <div class="msg" id="ms"></div>
     <div class="row"><button class="btn alt" id="fl" style="flex:1">🚩 Mode Flag: OFF</button><button class="btn" id="rs" style="flex:1">⟳ Repeat</button></div>
     <div class="muted" style="text-align:center;margin-top:8px">Tap petak ke liye open karein. Enable karein mode Flag ke liye menandai ranjau.</div>
    </div></div>
    <script>
    (function(){
    var CFG=__CFG__;document.getElementById('who').textContent='Player: '+CFG.Name;
 var $=function(i){return document.getElementById(i)};
 var LV=[[8,8,9],[9,10,16],[9,12,24]],K=0,R,C,M,g,first,over,flag=false,tm=0,iv=null,left,rec={};
 try{rec=JSON.parse(localStorage.getItem('pix_mines')||'{}');}catch(e){}
 function start(){clearInterval(iv);iv=null;tm=0;R=LV[K][0];C=LV[K][1];M=LV[K][2];first=true;over=false;g=[];
 for(var i=0;i<R;i++){g[i]=[];for(var j=0;j<C;j++)g[i][j]={m:0,o:0,f:0,n:0};}
     left=M;$('mc').textContent=M;$('tm').textContent=0;$('ms').textContent='';$('bs').textContent=rec[K]||'-';render();}
    function nb(i,j,f){for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){if(!a&&!b)continue;var y=i+a,x=j+b;if(y>=0&&y<R&&x>=0&&x<C)f(y,x);}}
    function place(si,sj){var p=0;while(p<M){var i=Math.floor(Math.random()*R),j=Math.floor(Math.random()*C);if(g[i][j].m||(Math.abs(i-si)<=1&&Math.abs(j-sj)<=1))continue;g[i][j].m=1;p++;}
     for(var i2=0;i2<R;i2++)for(var j2=0;j2<C;j2++){var n=0;nb(i2,j2,function(y,x){n+=g[y][x].m});g[i2][j2].n=n;}}
    function open(i,j){var q=[[i,j]];while(q.length){var p=q.pop(),c=g[p[0]][p[1]];if(c.o||c.f)continue;c.o=1;if(c.n===0&&!c.m)nb(p[0],p[1],function(y,x){if(!g[y][x].o)q.push([y,x])});}}
    function tap(i,j){if(over)return;var c=g[i][j];
     if(flag){if(c.o)return;c.f^=1;left+=c.f?-1:1;$('mc').textContent=left;render();return;}
     if(c.f||c.o)return;
     if(first){first=false;place(i,j);iv=setInterval(function(){tm++;$('tm').textContent=tm;},1000);}
     if(c.m){over=true;clearInterval(iv);for(var a=0;a<R;a++)for(var b=0;b<C;b++)if(g[a][b].m)g[a][b].o=1;c.hit=1;$('ms').textContent='💥 Kena ranjau! Coba lagi.';render();return;}
     open(i,j);var safe=0;for(var a2=0;a2<R;a2++)for(var b2=0;b2<C;b2++)if(!g[a2][b2].m&&!g[a2][b2].o)safe++;
     if(!safe){over=true;clearInterval(iv);var nw=!rec[K]||tm<rec[K];if(nw){rec[K]=tm;try{localStorage.setItem('pix_mines',JSON.stringify(rec));}catch(e){}}$('bs').textContent=rec[K];$('ms').textContent='🎉 Menang dalam '+tm+' detik'+(nw?' — REKOR!':'');}
     render();}
    function render(){var bd=$('bd');bd.style.gridTemplateColumns='repeat('+C+',1fr)';bd.innerHTML='';
     for(var i=0;i<R;i++)for(var j=0;j<C;j++){(function(i,j){var c=g[i][j],d=document.createElement('button');d.className='c'+(c.o?' o':'')+(c.hit?' m':'');
      d.textContent=c.o?(c.m?'💣':(c.n?c.n:'')):(c.f?'🚩':'');if(c.o&&!c.m&&c.n)d.classList.add('n'+c.n);d.onclick=function(){tap(i,j)};bd.appendChild(d);})(i,j);}}
    $('fl').onclick=function(){flag=!flag;this.textContent='🚩 Mode bendera: '+(flag?'ON':'OFF');this.classList.toggle('alt',!flag);};
    $('rs').onclick=start;
    $('lv').onclick=function(e){var k=e.target.dataset&&e.target.dataset.k;if(k===undefined)return;K=+k;[].forEach.call($('lv').children,function(x){x.classList.toggle('on',x===e.target)});start();};
    start();
    })();
    </script>
    `;

    function buildMinesHtml({ playerName = "Aap" } = {}) {
      return BODY.replace("__BASECSS__", () => BASE_CSS).replace("__CFG__", () => safeJson({ nama: String(playerName) }));
    }

    module.exports = { buildMinesHtml };
        }
}

const feature = (module, exports, require) => {
// CARD LIVE: Minesweeper Live — Minesweeper 3 level, mode Flag, timer & record
const { buildMinesHtml } = require('../../lib/cards/mines')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'mines',
  alias: [],
  category: 'rich',
  desc: "Minesweeper 3 level, mode Flag, timer & record",
  run: async ({ sock, m, pushname }) => {
    const html = buildMinesHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Minesweeper Live', '💣')
  },
}
    }

dioRegister("rich/mineslive", feature, libs)

let handler = (m, ctx) => dioRun("rich/mineslive", m, ctx)

handler.command = ['mines']
handler.help = ['mines']
handler.tags = ['rich']

const __plugin = handler

// ek command = naam file; command purana dibuang (alias)

module.exports = require('../../lib/hitoshi-compat.cjs').adapt(oneCommand(__plugin, 'mineslive', { subs: false }))