// cr: Abdul MD
// owner/isbot — ek file: metadata + code feature (gabungan se engine2/plugins/owner/isbot.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekdevice",
    "isbot"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature isbot (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/isbot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/isbot.js'
  const __hmExports = {};
  const { getDevice } = require("@whiskeysockets/baileys");
  
  let handler = async (m, { conn, isOwner }) => {
      // Confirm kar raha hai maujood hai paigham jo mein-reply
      const isbotQ = m.quoted ? m.quoted : null;
      if (!isbotQ) return m.reply('reply paigham jo chahte hain checked devicenya bhai~ 🌸');
  
      try {
          const isbotSuspiciousMsgTypes = [
              'buttonsMessage', 'buttonsResponseMessage', 'templateMessage',
              'templateButtonReplyMessage', 'listMessage', 'listResponseMessage',
              'interactiveMessage', 'interactiveResponseMessage', 'botForwardedMessage'
          ];
  
          const isbotHasFooter = (content) => {
              content = content || {};
              return !!(
                  content.footerText ||
                  content.footer?.text ||
                  (content.contentText && content.footerText)
              );
          };
  
          const isbotSender = isbotQ.sender || '';
          const isbotMsgId = isbotQ.id || '';
          const isbotDevice = getDevice(isbotMsgId);
  
          let isbotScore = 0;
          let isbotInteractiveFlag = false;
          let isbotHasFooterFlag = false;
          let isbotWebDeviceFlag = false;
          let isbotUnknownDeviceFlag = false;
  
          if (isbotDevice === 'web') { isbotScore += 10; isbotWebDeviceFlag = true; }
          if (isbotDevice === 'unknown') { isbotScore += 10; isbotUnknownDeviceFlag = true; }
          if (isbotSender.endsWith('@lid')) isbotScore += 3;
          if (isbotQ.isBaileys) isbotScore += 3;
          if (isbotQ.verifiedBizName) isbotScore += 2;
          if (/^3EB0|^BAE5/i.test(isbotMsgId)) isbotScore += 4;
          if (/bot|botz|robot/i.test(isbotQ.name || isbotQ.pushName || '')) isbotScore += 3;
  
          if (isbotSuspiciousMsgTypes.includes(isbotQ.mtype)) {
              isbotScore += 5;
              isbotInteractiveFlag = true;
          }
  
          // Sesuaikan ke sath object paigham se quoted
          let msgContent = isbotQ.msg || isbotQ.message || {};
          if (isbotHasFooter(msgContent)) {
              isbotScore += 4;
              isbotHasFooterFlag = true;
          }
  
          // Bugfix: mein kodemu pehle wala use kar raha hai 'quoted?.messageContextInfo' jo undefined
          const isbotDeviceList = isbotQ.messageContextInfo?.deviceListMetadata;
          if (!isbotDeviceList || Object.keys(isbotDeviceList).length === 0) isbotScore += 1;
  
          // Mode Debug opsional (Sakta hai delete kiya gaya agar nahi zaroorat hai show terminal mein)
          console.log('[isbot debug]', {
              sender: isbotSender,
              msgId: isbotMsgId,
              device: isbotDevice,
              mtype: isbotQ.mtype,
              isBaileys: isbotQ.isBaileys,
              verifiedBizName: isbotQ.verifiedBizName,
              pushName: isbotQ.pushName,
              hasFooter: isbotHasFooterFlag,
              score: isbotScore
          });
  
          const isbotResult = isbotDevice === 'web' || isbotDevice === 'unknown' || isbotScore >= 6;
          const isbotReasons = [];
          
          if (isbotWebDeviceFlag) isbotReasons.push('device web');
          if (isbotUnknownDeviceFlag) isbotReasons.push('device/message ID nahi recognized');
          if (isbotInteractiveFlag) isbotReasons.push('interactive message');
          if (isbotHasFooterFlag) isbotReasons.push('footer field');
  
          await m.reply(`.✦ ݁˖ *DEVICE CHECK*
  
  ✎ Paigham ID : ${isbotMsgId}
  ✎ Device : ${isbotDevice}
  ✎ Mtype : ${isbotQ.mtype || '-'}
  ✎ IsBot : ${isbotResult ? `Yes${isbotReasons.length ? ` (${isbotReasons.join(', ')})` : ''}` : 'No'}`);
  
      } catch (e) {
          console.error('isbot error:', e.message || e);
          m.reply('Aduh~ nakaam check karein device- ye (T_T) koshish karein dobara ya~');
      }
  }
  
  handler.help = ['isbot', 'cekdevice']
  handler.tags = ['owner']
  handler.command = /^(isbot|cekdevice)$/i
  handler.owner = true 
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
