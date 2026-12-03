// cr: Abdul MD
// info/total — feature izafi (plugins.zip), disesuaikan ke liye Abdul MD
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "total",
    "totaltags"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature total",
  "usage": ".total"
}
const __vdir = __dirname.split('\\').join('/')
module.exports = __hm.plugin("vxnew/info/total", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + "/total.js"
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmImp = async (m) => { const r = require(m); return r && r.__esModule ? r : Object.assign({ default: r }, r) };
  const __hmExports = {};
  let handler = async (m) => {
      const pluginsObj = (global.pg || (typeof pg !== 'undefined' ? pg : null))?.plugins || global.plugins || {};
      const fileAll = Object.keys(pluginsObj);
  
      const pluginList = [];
      for (let fold of fileAll) {
          if (pluginsObj[fold]) pluginList.push(pluginsObj[fold]);
      }
  
      const tags = new Set();
      let totalFitur = 0;
  
      for (let v of pluginList) {
          if (!v) continue;
          if (Array.isArray(v.tags)) {
              for (let t of v.tags) if (t) tags.add(t);
          }
          if (Array.isArray(v.help)) {
              totalFitur += v.help.length;
          } else if (v.help) {
              totalFitur += 1;
          }
      }
  
      m.reply(
  `╔══════════════════════════╗
  ║  📊 *TOTAL Feature & TAGS* 📊  ║
  ╚══════════════════════════╝
  
  ┌───❖ *Aadad-o-shumar BOT* ❖───
  │
  ├─⚡ *Total Feature Command:* ${totalFitur} feature
  ├─🏷️ *Total Category Tags:* ${tags.size} category
  ├─📁 *Total File Plugin   :* ${fileAll.length} plugin
  │
  └─────────────────────────`
      );
  };
  
  handler.help = ["total", "totalfitur", "totaltags"];
  handler.command = /^(total|totalfitur|totaltags)$/i;
  handler.tags = ["info"];
  
  
  const __hmDefault = handler

  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  for (const k of ['before', 'all']) { if (typeof __hmExports[k] === 'function' && typeof __hmDefault === 'function' && !__hmDefault[k]) __hmDefault[k] = __hmExports[k] }
  return __hmExports
})
