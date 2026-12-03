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
    "cards/tetris": (module, exports, require) => {
    // Card HTML statis: TETRIS LIVE — Tetris: Button kontrol Screen, ghost piece, level up, Score Best Saved
    const { BASE_CSS, safeJson } = require("../htmlcard");

    const BODY = String.raw`
    <style>
    __BASECSS__
    .wrap{display:flex;gap:10px;align-items:flex-start}
    .cv{background:#0b0f1f;border:1px solid var(--line);border-radius:10px;touch-action:none}
    .side{flex:1;display:grid;gap:7px}
    .pill{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 10px;font-size:11px;color:var(--soft)}
    .pill b{display:block;font-size:18px;color:var(--ink)}
    .ctl{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}
    .ctl button{padding:14px 0;font-size:18px;font-weight:800;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--ink);touch-action:manipulation;user-select:none;-webkit-user-select:none}
    .ctl button:active{background:var(--acc);color:#04130a}
    </style>
    <div class="stage"><div class="app">
     <div class="top"><div class="logo">🧱</div><div class="meta"><div class="title">Tetris Live</div><div class="sub" id="who"></div></div></div>
     <div class="wrap">
      <canvas id="cv" class="cv" width="180" height="360" style="width:54%"></canvas>
      <div class="side">
       <div class="pill">Score<b id="sc">0</b></div>
       <div class="pill">Level<b id="lv">1</b></div>
       <div class="pill">Row<b id="ln">0</b></div>
       <div class="pill">Best<b id="bs">0</b></div>
       <canvas id="nx" class="cv" width="72" height="54" style="width:100%"></canvas>
       <button class="btn alt" id="rs">⟳ Repeat</button>
      </div>
     </div>
     <div class="ctl"><button id="bl">◀</button><button id="br">▶</button><button id="bt">⟳</button><button id="bd">▼</button></div>
     <button class="btn" style="width:100%;margin-top:8px" id="hd">⤓ Jatuhkan</button>
    </div></div>
    <script>
    (function(){
    var CFG=__CFG__;document.getElementById('who').textContent='Player: '+CFG.Name;
 var $=function(i){return document.getElementById(i)};
 var c=$('cv').getContext('2d'),n=$('nx').getContext('2d'),W=10,H=20,S=18;
    var SH={I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]]};
    var COL={I:'#22d3ee',O:'#facc15',T:'#c084fc',S:'#4ade80',Z:'#f87171',J:'#60a5fa',L:'#fb923c'};
    var bag=[],b,cur,nx,score,lines,lvl,over,acc,last,best=0;
    try{best=+localStorage.getItem('pix_tetris')||0;}catch(e){}
    function nt(){if(!bag.length)bag=Object.keys(SH).sort(function(){return Math.random()-.5});return bag.pop();}
    function mk(t){var m=SH[t].map(function(r){return r.slice()});return {t:t,m:m,x:Math.floor((W-m[0].length)/2),y:0};}
    function rot(m){var h=m.length,w=m[0].length,r=[],i,j;for(i=0;i<w;i++){r[i]=[];for(j=0;j<h;j++)r[i][j]=m[h-1-j][i];}return r;}
    function hit(m,x,y){for(var i=0;i<m.length;i++)for(var j=0;j<m[i].length;j++)if(m[i][j]){var X=x+j,Y=y+i;if(X<0||X>=W||Y>=H||(Y>=0&&b[Y][X]))return true;}return false;}
    function reset(){b=[];for(var i=0;i<H;i++)b.push(new Array(W).fill(0));score=0;lines=0;lvl=1;over=false;acc=0;nx=mk(nt());spawn();ui();}
    function spawn(){cur=nx;nx=mk(nt());if(hit(cur.m,cur.x,cur.y)){over=true;if(score>best){best=score;try{localStorage.setItem('pix_tetris',best);}catch(e){}}ui();}}
    function ui(){$('sc').textContent=score;$('lv').textContent=lvl;$('ln').textContent=lines;$('bs').textContent=best;}
    function move(dx){if(over)return;if(!hit(cur.m,cur.x+dx,cur.y))cur.x+=dx;}
    function turn(){if(over)return;var r=rot(cur.m),k=[0,-1,1,-2,2];for(var i=0;i<k.length;i++)if(!hit(r,cur.x+k[i],cur.y)){cur.m=r;cur.x+=k[i];return;}}
    function lock(){for(var i=0;i<cur.m.length;i++)for(var j=0;j<cur.m[i].length;j++)if(cur.m[i][j]&&cur.y+i>=0)b[cur.y+i][cur.x+j]=cur.t;
     var cl=0;for(var y=H-1;y>=0;y--){if(b[y].every(function(v){return v})){b.splice(y,1);b.unshift(new Array(W).fill(0));cl++;y++;}}
     if(cl){score+=[0,100,300,500,800][cl]*lvl;lines+=cl;lvl=1+Math.floor(lines/10);}spawn();ui();}
    function down(){if(over)return false;if(!hit(cur.m,cur.x,cur.y+1)){cur.y++;return true;}lock();return false;}
    function drop(){if(over)return;var d=0;while(!hit(cur.m,cur.x,cur.y+1)){cur.y++;d++;}score+=d*2;lock();}
    function cell(g,x,y,col,s){g.fillStyle=col;g.fillRect(x*s+1,y*s+1,s-2,s-2);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x*s+1,y*s+1,s-2,3);}
    function draw(){
     c.fillStyle='#0b0f1f';c.fillRect(0,0,180,360);c.strokeStyle='#ffffff10';
     for(var x=0;x<=W;x++){c.beginPath();c.moveTo(x*S,0);c.lineTo(x*S,360);c.stroke();}
     for(var y=0;y<=H;y++){c.beginPath();c.moveTo(0,y*S);c.lineTo(180,y*S);c.stroke();}
     var i,j;for(i=0;i<H;i++)for(j=0;j<W;j++)if(b[i][j])cell(c,j,i,COL[b[i][j]],S);
     if(!over){var gy=cur.y;while(!hit(cur.m,cur.x,gy+1))gy++;
      for(i=0;i<cur.m.length;i++)for(j=0;j<cur.m[i].length;j++)if(cur.m[i][j]){c.strokeStyle=COL[cur.t];c.globalAlpha=.4;c.strokeRect((cur.x+j)*S+2,(gy+i)*S+2,S-4,S-4);c.globalAlpha=1;cell(c,cur.x+j,cur.y+i,COL[cur.t],S);}}
     n.fillStyle='#0b0f1f';n.fillRect(0,0,72,54);var m=nx.m,s=14,ox=(72-m[0].length*s)/2,oy=(54-m.length*s)/2;
     for(i=0;i<m.length;i++)for(j=0;j<m[i].length;j++)if(m[i][j]){n.fillStyle=COL[nx.t];n.fillRect(ox+j*s+1,oy+i*s+1,s-2,s-2);}
     if(over){c.fillStyle='#000b';c.fillRect(0,130,180,100);c.fillStyle='#fff';c.textAlign='center';c.font='bold 22px sans-serif';c.fillText('GAME OVER',90,170);c.font='13px sans-serif';c.fillText('Skor '+score+' • tap Ulang',90,200);}
    }
    function loop(t){if(!last)last=t;var dt=t-last;last=t;if(!over){acc+=dt;var sp=Math.max(90,720-(lvl-1)*65);while(acc>=sp){acc-=sp;down();}}draw();requestAnimationFrame(loop);}
    function hold(id,fn){var el=$(id),iv=null;function stop(){clearInterval(iv);iv=null;}el.addEventListener('pointerdown',function(e){e.preventDefault();fn();stop();iv=setInterval(fn,95);});['pointerup','pointerleave','pointercancel'].forEach(function(ev){el.addEventListener(ev,stop);});}
    hold('bl',function(){move(-1)});hold('br',function(){move(1)});hold('bd',function(){if(down())score+=1;ui();});
    $('bt').addEventListener('pointerdown',function(e){e.preventDefault();turn();});$('hd').onclick=drop;$('rs').onclick=reset;
    document.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowLeft')move(-1);else if(k==='ArrowRight')move(1);else if(k==='ArrowUp')turn();else if(k==='ArrowDown'){down();}else if(k===' '){e.preventDefault();drop();}});
    reset();requestAnimationFrame(loop);
    })();
    </script>
    `;

    function buildTetrisHtml({ playerName = "Aap" } = {}) {
      return BODY.replace("__BASECSS__", () => BASE_CSS).replace("__CFG__", () => safeJson({ nama: String(playerName) }));
    }

    module.exports = { buildTetrisHtml };
        }
}

const feature = (module, exports, require) => {
// CARD LIVE: Tetris Live — Tetris: Button kontrol Screen, ghost piece, level up, Score Best Saved
const { buildTetrisHtml } = require('../../lib/cards/tetris')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'tetris',
  alias: [],
  category: 'rich',
  desc: "Tetris: Button kontrol Screen, ghost piece, level up, Score Best Saved",
  run: async ({ sock, m, pushname }) => {
    const html = buildTetrisHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Tetris Live', '🧱')
  },
}
    }

dioRegister("rich/tetrislive", feature, libs)

let handler = (m, ctx) => dioRun("rich/tetrislive", m, ctx)

handler.command = ['tetris']
handler.help = ['tetris']
handler.tags = ['rich']

const __plugin = handler

// ek command = naam file; command purana dibuang (alias)

module.exports = require('../../lib/hitoshi-compat.cjs').adapt(oneCommand(__plugin, 'tetrislive', { subs: false }))