// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
const rewards = {
    common: {
        money: 101,
        exp: 201,
        trash: 11,
        potion: [0, 1, 0, 1, 0, 0, 0, 0, 0],
        common: [0, 1, 0, 1, 0, 0, 0, 0, 0, 0],
        uncommon: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    uncommon: {
        money: 201,
        exp: 401,
        trash: 31,
        potion: [0, 1, 0, 0, 0, 0, 0],
        diamond: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        common: [0, 1, 0, 0, 0, 0, 0, 0],
        uncommon: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        mythic: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        wood: [0, 1, 0, 0, 0, 0],
        rock: [0, 1, 0, 0, 0, 0],
        string: [0, 1, 0, 0, 0, 0],
    },
    mythic: {
        money: 301,
        exp: 551,
        trash: 61,
        potion: [0, 1, 0, 0, 0, 0],
        emerald: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        diamond: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        gold: [0, 1, 0, 0, 0, 0, 0, 0, 0],
        iron: [0, 1, 0, 0, 0, 0, 0, 0],
        common: [0, 1, 0, 0, 0, 0],
        uncommon: [0, 1, 0, 0, 0, 0, 0, 0],
        mythic: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        legendary: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        pet: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        wood: [0, 1, 0, 0, 0],
        rock: [0, 1, 0, 0, 0],
        string: [0, 1, 0, 0, 0],
    },
    legendary: {
        money: 401,
        exp: 601,
        trash: 101,
        potion: [0, 1, 0, 0, 0],
        emerald: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        diamond: [0, 1, 0, 0, 0, 0, 0, 0, 0],
        gold: [0, 1, 0, 0, 0, 0, 0, 0],
        iron: [0, 1, 0, 0, 0, 0, 0],
        common: [0, 1, 0, 0],
        uncommon: [0, 1, 0, 0, 0, 0],
        mythic: [0, 1, 0, 0, 0, 0, 0, 0, 0],
        legendary: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        pet: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
        wood: [0, 1, 0, 0],
        rock: [0, 1, 0, 0],
        string: [0, 1, 0, 0],
    },
    // pet: {
    //     petFood: [0, 1, 0, 0, 0],
    // Dog: [],
    // }
};
let handler = async (m, { command, args, usedPrefix }) => {
    let user = global.kdb.data.users[m.sender];
    let listCrate = Object.fromEntries(Object.entries(rewards).filter(([v]) => v && v in user));
    let info = `
Use Format *${usedPrefix}${command} [crate] [count]*
Misaal: *${usedPrefix}${command} common 10*

Crate List: 
${Object.keys(listCrate)
    .map((v) =>
        `
${global.krpg.emoticon(v)}${v}
`.trim()
    )
    .join('\n')}
`.trim();
    let type = (args[0] || '').toLowerCase();
    let count = Math.floor(isNumber(args[1]) ? Math.min(Math.max(parseInt(args[1]), 1), Number.MAX_SAFE_INTEGER) : 1) * 1;
    if (!(type in listCrate)) return m.reply(info);
    if (user[type] < count)
        return m.reply(
            `
Crates* Nahi Maujood hai, Aap Sirf Ke paas hai ${user[type]} *${type} Crate*
Type karein *${usedPrefix}buy ${type} ${count - user[type]}* Ke liye Buying
`.trim()
        );
    // TODO: add pet crate
    // if (type !== 'pet')
    let crateReward = {};
    for (let i = 0; i < count; i++)
        for (let [reward, value] of Object.entries(listCrate[type]))
            if (reward in user) {
                const total = value.getRandom();
                if (total) {
                    user[reward] += total * 1;
                    crateReward[reward] = (crateReward[reward] || 0) + total * 1;
                }
            }
    user[type] -= count * 1;
    m.reply(
        `
Aap Open kar raha hai Sebanyak *${count}* ${type} Crate Aur Hasil kar raha hai
${Object.keys(crateReward)
    .filter((v) => v && crateReward[v] && !/legendary|pet|mythic|diamond|emerald/i.test(v))
    .map((reward) =>
        `
*${reward}:* ${crateReward[reward]}
`.trim()
    )
    .join('\n')}
`.trim()
    );
    let diamond = crateReward.diamond,
        mythic = crateReward.mythic,
        pet = crateReward.pet,
        legendary = crateReward.legendary,
        emerald = crateReward.emerald;
    if (mythic || diamond)
        m.reply(
            `
Mubarak Aap Hasil kar raha hai ${diamond ? `*${diamond} Diamond*` : ''}${diamond && mythic ? 'Aur ' : ''}${mythic ? `*${mythic}* Mythic` : ''}
`.trim()
        );
    if (pet || legendary || emerald)
        m.reply(
            `
Mubarak Aap Hasil kar raha hai ${pet ? `*${pet}* Pet` : ''}${pet && legendary && emerald ? ', ' : (pet && legendary) || (legendary && emerald) || (emerald && pet) ? 'Aur ' : ''}${legendary ? `*${legendary}* Legendary` : ''}${pet && legendary && emerald ? 'Aur ' : ''}${emerald ? `*${emerald}* Emerald` : ''}
`.trim()
        );
};
handler.help = ['rpg-open']
handler.tags = ['rpg']
handler.command = ['rpg-open']

export default adapt(handler, { category: 'rpg' })

function isNumber(number) {
    if (!number) return number;
    number = parseInt(number);
    return typeof number == 'number' && !isNaN(number);
}
