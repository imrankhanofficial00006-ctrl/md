// cr: Abdul MD
// talash/pddikti — ek file: metadata + code feature (gabungan se engine3/plugins/talash/pddikti.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pddikti",
  "command": [
    "pddikti",
    "dikti",
    "carimahasiswa"
  ],
  "category": "search",
  "desc": "search karein data University Student, Lecturer, PT, aur Prodi se PDDIKTI",
  "usage": ".pddikti <mode> <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/pddikti", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pddikti.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "pddikti",
    alias: ["dikti", "carimahasiswa"],
    category: "search",
    description: "Talash karein data University Student, Lecturer, PT, aur Prodi se PDDIKTI",
    usage: ".pddikti <mode> <query>",
    example: ".pddikti all Gibran Khalil\n.pddikti detail <id_mahasiswa>",
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  const CORS_PROXY = "https://cors.rifkyshre.biz.id/";
  const API_BASE = "https://api-pddikti.kemdiktisaintek.go.id";
  const FRONTEND_ORIGIN = "https://pddikti.kemdiktisaintek.go.id";
  
  async function pddiktiGet(path) {
    const res = await axios.get(`${CORS_PROXY}${API_BASE}${path}`, {
      timeout: 30000,
      validateStatus: () => true,
      headers: {
        Accept: "application/json",
        "X-Cors-Spoof-Origin": FRONTEND_ORIGIN,
      },
    });
    if (res.status !== 200) {
      throw new Error(`PDDIKTI HTTP ${res.status}: ${JSON.stringify(res.data).slice(0, 150)}`);
    }
    return res.data;
  }
  
  async function pddikti(input) {
    try {
      const mode = (input?.mode ?? "all").toLowerCase();
      const query = typeof input?.query === "string" ? input.query.trim() : "";
  
      if (mode === "detail") {
        const mhsId = typeof input?.mahasiswaId === "string" ? input.mahasiswaId.trim() : "";
        if (!mhsId) {
          return { Status: false, Code: 400, Input: input, Result: null,
            Error: "Field 'mahasiswaId' mandatory ke liye mode 'detail'. Lein se Result search mhs (field 'id')." };
        }
        const data = await pddiktiGet(`/detail/mhs/${encodeURIComponent(mhsId)}`);
        const message = data?.nama
          ? `🎓 ${data.nama} — ${data.nim} | ${data.prodi} @ ${data.nama_pt}`
          : "🎓 Detail University Student";
        return {
          Status: true, Code: 200, Input: input,
          Result: {
            message,
            nama: data.nama,
            nim: data.nim,
            jenisKelamin: data.jenis_kelamin === "L" ? "Laki-laki" : data.jenis_kelamin === "P" ? "Aurat" : null,
            jenjang: data.jenjang,
            prodi: data.prodi,
            kodeProdi: data.kode_prodi,
            namaPt: data.nama_pt,
            kodePt: data.kode_pt?.trim(),
            tanggalMasuk: data.tanggal_masuk,
            jenisDaftar: data.jenis_daftar,
            statusSaatIni: data.status_saat_ini,
            idPt: data.id_pt,
            idProdi: data.id_sms,
            raw: data,
          },
        };
      }
  
      if (!query) {
        return { Status: false, Code: 400, Input: input, Result: null,
          Error: "Word key pencarian mandatory (Name, NIM, NIDN, wagera)." };
      }
      if (query.length < 3) {
        return { Status: false, Code: 400, Input: input, Result: null,
          Error: "Query bohot chota hai (min 3 Character)." };
      }
  
      let path;
      switch (mode) {
        case "all":   path = `/pencarian/all/${encodeURIComponent(query)}`; break;
        case "mhs":
        case "mahasiswa":
          path = `/pencarian/mhs/${encodeURIComponent(query)}`; break;
        case "dosen": path = `/pencarian/dosen/${encodeURIComponent(query)}`; break;
        case "pt":    path = `/pencarian/pt/${encodeURIComponent(query)}`; break;
        case "prodi": path = `/pencarian/prodi/${encodeURIComponent(query)}`; break;
        default:
          return { Status: false, Code: 400, Input: input, Result: null,
            Error: `Namaloom mode '${mode}'. Istemal karein: all | mhs | Lecturer | pt | prodi | detail` };
      }
  
      const data = await pddiktiGet(path);
  
      if (mode === "all" && data && typeof data === "object" && !Array.isArray(data)) {
        const mhs = Array.isArray(data.mahasiswa) ? data.mahasiswa : [];
        const dosen = Array.isArray(data.dosen) ? data.dosen : [];
        const pt = Array.isArray(data.pt) ? data.pt : [];
        const prodi = Array.isArray(data.prodi) ? data.prodi : [];
        const total = mhs.length + dosen.length + pt.length + prodi.length;
        return {
          Status: true, Code: 200, Input: input,
          Result: {
            message: `🔍 ${total} nateeja ke liye "${query}" (${mhs.length} mhs, ${dosen.length} dosen, ${pt.length} pt, ${prodi.length} prodi)`,
            query,
            totalCount: total,
            mahasiswa: mhs,
            dosen,
            pt,
            prodi,
          },
        };
      }
  
      const items = Array.isArray(data) ? data : [];
      return {
        Status: true, Code: 200, Input: input,
        Result: {
          message: items.length > 0
            ? `🔍 ${items.length} Result ${mode} ke liye "${query}"`
            : `🔍 Nahi maujood hai nateeja ${mode} ke liye "${query}"`,
          query,
          mode,
          count: items.length,
          results: items,
        },
      };
    } catch (e) {
      return {
        Status: false,
        Code: e.response?.status ?? 500,
        Input: input,
        Result: null,
        Error: e.message ?? String(e),
      };
    }
  }
  
  async function handler(m, { args }) {
    if (args.length === 0) {
      return m.reply(
        `🎓 *PDDIKTI Talash*\n\n` +
        `> Mode talash:\n` +
        `- \`.pddikti all <query>\`\n` +
        `- \`.pddikti mhs <naam/NIM>\`\n` +
        `- \`.pddikti Lecturer <naam/NIDN>\`\n` +
        `- \`.pddikti pt <nama_kampus>\`\n` +
        `- \`.pddikti prodi <nama_prodi>\`\n` +
        `- \`.pddikti detail <id_mahasiswa>\`\n\n` +
        `*Misaal:* \`.pddikti mhs Gibran Rakabuming\``
      );
    }
  
    m.react("🕕");
  
    try {
      const mode = args[0].toLowerCase();
      
      if (mode === "detail") {
        if (args.length < 2) return m.reply("❌ Daalein ID University Student!");
        const mhsId = args[1];
        const res = await pddikti({ mode: "detail", mahasiswaId: mhsId });
        
        if (!res.Status) {
          m.react("❌");
          return m.reply(`❌ ${res.Error}`);
        }
        
        const r = res.Result;
        let txt = `🎓 *DETAIL UNIVERSITY STUDENT*\n\n`;
        txt += `- 📝 Naam          : *${r.nama}*\n`;
        txt += `- 🆔 NIM           : *${r.nim}*\n`;
        txt += `- 👤 Type Kelamin : *${r.jenisKelamin ?? "-"}*\n`;
        txt += `- 🎓 Jenjang       : *${r.jenjang}*\n`;
        txt += `- 📚 Prodi         : *${r.prodi}*\n`;
        txt += `- 🏛️ Perguruan T.  : *${r.namaPt}*\n`;
        txt += `- 📅 Tgl Dakhil hon     : *${r.tanggalMasuk}*\n`;
        txt += `- 📊 Status        : *${r.statusSaatIni}*\n`;
        txt += `- 💼 Type List : *${r.jenisDaftar}*\n`;
        
        m.react("✅");
        return m.reply(txt);
      }
      
      // For other modes
      const query = args.slice(1).join(" ");
      if (!query) return m.reply("❌ Daalein Word key talash!");
      
      const res = await pddikti({ mode, query });
      if (!res.Status) {
        m.react("❌");
        return m.reply(`❌ ${res.Error}`);
      }
      
      const r = res.Result;
      let txt = `*${r.message}*\n\n`;
      
      if (mode === "all") {
        const mh = r.mahasiswa.slice(0, 3);
        const ds = r.dosen.slice(0, 3);
        const pt = r.pt.slice(0, 3);
        const pr = r.prodi.slice(0, 3);
        
        if (mh.length) {
          txt += `👨🎓 *UNIVERSITY STUDENT (top 3):*\n`;
          for (const m of mh) txt += `- ${m.nama} [${m.nim}] — ${m.nama_prodi}, ${m.nama_pt}\n`;
          txt += `\n`;
        }
        if (ds.length) {
          txt += `👨🏫 *LECTURER (top 3):*\n`;
          for (const d of ds) txt += `- ${d.nama} [NIDN ${d.nidn}] — ${d.nama_prodi}, ${d.nama_pt}\n`;
          txt += `\n`;
        }
        if (pt.length) {
          txt += `🏛️ *PERGURUAN OONCHA (top 3):*\n`;
          for (const p of pt) txt += `- ${p.nama} (${p.nama_singkat ?? p.sinkatan_pt ?? "-"})\n`;
          txt += `\n`;
        }
        if (pr.length) {
          txt += `📚 *PRODI (top 3):*\n`;
          for (const p of pr) txt += `- ${p.nama} @ ${p.nama_pt ?? "-"}\n`;
          txt += `\n`;
        }
      } else {
        const top = r.results.slice(0, 10);
        for (const [i, item] of top.entries()) {
          if (mode === "mhs" || mode === "mahasiswa") {
            txt += `*#${i + 1} ${item.nama} [NIM ${item.nim}]*\n`;
            txt += `- 📚 ${item.nama_prodi} @ ${item.nama_pt} (${item.sinkatan_pt || "-"})\n`;
            txt += `- 🆔 ID: \`${item.id}\`\n\n`;
          } else if (mode === "dosen") {
            txt += `*#${i + 1} ${item.nama} [NIDN ${item.nidn}]*\n`;
            txt += `- 📚 ${item.nama_prodi} @ ${item.nama_pt}\n\n`;
          } else if (mode === "pt") {
            txt += `*#${i + 1} ${item.nama} (${item.nama_singkat ?? "-"})*\n`;
            txt += `- Code: ${item.kode ?? "-"}\n\n`;
          } else if (mode === "prodi") {
            txt += `*#${i + 1} ${item.nama}*\n`;
            txt += `- @ ${item.nama_pt ?? "-"}\n\n`;
          }
        }
        if (r.count > 10) txt += `> ... +${r.count - 10} nateeja baqi.\n`;
      }
      
      m.react("✅");
      return m.reply(txt.trim());
      
    } catch (err) {
      console.error("[PDDIKTI]", err.message);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
