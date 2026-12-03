// cr: Abdul MD
import { dioRegister, dioRun, dioSave, dioStore } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // ALMA — Secretary Private: summary Daily, Profile (City & tareekh Born)
        const D = require('../../lib/daily'), NU = require('../../lib/npcutil'), P = require('../../lib/profiledb'), G = require('../../lib/geo')
        const hhmm = (ms) => { const p = D.parts(new Date(ms)); return `${D.pad(p.hh)}:${D.pad(p.mm)}` }
        module.exports = {
          name: 'harini',
          alias: ['hariini', 'today', 'briefing', 'ringkasan', 'setkota', 'setlahir'],
          category: 'search',
          cmds: ['harini', 'setkota', 'setlahir'],
          desc: 'Summary Daily, save karein City & tareekh Born (Alma)',
          run: async ({ m, command, text, args, prefix, reply, pushname }) => {
            const jid = m.sender, head = NU.head('alma', jid)

            if (command === 'setkota') {
              if (!text) return reply(`${head}\n\nCity Saved: *${P.get(jid).city || '(abhi maujood nahi hai)'}*\nMisaal: ${prefix}setkota bandung`)
              const c = await G.resolve(text); if (!c) return reply(`${head}\n\nCity "${text}" nahi mila. Koshish karein naam doosra.`)
              P.set(jid, 'city', text.trim().slice(0, 40)); return reply(`${head}\n\nReady! City aap *${c.name}*. Abhi ${prefix}salat, ${prefix}Weather, aur ${prefix}harini automatic use karta hai City ye.`)
            }
            if (command === 'setlahir') {
              const b = D.takeDate(text).date; if (!b) return reply(`${head}\n\nMisaal: ${prefix}setlahir 31-01-2000\nSaved: ${P.get(jid).bday || '(abhi maujood nahi hai)'}`)
              if (D.diffDays(b, D.now()) < 0) return reply('Tareekh Born nahi ijazat mein Period samne.')
              P.set(jid, 'bday', `${b.y}-${D.pad(b.m)}-${D.pad(b.d)}`); return reply(`${head}\n\nDate Born Saved: *${D.fmtDate(b)}*. Check karein ${prefix}Age ya ${prefix}weton.`)
            }

            // ── SUMMARY Din Ye ──
            const t = D.now(), o = { y: t.y, m: t.m, d: t.d }, prof = P.get(jid), h = D.holidayOn(o), nx = D.nextHolidays(o, 1)[0], hj = D.hijri(o)
            let out = `${head}\n\n*${D.greet(t.hh)}, ${pushname || 'Kak'}!*\n\n📅 ${D.fmtDate({ ...o, dow: t.dow })}\n🌙 ${hj.text} • ${D.DAYS[t.dow]} ${D.pasaranOf(o)}\n🕐 Hit ${D.pad(t.hh)}:${D.pad(t.mm)}`
            out += h ? `\n🔴 Din ye: *${h.n}*` : nx ? `\n🏖️ Holiday agla / Next: ${nx.n} (${nx.in} din dobara)` : ''
            if (prof.bday) { const b = D.parseDate(prof.bday); if (b) { let n = D.parseDate(`${b.d}-${b.m}-${t.y}`) || { y: t.y, m: 2, d: 28 }; if (D.diffDays(o, n) < 0) n = D.parseDate(`${b.d}-${b.m}-${t.y + 1}`) || n; const dd = D.diffDays(o, n); if (dd === 0) out += `\n🎂 *Mubarak repeat saal ke-${t.y - b.y}!* 🎉`; else if (dd <= 14) out += `\n🎂 Repeat tahunmu ${dd} din dobara` } }
            let city = null
            if (prof.city) {
              city = await G.resolve(prof.city)
              if (city) {
                const lt = G.nowAt(city.tz), pt = D.prayerTimes({ y: lt.y, m: lt.m, d: lt.d }, city.lat, city.lng, city.tz), nowH = lt.hh + lt.mm / 60, w = ['subuh', 'Zuhr', 'Asr', 'Maghrib', 'isya'], nk = w.find(k => pt[k] > nowH) || 'Fajr'
                out += `\n🕌 Namaz agla / Next (${city.name}): *${nk[0].toUpperCase() + nk.slice(1)} ${D.hm(pt[nk])}*`
                try { const axios = require('axios'), r = await axios.get('https://api.open-meteo.com/v1/forecast', { timeout: 6000, params: { latitude: city.lat, longitude: city.lng, timezone: 'auto', current: 'temperature_2m,weather_code', daily: 'precipitation_probability_max', forecast_days: 1 } }); out += `\n🌤️ Weather: ${Math.round(r.data.current.temperature_2m)}°C, chance Rain ${r.data.daily.precipitation_probability_max[0] ?? 0}%` } catch {}
              }
            } else out += `\n💡 Set karein City ke sath ${prefix}setkota <kota> ke liye Namaz & Weather automatic`
            out += `\n\n💬 _${D.quoteOf(o)}_`
            return reply(out + NU.bump(jid, 'alma', 2))
          },
        }
    }

