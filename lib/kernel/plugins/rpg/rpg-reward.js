// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { fiturCfg, giveReward } from '../../lib/engine/features.js'
import { boostReward, happy } from '../../lib/engine/features.js'

// Sab number Reward & streak configured mein config.js -> global.feature.reward
const rewardConfig = new Proxy({}, {
    get: (_, type) => {
        const c = fiturCfg().reward[type]
        if (!c) return undefined
        return { cooldown: c.cooldownJam * 3600000, lastKey: { harian: 'lastclaim', mingguan: 'lastweekly', bulanan: 'lastmonthly' }[type], free: c.free, prem: c.prem }
    }
});

const streakConfig = new Proxy({}, {
    get: (_, type) => {
        const r = fiturCfg().reward
        const st = r.streak
        if (!st.on || !st.tingkat[type]) return undefined
        const ms = st.milestone[type] || { setiap: 0, hadiah: {} }
        return {
            key: type === 'harian' ? 'streakDaily' : 'streakWeekly',
            unit: type === 'harian' ? 'Day' : 'Week',
            grace: st.toleransiJam[type] * 3600000,
            tiers: st.tingkat[type].map(([n, p]) => [n, p / 100]),
            milestone: ms.setiap, milestoneReward: ms.hadiah || {}
        }
    }
});

let handler = async (m, { command, isPrems }) => {
    const type = /harian|claim|daily/i.test(command) ? 'Daily' : /mingguan|weekly/i.test(command) ? 'Weekly' : /monthly|bulanan/i.test(command) ? 'Monthly' : null;

    if (!type) return;

    const user = global.kdb.data.users[m.sender];
    const cfg = rewardConfig[type];

    const now = Date.now();
    const last = Number(user[cfg.lastKey]) || 0; // lastmonthly nahi maujood hai mein data start; baghair ye klaim Monthly sakta hai repeated lagatar
    const remaining = last + cfg.cooldown - now;

    if (remaining > 0) {
        const sc = streakConfig[type];
        const streakNow = sc ? Number(user[sc.key]) || 0 : 0;
        return m.reply(`⏳ Aap ho chuka klaim *${type}*.\n` + `Intezar karein *${formatTime(remaining)}* dobara.` + (streakNow ? `\n🔥 Streak: ${streakNow} ${sc.unit}` : ''));
    }

    const reward = { ...(isPrems ? cfg.prem : cfg.free) };
    const sc = streakConfig[type];
    let streakText = '';

    if (sc) {
        const broken = last > 0 && now - last > sc.grace;
        const prev = Number(user[sc.key]) || 0;
        const streak = !last || broken ? 1 : prev + 1;
        const bonus = (sc.tiers.find(([n]) => streak >= n) || [0, 0])[1];

        if (bonus) for (const k of ['exp', 'money', 'limit']) reward[k] = Math.round(reward[k] * (1 + bonus));
        const milestone = sc.milestone > 0 && streak % sc.milestone === 0;
        let milestoneParts = [];
        if (milestone) milestoneParts = giveReward(user, sc.milestoneReward);

        user[sc.key] = streak;
        const siklus = type === 'harian' ? `\n🍰 Din ke-${((streak - 1) % 7) + 1}/7 ${'🍓'.repeat(((streak - 1) % 7) + 1)}${'🤍'.repeat(7 - (((streak - 1) % 7) + 1))}${((streak - 1) % 7) + 1 === 7 ? ' ✨ REWARD BADA!' : ''}` : '';
        streakText =
            `\n\n🔥 Streak: *${streak} ${sc.unit}*` +
            (bonus ? ` (bonus +${Math.round(bonus * 100)}%)` : '') +
            siklus + (milestone && milestoneParts.length ? `\n🎉 Bonus milestone: ${milestoneParts.join(', ')}` : '') +
            (broken && prev > 1 ? `\n💔 Streak pehle wala (${prev} ${sc.unit}) putus, shuru karein dobara se 1.` : '');
        const nextTier = [...sc.tiers].reverse().find(([n]) => n > streak);
        if (nextTier) streakText += `\n➡️ ${nextTier[0] - streak} ${sc.unit} dobara ke liye bonus +${Math.round(nextTier[1] * 100)}%`;
        streakText += `\n⚠️ Klaim dobara pehle ${new Date(now + sc.grace).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })} taake streak nahi putus.`;
    }

    // ghanta khush: sab Reward dikali pengali (dekhein config.js -> global.extra.jamBahagia)
    const hp = happy();
    const boosted = boostReward(reward);
    for (const k of ['exp', 'money', 'limit']) reward[k] = boosted[k];
    if (hp.aktif) streakText += `\n\n *Ghanta Khush x${hp.mult}* on, Reward dikali ${hp.mult}!`;

    user.exp += reward.exp;
    user.money += reward.money;
    user.limit += reward.limit;

    user[cfg.lastKey] = now;

    m.reply(`🎁 *Reward ${type.charAt(0).toUpperCase() + type.slice(1)}*\n` + `\n+ ${reward.exp} Exp` + `\n+ ${reward.money} Paise` + `\n+ ${reward.limit} Limit` + streakText);
};

handler.help = ['rpg-reward daily', 'rpg-reward weekly', 'rpg-reward monthly']
handler.tags = ['rpg']
handler.command = ['rpg-reward', 'Daily', 'daily', 'claim', 'Weekly', 'weekly', 'monthly', 'bulanan']
handler.as = 'Daily'

export default adapt(handler, { category: 'rpg' })

function formatTime(ms) {
    let h = Math.floor(ms / 3600000);
    let m = Math.floor((ms % 3600000) / 60000);
    let s = Math.floor((ms % 60000) / 1000);

    return `${h} Ghanta ${m} Minute ${s} Second`;
}
