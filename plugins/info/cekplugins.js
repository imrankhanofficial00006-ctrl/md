// cr: Abdul MD
// info/cekplugins — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekplugins"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekplugins",
  "usage": ".cekplugins"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/info/cekplugins", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/cekplugins.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m, { conn }) => {
      let pluginsObj = (global.pg || (typeof pg !== 'undefined' ? pg : null))?.plugins || global.plugins || {};
      let keys = Object.keys(pluginsObj);
      
      let text = `📊 *PLUGIN INSPECTOR*\n\n` +
                 `🔹 *Total Plugin Loaded:* ${keys.length} file\n\n` +
                 `📋 *Example 10 Plugin Pehla:*\n`;
  
      for (let i = 0; i < Math.min(10, keys.length); i++) {
          text += `├─ ⚡ \`${keys[i]}\`\n`;
      }
      text += `└─────────────────────────`;
  
      m.reply(text.trim());
  };
  
  handler.help = ['cekplugins'];
  handler.tags = ['info'];
  handler.command = /^cekplugins$/i;
  
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
