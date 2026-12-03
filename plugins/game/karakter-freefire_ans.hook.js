// cr: Abdul MD
// game/Character-freefire_ans — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.module("vxnew/game/Character-freefire_ans", async function () {
  const __dirname = __vdir, __filename = __vdir + "/karakter-freefire_ans.hook.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const threshold = 0.72
  
  let handler = m => m
  
  handler.before = async function (m) {
      let id = m.chat;
      this.game = this.game ? this.game : {};
      this['karakter-freefire'] = this['karakter-freefire'] ? this['karakter-freefire'] : {};
  
      if (this.game[id] === 'karakter-freefire' && id in this['karakter-freefire']) {
          if (!m.text) return !0;
  
          let isSurrender = /^((me)?nyerah|surr?ender)$/i.test(m.text.trim());
          if (isSurrender) {
              clearTimeout(this['karakter-freefire'][id][2]);
              let ans = this['karakter-freefire'][id][3] || this['karakter-freefire'][id][1]?.result?.jawaban;
              let ansDisplay = Array.isArray(ans) ? ans.join(' / ') : ans;
              delete this['karakter-freefire'][id];
              delete this.game[id];
              return m.reply(`🏳️ *Aap Surrender!*\n\nJawabannya hai: *${ansDisplay}*`);
          }
  
          let rawAns = this['karakter-freefire'][id][3] || this['karakter-freefire'][id][1]?.result?.jawaban;
          let input = m.text.toLowerCase().trim();
          let isCorrect = false;
  
          if (Array.isArray(rawAns)) {
              isCorrect = rawAns.some(a => String(a).toLowerCase().trim() === input);
          } else {
              isCorrect = (input === String(rawAns).toLowerCase().trim());
          }
  
          if (isCorrect) {
              if (!global.db.data) global.db.data = {};
              if (!global.db.data.users) global.db.data.users = {};
              if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = { exp: 0, limit: 25, coin: 0 };
              
              global.db.data.users[m.sender].exp = (global.db.data.users[m.sender].exp || 0) + 500;
              global.db.data.users[m.sender].coin = (global.db.data.users[m.sender].coin || 0) + 10;
  
              let extraDesc = this['karakter-freefire'][id][1]?.result?.deskripsi ? `\n\n📝 *Explanation:* ${this['karakter-freefire'][id][1].result.deskripsi}` : '';
              m.reply(`🎉 *Sahi!* 🎉\n\nAap kamyab jawab diya aur hasil kar raha hai *+500 XP* & *+10 Coins*!${extraDesc}`);
  
              clearTimeout(this['karakter-freefire'][id][2]);
              delete this['karakter-freefire'][id];
              delete this.game[id];
          } else {
              let answerStr = Array.isArray(rawAns) ? rawAns.join(' / ') : String(rawAns);
              let answer = answerStr.toLowerCase().trim();
              let isClose = false;
              let matchCount = 0;
              for (let i = 0; i < input.length; i++) {
                  if (answer.includes(input[i])) matchCount++;
              }
              if (input.length > 2 && (matchCount / answer.length) >= threshold) {
                  isClose = true;
              }
  
              let isReply = m.quoted && m.quoted.id === this['karakter-freefire'][id][0]?.key?.id;
              if (isReply) {
                  if (isClose) m.reply('🔥 *Dikit dobara!*');
                  else m.reply('❌ *Ghalat! Koshish karein dobara.*');
              } else if (!m.quoted && isClose) {
                  m.reply('🔥 *Dikit dobara!*');
              }
          }
      }
      return !0;
  }
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
