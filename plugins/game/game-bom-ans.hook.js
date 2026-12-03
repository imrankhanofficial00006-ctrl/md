// cr: Abdul MD
// game/game-bom-ans — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-bom-ans.js)
const __hm = require("../../lib/adapter/e2.js")
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.module("game/game-bom-ans", async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-bom-ans.js'
  const __hmExports = {};
  /*
 wa.me/628984646117
 Channel: https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
 ye wm main cok jan mein delete karein
 */
  
  async function before(m) {
      try {
          let id = m.chat;
          let timeout = 180000;
          let reward = randomInt(100, 80000);
          let users = global.db.data.users[m.sender];
          let body = typeof m.text == 'string' ? m.text : false;
          this.bomb = this.bomb ? this.bomb : {};
          if (!this.bomb[id]) return !1
          let isSurrender = /^((me)?nyerah|surr?ender)$/i.test(m.text);
          if (isSurrender) {
              await this.reply(m.chat, `🚩 Surrender :(`, m);
              clearTimeout(this.bomb[id][2]);
              delete this.bomb[id];
          }
  
          if (this.bomb[id] && m.quoted && m.quoted.id == this.bomb[id][3].id && !isNaN(body)) {
              let json = this.bomb[id][1].find(v => v.position == body);
              if (!json) return this.reply(m.chat, `🚩 Ke liye open kar raha hai Box bhejein number 1 - 9`, m);
  
              if (json.emot == '💥') {
                  json.state = true;
                  let bomb = this.bomb[id][1];
                  let teks = `乂  *B O M B*\n\n`;
                  teks += bomb.slice(0, 3).map(v => v.state ? v.emot : v.number).join('') + '\n';
                  teks += bomb.slice(3, 6).map(v => v.state ? v.emot : v.number).join('') + '\n';
                  teks += bomb.slice(6).map(v => v.state ? v.emot : v.number).join('') + '\n\n';
                  teks += `Timeout : [ *${((timeout / 1000) / 60)} minute* ]\n`;
                  teks += `*Game khatam!*, Box contains bom Open : (- *${formatNumber(reward)}*)`;
  
                  this.reply(m.chat, teks, m).then(() => {
                      users.exp < reward ? users.exp = 0 : users.exp -= reward;
                      clearTimeout(this.bomb[id][2]);
                      delete this.bomb[id];
                  });
              } else if (json.state) {
                  return this.reply(m.chat, `🚩 Box ${json.number} ho chuka mein kholein meherbani kar ke chunein Box jo doosra.`, m);
              } else {
                  json.state = true;
                  let changes = this.bomb[id][1];
                  let open = changes.filter(v => v.state && v.emot != '💥').length;
  
                  if (open >= 8) {
                      let teks = `乂  *B O M B*\n\n`;
                      teks += `Bhejein number *1* - *9* ke liye open kar raha hai *9* Box number neeche ye :\n\n`;
                      teks += changes.slice(0, 3).map(v => v.state ? v.emot : v.number).join('') + '\n';
                      teks += changes.slice(3, 6).map(v => v.state ? v.emot : v.number).join('') + '\n';
                      teks += changes.slice(6).map(v => v.state ? v.emot : v.number).join('') + '\n\n';
                      teks += `Timeout : [ *${((timeout / 1000) / 60)} minute* ]\n`;
                      teks += `*Game khatam!* Box contains bom nahi Open : (+ *${formatNumber(reward)}*)`;
  
                      this.reply(m.chat, teks, m).then(() => {
                          users.exp += reward;
                          clearTimeout(this.bomb[id][2]);
                          delete this.bomb[id];
                      });
                  } else {
                      let teks = `乂  *B O M B*\n\n`;
                      teks += `Bhejein number *1* - *9* ke liye open kar raha hai *9* Box number neeche ye :\n\n`;
                      teks += changes.slice(0, 3).map(v => v.state ? v.emot : v.number).join('') + '\n';
                      teks += changes.slice(3, 6).map(v => v.state ? v.emot : v.number).join('') + '\n';
                      teks += changes.slice(6).map(v => v.state ? v.emot : v.number).join('') + '\n\n';
                      teks += `Timeout : [ *${((timeout / 1000) / 60)} minute* ]\n`;
                      teks += `Box contains bom nahi Open : (+ *${formatNumber(reward)}*)`;
  
                      this.relayMessage(m.chat, {
                      protocolMessage: {
                          key: this.bomb[id][3],
                          type: 14,
                          editedMessage: {
                              conversation: teks
                          }
                      }
                  }, {}).then(() => {
                          users.exp += reward;
                      });
                  }
              }
          }
      } catch (e) {
        console.log(e)
      }
  }
  
  const exp = 0;
  
  function randomInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  function formatNumber(number) {
      return number.toLocaleString();
  }
  Object.defineProperty(__hmExports, "before", { enumerable: true, get: () => before });
  Object.defineProperty(__hmExports, "exp", { enumerable: true, get: () => exp });
  return __hmExports
})