const libs = {
    "daily": (module, exports, require) => {
        // ENGINE LIFE SEHARI-Din: tareekh, Hijriah, weton, zodiak, shio, Holiday nasional, Namaz, Qibla
        const tzOf = () => global.settingsDefault?.timezone || 'Asia/Jakarta'
        const DAYS = ['Minggu', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sabtu']
        const MONTHS = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']
        const HMONTHS = ['Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir', 'Rajab', 'Syaban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah']
        const pad = (n) => String(n).padStart(2, '0')

        // ── waqt abhi mein zona waqt khaas ──
        function parts(date, tz) {
          const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: tz || tzOf(), hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' }).formatToParts(date).forEach(x => { p[x.type] = x.value })
          return { y: +p.year, m: +p.month, d: +p.day, hh: +p.hour, mm: +p.minute, ss: +p.second, dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) }
        }
        const now = (tz) => parts(new Date(), tz)
        // selisih UTC (ms) zona waqt par waqt khaas
        const offsetMs = (tz, date) => { const p = parts(date, tz); return Date.UTC(p.y, p.m - 1, p.d, p.hh, p.mm, p.ss) - Math.floor(date.getTime() / 1000) * 1000 }
        // ghanta Wall (y,m,d,hh,mm) mein zona tz -> epoch ms
        function zonedToUtc(y, m, d, hh, mm, tz) { let t = Date.UTC(y, m - 1, d, hh, mm) - offsetMs(tz || tzOf(), new Date(Date.UTC(y, m - 1, d, hh, mm))); t = Date.UTC(y, m - 1, d, hh, mm) - offsetMs(tz || tzOf(), new Date(t)); return t }

        const dayNum = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5)           // number din (baghair ghanta)
        const diffDays = (a, b) => dayNum(b.y, b.m, b.d) - dayNum(a.y, a.m, a.d)
        const addDays = (o, n) => { const t = new Date(Date.UTC(o.y, o.m - 1, o.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), dow: t.getUTCDay() } }
        const dowOf = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay()
        const fmtDate = (o, withDow = true) => `${withDow ? DAYS[o.dow ?? dowOf(o.y, o.m, o.d)] + ', ' : ''}${o.d} ${MONTHS[o.m - 1]} ${o.y}`
        const iso = (o) => `${o.y}-${pad(o.m)}-${pad(o.d)}`
        const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
        const dayOfYear = (o) => diffDays({ y: o.y, m: 1, d: 1 }, o) + 1
        function isoWeek(o) { const t = new Date(Date.UTC(o.y, o.m - 1, o.d)), dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7) }

        // ── parser tareekh: 17-08-2027, 17/8/27, 2027-08-17, "17 August 2027", "17 agu" ──
        const MON_ALIAS = { jan: 1, januari: 1, feb: 2, februari: 2, mar: 3, maret: 3, apr: 4, april: 4, mei: 5, may: 5, jun: 6, juni: 6, jul: 7, juli: 7, agu: 8, agt: 8, agustus: 8, aug: 8, sep: 9, sept: 9, september: 9, okt: 10, oktober: 10, oct: 10, nov: 11, november: 11, des: 12, desember: 12, dec: 12 }
        function parseDate(str, ref) {
          const s = String(str || '').toLowerCase().trim().replace(/,/g, ' '); if (!s) return null
          const cur = ref || now(); let m
          const ok = (y, mo, d) => { if (y < 1000) y += y < 50 ? 2000 : 1900; const t = new Date(Date.UTC(y, mo - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? { y, m: mo, d, dow: t.getUTCDay() } : null }
          if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) return ok(+m[1], +m[2], +m[3])
          if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/))) return ok(+m[3], +m[2], +m[1])
          if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})$/))) return ok(cur.y, +m[2], +m[1])
          if ((m = s.match(/^(\d{1,2})\s+([a-z]+)\s*(\d{2,4})?$/)) && MON_ALIAS[m[2]]) return ok(m[3] ? +m[3] : cur.y, MON_ALIAS[m[2]], +m[1])
          return null
        }
        // lein tareekh se start text (1-3 Word) -> {date, rest}
        function takeDate(text, ref) {
          const w = String(text || '').trim().split(/\s+/)
          for (const n of [3, 2, 1]) { const d = parseDate(w.slice(0, n).join(' '), ref); if (d) return { date: d, rest: w.slice(n).join(' ') } }
          return { date: null, rest: text }
        }

        // ── Hijriah (Calendar sipil; Official ditetapkan Kemenag, sakta hai ±1 din) ──
        function hijri(o) {
          const p = {}; new Intl.DateTimeFormat('en-u-ca-islamic-civil', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(Date.UTC(o.y, o.m - 1, o.d, 12))).forEach(x => { p[x.type] = x.value })
          return { d: +p.day, m: +p.month, y: parseInt(p.year), name: HMONTHS[+p.month - 1], text: `${+p.day} ${HMONTHS[+p.month - 1]} ${parseInt(p.year)} H` }
        }

        // ── Weton Jawa ──
        const PASARAN = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'], NEPTU_HARI = [5, 4, 3, 7, 8, 6, 9], NEPTU_PASARAN = [5, 9, 7, 4, 8]
        const pasaranOf = (o) => PASARAN[(((dayNum(o.y, o.m, o.d) - dayNum(1945, 8, 17)) % 5) + 5) % 5]   // 17-8-1945 = Friday Legi
        function weton(o) { const dow = dowOf(o.y, o.m, o.d), ps = pasaranOf(o), pi = PASARAN.indexOf(ps); return { hari: DAYS[dow], pasaran: ps, neptu: NEPTU_HARI[dow] + NEPTU_PASARAN[pi], nh: NEPTU_HARI[dow], np: NEPTU_PASARAN[pi] } }
        const PASARAN_SIFAT = { Legi: 'friendly, Cheap Heart, asaan bergaul', Pahing: 'tegas, ambisius, Worker sakht', Pon: 'sukoon, bijaksana, full pertimbangan', Wage: 'teguh, mandiri, loyal par prinsip', Kliwon: 'intuitif, peka, ke paas hai Power withdraw karein tersendiri' }
        const NEPTU_ARTI = (n) => n <= 9 ? 'simple aur neecha Heart; rezeki mengalir ke zariye ketekunan' : n <= 12 ? 'seimbang aur sukoon; Alive stabil agar sabar' : n <= 15 ? 'full himmmat aur kepemimpinan; clever memanfaatkan chance' : 'berwibawa aur beruntung; dhyaan se ke sath ego khud'

        // ── Zodiak & Shio (hiburan) ──
        const ZODIAK = [['Capricorn', 12, 22, 'ambisius, disiplin, dan bertanggung jawab'], ['Aquarius', 1, 20, 'mandiri, kreatif, dan visioner'], ['Pisces', 2, 19, 'empatik, imajinatif, dan lembut'], ['Aries', 3, 21, 'berani, energik, dan pemimpin alami'], ['Taurus', 4, 20, 'setia, sabar, dan menyukai kenyamanan'], ['Gemini', 5, 21, 'cerdas, luwes, dan banyak ide'], ['Cancer', 6, 21, 'penyayang, protektif, dan intuitif'], ['Leo', 7, 23, 'percaya diri, hangat, dan dermawan'], ['Virgo', 8, 23, 'teliti, analitis, dan membantu'], ['Libra', 9, 23, 'adil, diplomatis, dan menyukai harmoni'], ['Scorpio', 10, 23, 'gigih, misterius, dan penuh tekad'], ['Sagitarius', 11, 22, 'optimis, bebas, dan suka petualangan']]
        function zodiak(o) { let z = ZODIAK[0]; for (const x of ZODIAK) if (o.m > x[1] || (o.m === x[1] && o.d >= x[2])) z = x; if (o.m === 1 && o.d < 20) z = ZODIAK[0]; return { name: z[0], sifat: z[3] } }
        const SHIO = [['Tikus', 'cerdik, adaptif, dan pandai melihat peluang'], ['Kerbau', 'tekun, jujur, dan pekerja keras'], ['Macan', 'berani, kharismatik, dan kompetitif'], ['Kelinci', 'lembut, diplomatis, dan artistik'], ['Naga', 'berwibawa, penuh semangat, dan ambisius'], ['Ular', 'bijak, tenang, dan analitis'], ['Kuda', 'bebas, enerjik, dan supel'], ['Kambing', 'kreatif, penyayang, dan cinta damai'], ['Monyet', 'jenaka, cerdas, dan inovatif'], ['Ayam', 'rajin, teliti, dan percaya diri'], ['Anjing', 'setia, jujur, dan melindungi'], ['Babi', 'dermawan, tulus, dan penuh kasih']]
        function shio(o) { const y = (o.m < 2 || (o.m === 2 && o.d < 5)) ? o.y - 1 : o.y, i = (((y - 2020) % 12) + 12) % 12, s = SHIO[i]; return { name: s[0], sifat: s[1], year: y, edge: o.m === 1 || (o.m === 2 && o.d < 20) } }

        // ── Holiday nasional & Leave saath (SKB 3 Minister). Update har saal! ──
        const L = (d, n, t = 'Holiday') => ({ d, n, t })
        const HOLIDAYS = [
          L('2026-01-01', 'New Year 2026 Masehi'), L('2026-01-16', 'Isra Mikraj Nabi Muhammad SAW'), L('2026-02-16', 'Leave Saath New Year Imlek', 'Leave'), L('2026-02-17', 'New Year Imlek 2577'),
          L('2026-03-18', 'Leave Saath Day Suci Nyepi', 'Leave'), L('2026-03-19', 'Day Suci Nyepi (New Year Saka 1948)'), L('2026-03-20', 'Leave Saath Idulfitri', 'Leave'), L('2026-03-21', 'Eid / Festival Idulfitri 1447 H'), L('2026-03-22', 'Eid / Festival Idulfitri 1447 H'),
          L('2026-03-23', 'Leave Saath Idulfitri', 'Leave'), L('2026-03-24', 'Leave Saath Idulfitri', 'Leave'), L('2026-04-03', 'Wafat Yesus Kristus'), L('2026-04-05', 'Kebangkitan Yesus Kristus (Paskah)'),
          L('2026-05-01', 'Day Buruh Internasional'), L('2026-05-14', 'Kenaikan Yesus Kristus'), L('2026-05-15', 'Leave Saath Kenaikan Yesus Kristus', 'Leave'), L('2026-05-27', 'Eid / Festival Iduladha 1447 H'), L('2026-05-28', 'Leave Saath Iduladha', 'Leave'),
          L('2026-05-31', 'Eid / Festival Waisak 2570 BE'), L('2026-06-01', 'Day Born Pancasila'), L('2026-06-16', '1 Muharam New Year Islam 1448 H'), L('2026-08-17', 'Proklamasi Kemerdekaan RI'), L('2026-08-25', 'Maulid Nabi Muhammad SAW'),
          L('2026-12-24', 'Leave Saath Natal', 'Leave'), L('2026-12-25', 'Birth Yesus Kristus (Natal)'),
          L('2027-01-01', 'New Year 2027 Masehi'), L('2027-01-05', 'Isra Mikraj Nabi Muhammad SAW 1448 H'), L('2027-02-05', 'Leave Saath New Year Imlek', 'Leave'), L('2027-02-06', 'New Year Imlek 2578 Kongzili'),
          L('2027-03-08', 'Day Suci Nyepi (New Year Saka 1949)'), L('2027-03-09', 'Leave Saath Idulfitri', 'Leave'), L('2027-03-10', 'Eid / Festival Idulfitri 1448 H'), L('2027-03-11', 'Eid / Festival Idulfitri 1448 H'),
          L('2027-03-12', 'Leave Saath Idulfitri', 'Leave'), L('2027-03-15', 'Leave Saath Idulfitri', 'Leave'), L('2027-03-25', 'Leave Saath Wafat Yesus Kristus', 'Leave'), L('2027-03-26', 'Wafat Yesus Kristus'), L('2027-03-28', 'Kebangkitan Yesus Kristus (Paskah)'),
          L('2027-05-01', 'Day Buruh Internasional'), L('2027-05-06', 'Kenaikan Yesus Kristus'), L('2027-05-17', 'Eid / Festival Iduladha 1448 H'), L('2027-05-18', 'Leave Saath Iduladha', 'Leave'), L('2027-05-19', 'Leave Saath Waisak', 'Leave'),
          L('2027-05-20', 'Eid / Festival Waisak 2571 BE'), L('2027-06-01', 'Day Born Pancasila'), L('2027-06-06', '1 Muharam New Year Islam 1449 H'), L('2027-08-15', 'Maulid Nabi Muhammad SAW'), L('2027-08-17', 'Proklamasi Kemerdekaan RI'),
          L('2027-12-24', 'Leave Saath Natal', 'Leave'), L('2027-12-25', 'Birth Yesus Kristus (Natal)'), L('2027-12-26', 'Isra Mikraj Nabi Muhammad SAW 1449 H'),
        ]
        const HOL_MAP = Object.fromEntries(HOLIDAYS.map(h => [h.d, h]))
        const HOL_LAST = HOLIDAYS[HOLIDAYS.length - 1].d.slice(0, 4)
        const holidayOn = (o) => HOL_MAP[iso(o)] || null
        const isWorkday = (o) => { const dw = o.dow ?? dowOf(o.y, o.m, o.d); return dw !== 0 && dw !== 6 && !(holidayOn(o) && holidayOn(o).t === 'libur') && !(holidayOn(o) && holidayOn(o).t === 'cuti') }
        function nextHolidays(from, n = 5, type = 'Holiday') {
          const f = iso(from); return HOLIDAYS.filter(h => h.d >= f && (type === 'all' || h.t === type)).slice(0, n).map(h => { const [y, m, d] = h.d.split('-').map(Number); return { ...h, date: h.d, y, m, d, dow: dowOf(y, m, d), in: diffDays(from, { y, m, d }) } })
        }

        // ── City (lat, lng, UTC offset) ──
        const C = (name, lat, lng, tz) => ({ name, lat, lng, tz })
        const CITIES = { jakarta: C('Jakarta', -6.2088, 106.8456, 7), bandung: C('Bandung', -6.9175, 107.6191, 7), surabaya: C('Surabaya', -7.2575, 112.7521, 7), semarang: C('Semarang', -6.9667, 110.4167, 7), yogyakarta: C('Yogyakarta', -7.7956, 110.3695, 7),
          medan: C('Medan', 3.5952, 98.6722, 7), palembang: C('Palembang', -2.9761, 104.7754, 7), makassar: C('Makassar', -5.1477, 119.4327, 8), denpasar: C('Denpasar', -8.6705, 115.2126, 8), balikpapan: C('Balikpapan', -1.2379, 116.8529, 8),
          pontianak: C('Pontianak', -0.0263, 109.3425, 7), banjarmasin: C('Banjarmasin', -3.3194, 114.5908, 8), manado: C('Manado', 1.4748, 124.8421, 8), padang: C('Field', -0.9471, 100.4172, 7), pekanbaru: C('Pekanbaru', 0.5071, 101.4478, 7),
          batam: C('Batam', 1.0456, 104.0305, 7), bandarlampung: C('Bandar Lampung', -5.4294, 105.261, 7), malang: C('Malang', -7.9666, 112.6326, 7), bogor: C('Bogor', -6.5971, 106.806, 7), depok: C('Depok', -6.4025, 106.7942, 7),
          tangerang: C('Tangerang', -6.1783, 106.6319, 7), bekasi: C('Bekasi', -6.2383, 106.9756, 7), surakarta: C('Surakarta (Solo)', -7.5755, 110.8243, 7), cirebon: C('Cirebon', -6.732, 108.5523, 7), tasikmalaya: C('Tasikmalaya', -7.3274, 108.2207, 7),
          serang: C('Attack', -6.1201, 106.1503, 7), jambi: C('Jambi', -1.6101, 103.6131, 7), bengkulu: C('Bengkulu', -3.8004, 102.2655, 7), bandaaceh: C('Banda Aceh', 5.5483, 95.3238, 7), mataram: C('Mataram', -8.5833, 116.1167, 8),
          kupang: C('Kupang', -10.1772, 123.607, 8), ambon: C('Ambon', -3.6954, 128.1814, 9), jayapura: C('Jayapura', -2.5337, 140.7181, 9), palu: C('Hammer', -0.9003, 119.878, 8), kendari: C('Kendari', -3.9985, 122.513, 8),
          samarinda: C('Samarinda', -0.5022, 117.1536, 8), pangkalpinang: C('Pangkalpinang', -2.1316, 106.1169, 7), tanjungpinang: C('Tanjungpinang', 0.9186, 104.4666, 7), gorontalo: C('Gorontalo', 0.5435, 123.0568, 8), ternate: C('Ternate', 0.7833, 127.3667, 9),
          sorong: C('Sorong', -0.8762, 131.2558, 9), merauke: C('Merauke', -8.4932, 140.4018, 9), palangkaraya: C('Palangkaraya', -2.2161, 113.9135, 7), jember: C('Jember', -8.1845, 113.6681, 7), kediri: C('Kediri', -7.848, 112.0178, 7),
          purwokerto: C('Purwokerto', -7.4242, 109.2393, 7), tegal: C('Tegal', -6.8694, 109.1402, 7), sukabumi: C('Sukabumi', -6.9277, 106.93, 7), cilegon: C('Cilegon', -6.0025, 106.0111, 7), tarakan: C('Tarakan', 3.3, 117.6333, 8),
          bukittinggi: C('Bukittinggi', -0.3055, 100.3692, 7), pematangsiantar: C('Pematangsiantar', 2.9595, 99.0687, 7), lhokseumawe: C('Lhokseumawe', 5.1801, 97.1507, 7), kudus: C('Kudus', -6.8048, 110.8405, 7), madiun: C('Madiun', -7.6298, 111.5239, 7) }
        const CITY_ALIAS = { solo: 'surakarta', jogja: 'yogyakarta', jogjakarta: 'yogyakarta', yogya: 'yogyakarta', lampung: 'bandarlampung', bdl: 'bandarlampung', banda: 'bandaaceh', aceh: 'bandaaceh', jkt: 'jakarta', sby: 'surabaya', bali: 'denpasar', ujungpandang: 'makassar' }
        function findCity(q) {
          let k = String(q || '').toLowerCase().replace(/^(kota|kab\.?|kabupaten)\s+/, '').replace(/[^a-z]/g, ''); if (!k) return null
          k = CITY_ALIAS[k] || k; if (CITIES[k]) return { key: k, ...CITIES[k] }
          const m = Object.keys(CITIES).find(x => x.startsWith(k) || (k.length >= 4 && x.includes(k))); return m ? { key: m, ...CITIES[m] } : null
        }

        // ── Schedule Namaz (algoritma astronomi; Method Kemenag RI: Fajr 20°, Isha 18°, ihtiyath +2 minute) ──
        const R = Math.PI / 180, dsin = d => Math.sin(d * R), dcos = d => Math.cos(d * R), dtan = d => Math.tan(d * R)
        const darcsin = x => Math.asin(x) / R, darccos = x => Math.acos(Math.max(-1, Math.min(1, x))) / R, darctan2 = (y, x) => Math.atan2(y, x) / R, darccot = x => Math.atan(1 / x) / R
        const fixA = a => a - 360 * Math.floor(a / 360), fixH = a => a - 24 * Math.floor(a / 24)
        function julian(y, m, d) { if (m <= 2) { y -= 1; m += 12 } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 }
        function sunPos(jd) { const D = jd - 2451545.0, g = fixA(357.529 + 0.98560028 * D), q = fixA(280.459 + 0.98564736 * D), L = fixA(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g)), e = 23.439 - 0.00000036 * D, RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15; return { decl: darcsin(dsin(e) * dsin(L)), eqt: q / 15 - fixH(RA) } }
        function prayerTimes(o, lat, lng, tz) {
          const jd = julian(o.y, o.m, o.d) - lng / (15 * 24), mid = (t) => fixH(12 - sunPos(jd + t).eqt)
          const ang = (angle, t, ccw) => { const decl = sunPos(jd + t).decl, v = darccos((-dsin(angle) - dsin(decl) * dsin(lat)) / (dcos(decl) * dcos(lat))) / 15; return mid(t) + (ccw ? -v : v) }
          const asr = (f, t) => { const decl = sunPos(jd + t).decl; return ang(-darccot(f + dtan(Math.abs(lat - decl))), t) }
          let T = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 }
          for (let i = 0; i < 2; i++) { const t = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v / 24])); T = { fajr: ang(20, t.fajr, true), sunrise: ang(0.833, t.sunrise, true), dhuhr: mid(t.dhuhr), asr: asr(1, t.asr), sunset: ang(0.833, t.sunset), isha: ang(18, t.isha) } }
          const adj = tz - lng / 15, IH = 2 / 60, out = {}
          out.imsak = T.fajr + adj + IH - 10 / 60; out.subuh = T.fajr + adj + IH; out.terbit = T.sunrise + adj - IH; out.dhuha = T.sunrise + adj + 20 / 60
          out.dzuhur = T.dhuhr + adj + IH; out.ashar = T.asr + adj + IH; out.maghrib = T.sunset + adj + IH; out.isya = T.isha + adj + IH
          return out
        }
        const hm = (h) => { h = fixH(h + 0.5 / 60); return `${pad(Math.floor(h))}:${pad(Math.floor((h % 1) * 60))}` }
        function qibla(lat, lng) {
          const k = [21.4225, 39.8262], dl = (k[1] - lng) * R, b = fixA(darctan2(Math.sin(dl) * dcos(k[0]), dcos(lat) * dsin(k[0]) - dsin(lat) * dcos(k[0]) * Math.cos(dl)))
          const dirs = ['Utara', 'East Sea', 'East', 'Tenggara', 'South', 'West Power', 'West', 'Barat Laut'], p1 = lat * R, p2 = k[0] * R
          const a = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2
          return { deg: b, dir: dirs[Math.round(b / 45) % 8], km: Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))) }
        }
        // zona waqt IANA -> offset ghanta (ke liye City nateeja talash internet)
        const tzHours = (tz, date) => offsetMs(tz, date || new Date()) / 3600000

        const QUOTES = ['Mulailah dari yang kecil, tapi mulailah hari ini.', 'Konsisten defeat motivasi jo up-down.', 'Rest nahi Sign Surrender, wo part se Journey.', 'Day jo bura nahi berarti Alive jo bura.',
          'Fokus par progres, nahi kesempurnaan.', 'Kerjakan jo sakta aap kendalikan, lepaskan sisanya.', 'Ek step chota aaj zyada accha se hazar plan.', 'Bersyukur create kar raha hai jo sirf terasa se zyada sirf.',
          'Maujood nahi hai Word Late ke liye study hal naya.', 'Log sabar aur tekun hamesha find kiya jalannya.', 'Jaga kesehatanmu, wo investasi sab se valuable.', 'Kindness chota jo konsisten change bohot hal.',
          'Brave galat hai Requirement ke liye toh sahi.', 'Air jo sukoon pun sakta menghanyutkan, tetaplah neecha Heart aur strong.', 'Percayalah par prosesmu khud.', 'Aaj hai Page naya, tulislah ke sath accha.',
          'Time nahi kar sakte bought, use karein ke sath bijak.', 'Mat bandingkan bab awalmu ke sath bab middle log doosra.', 'Senyummu ho sakta hai Reason log doosra bertahan aaj.', 'Disiplin hai Shape pyaar par diri mein Period samne.',
          'Study se guzra kal, Alive ke liye aaj, umeed hai ke liye esok.', 'Thaka hua wo wajar, Surrender wo Options.', 'Start karein ke sath Reason, bertahan ke sath Habit.', 'Dost accha create kar raha hai beban terasa halka.', 'Rezeki aaya par jo berusaha aur dua kar raha hai.',
          'Mat delay: aaj hoga toh "guzra kal" kal.', 'Dream bada zaroorat hai Schedule chota jo rutin.', 'Thora ke liye thora, purana-purana ban gaya Hill.', 'Tenangkan thought, jawabannya aksar appeared waqt hening.', 'Hargai prosesnya, nikmati perjalanannya.']
        const quoteOf = (o) => QUOTES[dayNum(o.y, o.m, o.d) % QUOTES.length]
        const greet = (hh) => hh < 4 ? 'Mubarak dini Day' : hh < 11 ? 'Subah Bakhair' : hh < 15 ? 'Good Afternoon' : hh < 18 ? 'Good Evening' : 'Shab Bakhair'
        const dur = (min) => { min = Math.max(0, Math.round(min)); const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60; return [d && d + 'h', h && h + 'j', (m || (!d && !h)) && m + 'm'].filter(Boolean).join(' ') }

        module.exports = { tzOf, DAYS, MONTHS, pad, parts, now, offsetMs, zonedToUtc, dayNum, diffDays, addDays, dowOf, fmtDate, iso, isLeap, dayOfYear, isoWeek, parseDate, takeDate,
          hijri, weton, pasaranOf, PASARAN_SIFAT, NEPTU_ARTI, zodiak, shio, HOLIDAYS, HOL_LAST, holidayOn, isWorkday, nextHolidays, CITIES, findCity, prayerTimes, hm, qibla, tzHours, quoteOf, greet, dur }
    },
    "geo": (module, exports, require) => {
        // Talash City: database local pehle, phir Open-Meteo geocoding (Free, baghair key)
        const axios = require('axios'), D = require('./daily')
        const cache = new Map()
        async function geocode(q) {
          const key = String(q).toLowerCase().trim(); if (cache.has(key)) return cache.get(key)
          const r = await axios.get('https://geocoding-api.open-meteo.com/v1/search', { params: { name: q, count: 1, language: 'id', format: 'json' }, timeout: 10000 })
          const x = r.data && r.data.results && r.data.results[0]; if (!x) return null
          const out = { name: [x.name, x.admin1, x.country].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 2).join(', '), lat: x.latitude, lng: x.longitude, tzName: x.timezone, tz: D.tzHours(x.timezone || D.tzOf()) }
          cache.set(key, out); return out
        }
        // -> { name, lat, lng, tz (ghanta se UTC) } ya null
        async function resolve(q) {
          const c = D.findCity(q); if (c) return { name: c.name, lat: c.lat, lng: c.lng, tz: c.tz, local: true }
          try { return await geocode(q) } catch (e) { console.log('[geo]', e.message); return null }
        }
        // waqt setempat par offset ghanta khaas
        const nowAt = (tzHours) => D.parts(new Date(Date.now() + tzHours * 3600000), 'UTC')
        module.exports = { resolve, geocode, nowAt }
    },
    npcutil: (module) => {
        const NPC = {
            alma: ['📒', 'Alma', 'Sekretaris Pribadi'], bilal: ['🕌', 'Pak Bilal', 'Penjaga Waktu Salat'],
            chrona: ['📅', 'Chrona', 'Penjaga Kalender'], zora: ['🔮', 'Madam Zora', 'Peramal Kota']
        }
        module.exports = {
            head: (id) => { const n = NPC[id]; return n ? `${n[0]} *${n[1]}* — ${n[2]}` : '' },
            bump: () => ''
        }
    },
    profiledb: (module) => {
        module.exports = {
            get: (j) => dioStore().profile[j] || {},
            set: (j, k, v) => { (dioStore().profile[j] ||= {})[k] = v; dioSave() },
            del: (j, k) => { const p = dioStore().profile[j]; if (p) { delete p[k]; dioSave() } }
        }
    },
}

dioRegister("world/alma", feature, libs)

let handler = (m, ctx) => dioRun("world/alma", m, ctx)

handler.command = ['harini', 'briefing', 'hariini', 'summary', 'setkota', 'setlahir', 'today']
handler.hide = ["hariini", "today", "briefing", "ringkasan"]
handler.help = ["harini", "setkota", "setlahir"]
handler.tags = ['search']

const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'alma', { as: 'harini' })
