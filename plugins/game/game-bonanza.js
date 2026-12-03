// cr: Abdul MD
// game/game-bonanza — ek file: metadata + code feature (gabungan se engine2/plugins/game/game-bonanza.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "fruitspin",
    "bonanza"
  ],
  "category": "game",
  "owner": false,
  "group": true,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bonanza (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/game-bonanza", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game-bonanza.js'
  const __hmExports = {};
  const handler = async (m, { conn, args }) => {
      global.db = global.db || {};
      global.db.data = global.db.data || {};
  
      let user = global.db.data.users[m.sender];
  
      if (args.length < 2) {
          return conn.reply(m.chat, 'Example: .fruitspin 10000 10', m);
      }
  
      let betAmount = parseInt(args[0]);
      let spinCount = parseInt(args[1]);
  
      if (isNaN(betAmount) || betAmount <= 0) {
          return conn.reply(m.chat, 'Amount Bet valid nahi hai.', m);
      }
  
      if (isNaN(spinCount) || spinCount <= 0 || spinCount > 20) {
          return conn.reply(m.chat, 'Amount spin zaroori darmiyan 1 tak 20.', m);
      }
  
      if (user.money < betAmount) {
          return conn.reply(m.chat, 'Money Aap nahi sirf ke liye Bet ye.', m);
      }
  
      user.money -= betAmount;
      let singleBet = betAmount / spinCount;
      let fruits = ['🍌', '🍎', '🍇', '🍊', '🥭'];
      let fruitValues = {
          '🍌': 100,
          '🍎': 50,
          '🍇': 90,
          '🍊': 70,
          '🥭': 40
      };
  
      let winPatterns = [
          ['🍎', '🍎', '🍎', '🍎'],
          ['🍌', '🍌', '🍌', '🍌'],
          ['🍇', '🍇', '🍇', '🍇'],
          ['🍊', '🍊', '🍊', '🍊'],
          ['🥭', '🥭', '🥭', '🥭'],
          ['🍎', '🍎', '🍎'],
          ['🍌', '🍌', '🍌'],
          ['🍇', '🍇', '🍇'],
          ['🍊', '🍊', '🍊'],
          ['🥭', '🥭', '🥭'],
          ['🥭'],
          ['🥭', '🍌', '🍎'],
          ['🍎'],
          ['🥭'],
          ['🍇']
      ];
  
      let wins = 0;
      let losses = 0;
      let totalWinAmount = 0;
      let totalLossAmount = 0;
      let winFruits = { '🍌': 0, '🍎': 0, '🍇': 0, '🍊': 0, '🥭': 0 };
      let scatterWins = 0;
  
      const generateSpinResult = () => {
          let result = [];
          for (let i = 0; i < 4; i++) {
              let row = [];
              for (let j = 0; j < 5; j++) {
                  row.push(fruits[Math.floor(Math.random() * fruits.length)]);
              }
              result.push(row);
          }
          return result;
      };
  
      const checkWin = (result) => {
          for (let pattern of winPatterns) {
              for (let row of result) {
                  let joinedRow = row.join('');
                  if (joinedRow.includes(pattern.join(''))) {
                      let fruit = pattern[0];
                      if (pattern.length === 4) {
                          scatterWins++;
                          totalWinAmount += singleBet * fruitValues[fruit];
                          winFruits[fruit]++;
                          return 'Scatter Win';
                      } else {
                          wins++;
                          totalWinAmount += singleBet * fruitValues[fruit];
                          winFruits[fruit]++;
                          return 'Win';
                      }
                  }
              }
          }
          return 'Lose';
      };
  
      // Fetch the user's name using conn.getName
      let userName = await conn.getName(m.sender);
  
      let initialMessage = await conn.reply(m.chat, `╭──────────────────\n│ *👤naam*: ${userName}\n│ *🎰spin*: ${spinCount}\n│ *🪙bet*: ${betAmount}\n╰──────────────────\n           ❃𝗙𝗥𝗨𝗜𝗧 𝗦𝗣𝗜𝗡❃`, m);
  
      // Adding a 2-second delay before starting the game
      await new Promise(resolve => setTimeout(resolve, 2000));
  
      // Create countdown and spin effect
      for (let i = 0; i < spinCount; i++) {
          let count = spinCount - i;
          let spinResult = generateSpinResult();
          let spinText = spinResult.map(row => `┃ ${row.join(' │ ')} ┃`).join('\n');
          let spinStatus = checkWin(spinResult);
  
          if (spinStatus === 'Lose') {
              losses++;
              totalLossAmount += singleBet;
          }
  
          // Update the paigham with the decreasing spin count
          let updateMessage = `╭──────────────────\n│ *👤naam*: ${userName}\n│ *🎰spin*: ${count}\n│ *🪙bet*: ${betAmount}\n╰──────────────────\n           ❃𝗙𝗥𝗨𝗜𝗧 𝗦𝗣𝗜𝗡❃\n${spinText}\n\n│ *Paise*: ${user.money + totalWinAmount}`;
  
          if (i === spinCount - 1) {
              updateMessage += `\n╭──────────────────\n│ *🏆win*: ${totalWinAmount}\n│➞ 🍎 Apple: ${winFruits['🍎']}\n│➞ 🍌 Banana: ${winFruits['🍌']}\n│➞ 🍇 Grape: ${winFruits['🍇']}\n│➞ 🍊 Orange: ${winFruits['🍊']}\n│➞ 🥭 Mango: ${winFruits['🥭']}\n│ *Lose*: ${totalLossAmount}\n│ *Scater*: ${scatterWins}\n╰──────────────────`;
          }
  
          await conn.relayMessage(m.chat, {
              protocolMessage: {
                  key: initialMessage.key,
                  type: 14,
                  editedMessage: {
                      conversation: updateMessage
                  }
              }
          }, {});
  
          await new Promise(resolve => setTimeout(resolve, 1000)); // Add a delay between each spin
      }
  
      user.money += totalWinAmount; // Returning paise Victory ke user
  };
  
  handler.help = ['bonanza'];
  handler.tags = ['game'];
  handler.command = /^(bonanza)$/i;
  handler.group = true
  handler.register = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
