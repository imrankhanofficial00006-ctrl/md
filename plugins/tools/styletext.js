// cr: Abdul MD
// tools/styletext — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "styletext",
    "textstyle"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature styletext",
  "usage": ".styletext <teks>"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/tools/styletext", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/styletext.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  const fetch = __hmDef(require("../../lib/newlib/fetch.js"));
  
  let handler = async (m, { text, usedPrefix, command }) => {
      if (!text) {
          return m.reply(`✨ *STYLE TEXT / FANCY FONT GENERATOR*\n\nChange karein text normal ban gaya berbagai gaya font awesome!\nMisaal:\n${usedPrefix + command} Abdul MD`);
      }
  
      try {
          let res = await fetch(`https://api.lolhuman.xyz/api/styletext?apikey=GataDios&text=${encodeURIComponent(text)}`).catch(() => null);
          let styles = [];
  
          if (res && res.ok) {
              let json = await res.json();
              if (json.status && json.result) styles = json.result;
          }
  
          if (!styles || styles.length === 0) {
              // Local fallback styles
              const fonts = [
                  t => t.toUpperCase(),
                  t => t.split('').join(' '),
                  t => '『 ' + t + ' 』',
                  t => '【 ' + t + ' 】',
                  t => '★ ' + t + ' ★',
                  t => '╰┈➤ ' + t,
                  t => '•·.·´¯`·.·• ' + t + ' •·.·´¯`·.·•'
              ];
              styles = fonts.map(fn => fn(text));
          }
  
          let caption = `✨ *GAYA FONT (STYLE TEXT)*\n\n`;
          styles.slice(0, 20).forEach((st, i) => {
              let val = typeof st === 'object' ? (st.result || st.name || JSON.stringify(st)) : st;
              caption += `*[${i + 1}]* ${val}\n`;
          });
          caption += `\n💡 *Copy karein text gaya jo aap pasand!*`;
  
          await m.reply(caption);
      } catch (e) {
          m.reply(`❌ Error: ${e.message}`);
      }
  };
  
  handler.help = ['styletext <teks>', 'fancytext <teks>'];
  handler.tags = ['tools'];
  handler.command = /^(styletext|fancytext|font|textstyle)$/i;
  
  handler.limit = 1;
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
