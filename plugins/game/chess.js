// cr: Abdul MD
/**
 * CHESS - by Abdul MD
 * Converted from Abdul MD AI Chess
 * Original by Awang Official -> Rebrand Abdul MD
 */

'use strict'

const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>× - Abdul MD &lt;/&gt; Chess</title>
<style>
:root{--bg:#08070b;--panel:#121017;--line:rgba(255,255,255,.09);--text:#fff;--muted:#aaa1ae;--pink:#ff6fae;--light:#f2d7b5;--dark:#a96f54;--selected:#ffd45c;--move:rgba(93,255,167,.75);--capture:rgba(255,80,110,.9)}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;background:radial-gradient(circle at top,#21101c 0%,#0b080d 45%,#050407 100%);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}
body{min-height:100vh;padding:10px}.app{width:min(100%,760px);margin:auto}
.header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:10px}.avatar{width:46px;height:46px;border-radius:15px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#ff77b4,#9b4dff);font-size:25px}
.title{font-size:19px;font-weight:800}.subtitle{color:var(--muted);font-size:11px;margin-top:2px}
.status{padding:8px 11px;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.035);color:#ddd;font-size:11px}
.controls,.actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.actions{grid-template-columns:repeat(3,1fr);margin-top:10px}
.select,.btn{min-height:42px;border-radius:13px;border:1px solid var(--line);background:rgba(255,255,255,.045);color:#fff;font-size:13px;outline:none}
.select{padding:0 12px}.btn{padding:0 12px;font-weight:700;cursor:pointer}.btn:active{transform:scale(.97)}
.btn.primary{background:linear-gradient(135deg,#ff5fa5,#c457ff);border:0}
.boardWrap{position:relative;width:100%;max-width:680px;margin:auto;padding:7px;border-radius:21px;background:linear-gradient(145deg,rgba(255,255,255,.10),rgba(255,255,255,.025));box-shadow:0 20px 60px rgba(0,0,0,.45),0 0 40px rgba(255,80,160,.08)}
.board{position:relative;width:100%;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,1fr);overflow:hidden;border-radius:15px;touch-action:none;user-select:none}
.square{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;cursor:pointer}
.square.light{background:var(--light)}.square.dark{background:var(--dark)}
.square.selected{box-shadow:inset 0 0 0 4px var(--selected)}
.square.check{background:radial-gradient(circle,rgba(255,30,80,.95),rgba(255,30,80,.35) 55%,transparent 75%)}
.piece{position:relative;z-index:4;font-size:clamp(28px,8vw,61px);line-height:1;filter:drop-shadow(0 3px 2px rgba(0,0,0,.45));transition:transform .1s ease}.piece.w{color:#fff}.piece.b{color:#000;filter:drop-shadow(0 3px 2px rgba(255,255,255,.2))}
.square.selected .piece{transform:scale(1.08)}
.moveDot{position:absolute;width:22%;height:22%;border-radius:50%;background:var(--move);z-index:2;box-shadow:0 0 10px rgba(93,255,167,.35)}
.captureRing{position:absolute;inset:8%;border-radius:50%;border:5px solid var(--capture);z-index:2}
.coord{position:absolute;font-size:9px;font-weight:800;opacity:.65;pointer-events:none}.file{right:4px;bottom:2px}.rank{left:4px;top:2px}.light .coord{color:#754c39}.dark .coord{color:#f5dcc5}
.info{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.card{padding:11px;min-height:62px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.035);text-align:center}.card b{display:block;font-size:15px}.card span{color:var(--muted);font-size:10px}
.captured,.message{margin-top:10px;padding:10px 12px;border:1px solid var(--line);border-radius:13px;background:rgba(255,255,255,.03);color:#ddd}
.captured{min-height:38px;font-size:19px;word-break:break-word}.message{min-height:40px;background:rgba(255,111,174,.07);border-color:rgba(255,111,174,.14);text-align:center;color:#ffd5e7;font-size:12px;display:flex;align-items:center;justify-content:center}
.overlay,.promotion{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.72);backdrop-filter:blur(8px)}
.overlay.show,.promotion.show{display:flex}.modal{width:min(92vw,420px);padding:23px;border-radius:23px;background:linear-gradient(145deg,#1c151e,#0f0c12);border:1px solid rgba(255,255,255,.1);box-shadow:0 25px 80px rgba(0,0,0,.65);text-align:center}.modalIcon{font-size:55px}.modal h2{margin:5px 0;font-size:24px}.modal p{color:var(--muted);font-size:13px;margin-bottom:17px}
.modeButtons{display:grid;grid-template-columns:1fr 1fr;gap:9px}.modeBtn{padding:14px 10px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.045);color:#fff;cursor:pointer}.modeBtn strong{display:block;margin-bottom:3px}.modeBtn small{color:var(--muted)}
.promoBox{padding:18px;border-radius:20px;background:#171219;border:1px solid var(--line)}.promoBox h3{margin:0 0 12px;text-align:center}.promoChoices{display:flex;gap:8px}.promo{width:60px;height:60px;border:0;border-radius:13px;background:#29202a;color:white;font-size:39px}
@media(max-width:430px){body{padding:7px}.boardWrap{padding:5px;border-radius:17px}.info{gap:5px}.card{padding:9px 4px}}
</style>
</head>
<body>
<div class="app">
<div class="header"><div class="brand"><div class="avatar">♟️</div><div><div class="title">× - Abdul MD &lt;/&gt; Chess ✨</div><div class="subtitle">"Waku waku... chalein Chess!" - by × - Abdul MD &lt;/&gt; ♡</div></div></div><div class="status" id="status">White turn</div></div>
<div class="controls"><select id="mode" class="select"><option value="easy">🟢 Easy</option><option value="medium" selected>🔵 Medium</option><option value="hard">🟣 Hard</option><option value="master">🔴 Master</option><option value="pvp">👥 2 Player</option></select><button class="btn primary" id="newGame">♻️ New Game</button></div>
<div class="boardWrap"><div id="board" class="board"></div></div>
<div class="info"><div class="card"><b id="turnText">White</b><span>Turn</span></div><div class="card"><b id="moveText">0</b><span>Moves</span></div><div class="card"><b id="modeText">Medium</b><span>Mode</span></div></div>
<div class="captured" id="captured">White —</div><div class="message" id="message">Select karein Piece ke liye start karein playing ♟️ - × - Abdul MD &lt;/&gt;</div>
<div class="actions"><button class="btn" id="undo">↩️ Undo</button><button class="btn" id="flip">🔄 Flip</button><button class="btn" id="resign">🏳️ Resign</button></div>
</div>
<div class="overlay" id="overlay"><div class="modal"><div class="modalIcon" id="resultIcon">🏆</div><h2 id="resultTitle">Checkmate!</h2><p id="resultText">White wins.</p><div class="modeButtons"><button class="modeBtn" data-mode="easy"><strong>🟢 Easy</strong><small>Chill</small></button><button class="modeBtn" data-mode="medium"><strong>🔵 Medium</strong><small>Normal</small></button><button class="modeBtn" data-mode="hard"><strong>🟣 Hard</strong><small>Mushkil</small></button><button class="modeBtn" data-mode="master"><strong>🔴 Master</strong><small>Serius</small></button><button class="modeBtn" data-mode="pvp"><strong>👥 2 Player</strong><small>Dost vs Dost</small></button><button class="modeBtn" id="playAgain"><strong>♻️ Rematch</strong><small>Main dobara</small></button></div></div></div>
<div class="promotion" id="promotion"><div class="promoBox"><h3>Promote Pion 👑</h3><div class="promoChoices"><button class="promo" data-piece="q">♕</button><button class="promo" data-piece="r">♖</button><button class="promo" data-piece="b">♗</button><button class="promo" data-piece="n">♘</button></div></div></div>
<script>
'use strict';const W='w',B='b',FILES=['a','b','c','d','e','f','g','h'];const PIECES={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};
let board,turn,selected,legalSelected,history,gameOver,thinking,pendingPromotion,castle,enPassant,halfmove,captured,flipped=false,mode='medium';
const boardEl=document.getElementById('board'),turnText=document.getElementById('turnText'),moveText=document.getElementById('moveText'),modeText=document.getElementById('modeText'),statusEl=document.getElementById('status'),capturedEl=document.getElementById('captured'),messageEl=document.getElementById('message'),overlay=document.getElementById('overlay'),resultIcon=document.getElementById('resultIcon'),resultTitle=document.getElementById('resultTitle'),resultText=document.getElementById('resultText'),promotionEl=document.getElementById('promotion'),modeEl=document.getElementById('mode');
function initial(){return[[{type:'r',color:B},{type:'n',color:B},{type:'b',color:B},{type:'q',color:B},{type:'k',color:B},{type:'b',color:B},{type:'n',color:B},{type:'r',color:B}],[{type:'p',color:B},{type:'p',color:B},{type:'p',color:B},{type:'p',color:B},{type:'p',color:B},{type:'p',color:B},{type:'p',color:B},{type:'p',color:B}],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[{type:'p',color:W},{type:'p',color:W},{type:'p',color:W},{type:'p',color:W},{type:'p',color:W},{type:'p',color:W},{type:'p',color:W},{type:'p',color:W}],[{type:'r',color:W},{type:'n',color:W},{type:'b',color:W},{type:'q',color:W},{type:'k',color:W},{type:'b',color:W},{type:'n',color:W},{type:'r',color:W}]]}
function clone(b){return b.map(r=>r.map(c=>c?{...c}:null))}function opp(c){return c===W?B:W}function inside(r,c){return r>=0&&r<8&&c>=0&&c<8}
function moves(b,color,rights,ep){let ms=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++){let p=b[r][c];if(!p||p.color!==color) continue;if(p.type==='p'){let dir=color===W?-1:1,sr=color===W?6:1;if(inside(r+dir,c)&&!b[r+dir][c]){if(r+dir===0||r+dir===7) for(let pr of ['q','r','b','n']) ms.push({from:{r,c},to:{r:r+dir,c},promotion:pr}); else ms.push({from:{r,c},to:{r:r+dir,c}}); if(r===sr&&!b[r+dir*2][c]) ms.push({from:{r,c},to:{r:r+dir*2,c},double:true})}for(let dc of [-1,1]){let nr=r+dir,nc=c+dc;if(inside(nr,nc)&&b[nr][nc]&&b[nr][nc].color!==color){if(nr===0||nr===7) for(let pr of ['q','r','b','n']) ms.push({from:{r,c},to:{r:nr,c:nc},promotion:pr,capture:true}); else ms.push({from:{r,c},to:{r:nr,c:nc},capture:true})}if(ep&&ep.r===r&&ep.c===nc&&nr===ep.r+dir) ms.push({from:{r,c},to:{r:nr,c:nc},enPassant:true})}}else if(p.type==='n'){for(let [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){let nr=r+dr,nc=c+dc;if(inside(nr,nc)&&(!b[nr][nc]||b[nr][nc].color!==color)) ms.push({from:{r,c},to:{r:nr,c:nc},capture:!!b[nr][nc]})}}else if(p.type==='b'||p.type==='r'||p.type==='q'){let dirs=p.type==='b'?[[-1,-1],[-1,1],[1,-1],[1,1]]:p.type==='r'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];for(let [dr,dc] of dirs){let nr=r+dr,nc=c+dc;while(inside(nr,nc)){if(!b[nr][nc]) ms.push({from:{r,c},to:{r:nr,c:nc}});else{if(b[nr][nc].color!==color) ms.push({from:{r,c},to:{r:nr,c:nc},capture:true});break} nr+=dr;nc+=dc}}}else if(p.type==='k'){for(let [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]){let nr=r+dr,nc=c+dc;if(inside(nr,nc)&&(!b[nr][nc]||b[nr][nc].color!==color)) ms.push({from:{r,c},to:{r:nr,c:nc},capture:!!b[nr][nc]})}let kR=color===W?7:0;if(r===kR&&c===4&&rights[color]){if(rights[color].k&&!b[kR][5]&&!b[kR][6]&&b[kR][7]?.type==='r') ms.push({from:{r,c},to:{r:kR,c:6},castle:'k'});if(rights[color].q&&!b[kR][1]&&!b[kR][2]&&!b[kR][3]&&b[kR][0]?.type==='r') ms.push({from:{r,c},to:{r:kR,c:2},castle:'q'})}}}return ms.filter(m=>{let nb=apply(b,m);return !check(nb,color)})}
function apply(b,m){let nb=clone(b);let p=nb[m.from.r][m.from.c];nb[m.from.r][m.from.c]=null;if(m.enPassant){let dir=p.color===W?-1:1;nb[m.from.r][m.from.c+ (m.to.c-m.from.c)]=null}if(m.castle){let r=m.from.r;if(m.castle==='k'){nb[r][5]=nb[r][7];nb[r][7]=null} else {nb[r][3]=nb[r][0];nb[r][0]=null}}let np={...p};if(m.promotion) np.type=m.promotion;nb[m.to.r][m.to.c]=np;return nb}
function check(b,color){let kr,kc;for(let r=0;r<8;r++)for(let c=0;c<8;c++) if(b[r][c]?.type==='k'&&b[r][c]?.color===color){kr=r;kc=c}if(kr==null) return false;for(let r=0;r<8;r++)for(let c=0;c<8;c++){let p=b[r][c];if(!p||p.color===color) continue;if(p.type==='p'){let dir=p.color===W?-1:1;if(kr===r+dir&&Math.abs(kc-c)===1) return true}else if(p.type==='n'){if((Math.abs(kr-r)===2&&Math.abs(kc-c)===1)||(Math.abs(kr-r)===1&&Math.abs(kc-c)===2)) return true}else{let dirs=p.type==='b'?[[-1,-1],[-1,1],[1,-1],[1,1]]:p.type==='r'?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];for(let [dr,dc] of dirs){let nr=r+dr,nc=c+dc;while(inside(nr,nc)){if(nr===kr&&nc===kc) return true;if(b[nr][nc]) break; if(p.type==='k') break; nr+=dr;nc+=dc}}}}return false}
function evaluate(b){let v=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){let p=b[r][c];if(!p) continue;let val=p.type==='p'?10:p.type==='n'||p.type==='b'?30:p.type==='r'?50:p.type==='q'?90:900;v+=p.color===W?val:-val}return v}
function speak(t){messageEl.textContent=t}
function state(){let ms=moves(board,turn,castle,enPassant);if(!ms.length){gameOver=true;if(check(board,turn)){showResult('{{fa:trophy|#fbbf24}}','Checkmate!',(turn===W?'Black':'White')+' menang!');speak('Skakmat! '+(turn===W?'Hitam':'Putih')+' menang')}else{showResult('{{fa:handshake}}','Stalemate!','Draw!');speak('Stalemate! Seri wok')}}}
function select(r,c){if(gameOver||thinking) return;let p=board[r][c];if(selected){let m=legalSelected.find(x=>x.to.r===r&&x.to.c===c);if(m){if(m.promotion&&!m.promotion.length){pendingPromotion=m;promotionEl.classList.add('show');return} execute(m);return} selected=null;legalSelected=[];render();if(p&&p.color===turn){selected={r,c};legalSelected=moves(board,turn,castle,enPassant).filter(x=>x.from.r===r&&x.from.c===c);render()}}else{if(p&&p.color===turn){selected={r,c};legalSelected=moves(board,turn,castle,enPassant).filter(x=>x.from.r===r&&x.from.c===c);render();speak('Piece selected, select karein step')}}
}
function execute(m, promo){let p=board[m.from.r][m.from.c];let cap=board[m.to.r][m.to.c];if(m.enPassant) cap=board[m.from.r][m.to.c];if(cap) captured[cap.color==='w'?'b':'w'].push(cap);if(p.type==='p'&&(m.to.r===0||m.to.r===7)){if(!promo&&!m.promotion){pendingPromotion=m;promotionEl.classList.add('show');return} m.promotion=promo||m.promotion||'q'}history.push({board:clone(board),turn,castle:{...castle,w:{...castle.w},b:{...castle.b}},enPassant,captured:{w:[...captured.w],b:[...captured.b]}});board=apply(board,m);if(p.type==='k'){castle[p.color].k=false;castle[p.color].q=false}else if(p.type==='r'){if(m.from.c===0) castle[p.color].q=false;if(m.from.c===7) castle[p.color].k=false}enPassant=null;if(p.type==='p'&&Math.abs(m.to.r-m.from.r)===2) enPassant={r:m.to.r,c:m.to.c};turn=opp(turn);selected=null;legalSelected=[];render();state();if(!gameOver&&mode!=='pvp'&&turn===B) ai()}
function restore(s){board=s.board;turn=s.turn;castle=s.castle;enPassant=s.enPassant;captured=s.captured}
function minimax(b,color,d,a,z,rights,ep){const ms=moves(b,color,rights,ep);if(!d)return evaluate(b);if(!ms.length)return check(b,color)?(color===W?-999999:999999):0;const max=color===W;let best=max?-Infinity:Infinity;for(const m of ms){const n=apply(b,m);const val=minimax(n,opp(color),d-1,a,z,rights,ep);best=max?Math.max(best,val):Math.min(best,val);if(max)a=Math.max(a,val);else z=Math.min(z,val);if(z<=a)break}return best}
function ai(){thinking=true;render();setTimeout(()=>{const ms=moves(board,B,castle,enPassant);if(!ms.length){thinking=false;state();return}let best=ms[0];if(mode==='easy'){best=ms[Math.floor(Math.random()*Math.min(6,ms.length))]}else{const d=mode==='medium'?2:mode==='hard'?3:3;let bs=Infinity;for(const m of ms){const v=minimax(apply(board,m),W,d-1,-Infinity,Infinity,castle,enPassant);if(v<bs){bs=v;best=m}}}thinking=false;execute(best)},mode==='master'?180:90)}
function render(){boardEl.innerHTML='';for(let dr=0;dr<8;dr++)for(let dc=0;dc<8;dc++){const r=flipped?7-dr:dr,c=flipped?7-dc:dc,e=document.createElement('div');e.className='square '+((r+c)%2===0?'light':'dark');if(selected?.r===r&&selected?.c===c)e.classList.add('selected');if(board[r][c]?.type==='k'&&board[r][c]?.color===turn&&check(board,turn))e.classList.add('check');const mm=legalSelected.find(x=>x.to.r===r&&x.to.c===c);if(mm){const q=document.createElement('div');q.className=board[r][c]||mm.enPassant?'captureRing':'moveDot';e.appendChild(q)}if(board[r][c]){const q=document.createElement('div');q.className='piece '+board[r][c].color;q.textContent=PIECES[board[r][c].color][board[r][c].type];e.appendChild(q)}if(dc===7){const q=document.createElement('span');q.className='coord file';q.textContent=FILES[c];e.appendChild(q)}if(dr===0){const q=document.createElement('span');q.className='coord rank';q.textContent=8-r;e.appendChild(q)}e.addEventListener('pointerdown',x=>{x.preventDefault();select(r,c)});boardEl.appendChild(e)}turnText.textContent=turn===W?'White':'Black';moveText.textContent=history.length;modeText.textContent=mode==='pvp'?'2 Player':mode[0].toUpperCase()+mode.slice(1);capturedEl.textContent='Tangkapan: '+captured.w.map(p=>PIECES[p.color][p.type]).join(' ')+' Black: '+captured.b.map(p=>PIECES[p.color][p.type]).join(' ');if(!gameOver)statusEl.textContent=thinking?'Thinking...':turn===W?'White turn':'Black turn'}
function reset(){board=initial();turn=W;selected=null;legalSelected=[];history=[];gameOver=false;thinking=false;pendingPromotion=null;castle={w:{k:true,q:true},b:{k:true,q:true}};enPassant=null;halfmove=0;captured={w:[],b:[]};overlay.classList.remove('show');promotionEl.classList.remove('show');messageEl.textContent=mode==='pvp'?'White start karein pehle ♙':'White start karein pehle. Chalein kalahkan × - Abdul MD &lt;/&gt; Ai';render()}
function showResult(i,t,x){resultIcon.innerHTML=i;resultTitle.textContent=t;resultText.textContent=x;setTimeout(()=>overlay.classList.add('show'),150)}
document.getElementById('newGame').onclick=reset;document.getElementById('flip').onclick=()=>{flipped=!flipped;render()};document.getElementById('undo').onclick=()=>{if(!history.length||thinking)return;restore(history.pop());gameOver=false;overlay.classList.remove('show');render();state()};document.getElementById('resign').onclick=()=>{if(gameOver)return;gameOver=true;speak('Huuu, cemen! Period Surrender !');showResult('{{fa:flag}}','Resign',turn===W?'White Surrender. Black Win.':'Black Surrender. White Win.')};modeEl.onchange=()=>{mode=modeEl.value;reset()};document.querySelectorAll('.modeBtn[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;modeEl.value=mode;reset()});document.getElementById('playAgain').onclick=reset;document.querySelectorAll('.promo').forEach(b=>b.onclick=()=>{if(!pendingPromotion)return;const m=pendingPromotion;pendingPromotion=null;promotionEl.classList.remove('show');execute(m,b.dataset.piece)});document.onkeydown=e=>{if(e.key==='Escape'){selected=null;legalSelected=[];render()}if(e.key.toLowerCase()==='r')reset();if(e.key.toLowerCase()==='u')document.getElementById('undo').click()};reset();
</script>
</body></html>`;

module.exports = {
  name: 'chess',
  command: ['chess'],
  category: 'premium', premium: true,
  desc: 'Game Chess Abdul MD Chess - by Abdul MD',
  creator: 'Abdul MD',
  usage: 'chess',
  run: async ({ sock, msg, from, reply }) => {
    try {
      const key = msg.key;
      await sock.sendMessage(from, { react: { text: '♟️', key } }).catch(()=>{});

      await sock.relayMessage(
        from,
        {
          messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
          },
          botForwardedMessage: {
            message: {
              richResponseMessage: {
                messageType: 1,
                submessages: [
                  {
                    messageType: 2,
                    messageText: 'Abdul MD Chess ♟️✨ - by Abdul MD',
                  },
                ],
                unifiedResponse: {
                  data: Buffer.from(
                    JSON.stringify({
                      response_id: 'haimiya-chess-2026',
                      sections: [
                        {
                          view_model: {
                            primitive: {
                              __typename: 'GenAIaeacdsnwHtmlPrimitive',
                              payload: require('../../lib/fa').gameHtml(html),
                              trusted_sources: [],
                            },
                            __typename: 'GenAISingleLayoutViewModel',
                          },
                        },
                      ],
                    })
                  ).toString('base64'),
                },
                contextInfo: {
                  forwardingScore: 1,
                  isForwarded: true,
                  forwardedAiBotMessageInfo: {
                    botJid: '867051314767696@bot',
                  },
                  forwardOrigin: 4,
                },
              },
            },
          },
        },
        {}
      );
    } catch (e) {
      console.log(e);
      await reply(`❌ Nakaam kholein chess: ${e.message}\nTry karein update Baileys lu ke Latest Version wok!`);
    }
  }
};
