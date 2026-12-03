// cr: Abdul MD
// fun/lifefact — ek file: metadata + code feature (gabungan se engine7/plugins/fun/lifefact.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "lifefact",
  "command": [
    "lifefact",
    "funfacthidup",
    "livefunfact"
  ],
  "category": "fun",
  "desc": "Fact Stats Life ki bunyad par Date Born",
  "usage": ".lifefact YYYY-MM-DD",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/lifefact", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/lifefact.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const API_BASE_URL = 'https://api.nexray.web.id';
  
  const pluginConfig = {
    name: 'lifefact',
    alias: ['funfacthidup', 'livefunfact'],
    category: 'fun',
    description: 'Fact aadad-o-shumar Life ki bunyad par tareekh Born',
    usage: '.lifefact YYYY-MM-DD',
    example: '.lifefact 2002-01-11',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
  };
  
  const fmt = value => (typeof value === 'number' ? value.toLocaleString('id-ID') : (value ?? '-'));
  
  async function handler(m, { text }) {
    const birthdate = text?.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdate || '')) {
      return m.reply('📅 Usage Example:\n.lifefact 2002-01-11\n\nFormat: YYYY-MM-DD');
    }
    if (Number.isNaN(new Date(`${birthdate}T00:00:00Z`).getTime())) return m.reply('❌ Tareekh ghalat hai.');
    try {
      await m.react?.('🧬');
      const { data } = await axios.get(`${API_BASE_URL}/fun/livefunfact?birthdate=${encodeURIComponent(birthdate)}`, { timeout: 20000 });
      if (!data?.status || !data.result) return m.reply('❌ Data nahi mila.');
      const r = data.result;
      const caption = `🧠 *FACT LIFE KI BUNYAD PAR Tareekh BORN*\n\n` +
        `📅 *Maloomat Basic*\n` +
        `• Age: ${fmt(r.basic_info?.age_in_years)} saal\n` +
        `• Din Alive: ${fmt(r.basic_info?.age_in_days)} din\n` +
        `• Ghanta Alive: ${fmt(r.basic_info?.age_in_hours)} ghanta\n` +
        `• Minute Alive: ${fmt(r.basic_info?.age_in_minutes)} minute\n` +
        `• Second Alive: ${fmt(r.basic_info?.age_in_seconds)} second\n\n` +
        `❤️ *System Kardiovaskular*\n` +
        `• Total detak Heart: ${fmt(r.cardiovascular?.heart_beats_total)}\n` +
        `• HP dipompa: ${fmt(r.cardiovascular?.blood_pumped_l)} liter\n` +
        `• Distance aliran HP: ${fmt(r.cardiovascular?.blood_distance_km)} km\n\n` +
        `🫁 *System Pernapasan*\n` +
        `• Total Breath: ${fmt(r.respiratory?.total_breaths)}\n` +
        `• Oxygen dikonsumsi: ${fmt(r.respiratory?.oxygen_consumed_l)} liter\n` +
        `• CO₂ dihasilkan: ${fmt(r.respiratory?.co2_produced_l)} liter\n\n` +
        `🧠 *System Saraf & Brain*\n` +
        `• Activity saraf: ${fmt(r.neurological?.action_potentials)}\n` +
        `• Transmisi sinaps: ${fmt(r.neurological?.synaptic_transmissions)}\n` +
        `• Taqat Brain: ${fmt(r.neurological?.brain_energy_consumed_kj)} kJ\n\n` +
        `🔥 *Summary Metabolisme*\n` +
        `• Kalori terbakar: ${fmt(r.metabolic_summary?.total_calories_burned)} kcal\n` +
        `• Taqat dihasilkan: ${fmt(r.metabolic_summary?.energy_produced_kj)} kJ\n` +
        `• Air processed: ${fmt(r.metabolic_summary?.water_processed_l)} liter\n\n` +
        `✨ *Fact Menakjubkan*\n` +
        `• Total Cell Body: ${fmt(r.amazing_facts?.total_body_cells)}\n` +
        `• Lamba DNA: ${fmt(r.amazing_facts?.total_dna_length_km)} km\n` +
        `• Lamba pembuluh HP: ${fmt(r.amazing_facts?.blood_vessel_length_km)} km\n` +
        `• Power Bone: ${fmt(r.amazing_facts?.bone_strength_psi)} PSI\n\n` +
        `🌍 *Comparison Life*\n` +
        `• Average Hope Alive World: ${fmt(r.life_comparison?.world_life_expectancy)} saal\n` +
        `• Percentage Alive dijalani: ${fmt(r.life_comparison?.percentage_of_life_lived)}%\n` +
        `• Estimasi Remaining Age: ${fmt(r.life_comparison?.estimated_remaining_years)} saal\n` +
        `• Condition biologis: ${fmt(r.life_comparison?.biological_systems_optimal)}\n\n` +
        `⚠️ *Note Medis*\n${r.medical_disclaimer || '-'}`;
      return m.reply(caption);
    } catch (err) {
      console.error('[lifefact]', err);
      return m.reply(`❌ Koi error aa gaya hai waqt fetch kar raha hai data: ${err.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
