// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m, { conn, command, args, usedPrefix }) => {
    try {
        const user = global.kdb.data.users[m.sender]
        const em = global.krpg.emoticon

        let wood = user.wood * 1
        let rock = user.rock * 1
        let string = user.string * 1
        let money = user.money * 1
        let iron = user.iron * 1

        let fishingrod = user.fishingrod * 1
        let pickaxe = user.pickaxe * 1
        let sword = user.sword * 1
        let armor = user.armor * 1

        let type = (args[0] || '').toLowerCase()

        let txt = `
Istemal karein format *${usedPrefix + command} <type>*

Misaal:
${usedPrefix + command} fishingrod
${usedPrefix + command} pickaxe
${usedPrefix + command} sword
${usedPrefix + command} armor

📌 Upgrade jo Available:
🎣 FishingRod
⛏️ Pickaxe
⚔️ Sword
🥼 Armor
`.trim()

        switch (type) {
            case 'fishingrod': {
                if (fishingrod < 1) {
                    return m.reply(`Aap abhi nahi rakhta hai FishingRod.\nUse karein *${usedPrefix}craft fishingrod* pehle.`)
                }

                if (fishingrod >= 10) {
                    return m.reply('🎣 FishingRod ho chuka mencapai level Max.')
                }

                let needWood = fishingrod * 25
                let needString = fishingrod * 15
                let needMoney = fishingrod * 10000

                if (
                    wood < needWood ||
                    string < needString ||
                    money < needMoney
                ) {
                    return m.reply(
                        `Material nahi sirf!\n\n` +
                        `${wood < needWood ? `${em('wood')} Wood: ${needWood - wood}\n` : ''}` +
                        `${string < needString ? `${em('string')} String: ${needString - string}\n` : ''}` +
                        `${money < needMoney ? `${em('money')} Money: ${needMoney - money}` : ''}`
                    )
                }

                user.fishingrod += 1
                user.wood -= needWood
                user.string -= needString
                user.money -= needMoney
                user.fishingroddurability = user.fishingrod * 50

                return m.reply(
                    `✅ FishingRod kamyab mein-upgrade level par ${user.fishingrod}

${em('wood')} -${needWood}
${em('string')} -${needString}
${em('money')} -${needMoney}`
                )
            }

            case 'pickaxe': {
                if (pickaxe < 1) {
                    return m.reply(`Aap abhi nahi rakhta hai Pickaxe.\nUse karein *${usedPrefix}craft pickaxe* pehle.`)
                }

                if (pickaxe >= 10) {
                    return m.reply('⛏️ Pickaxe ho chuka mencapai level Max.')
                }

                let needRock = pickaxe * 25
                let needWood = pickaxe * 15
                let needMoney = pickaxe * 15000

                if (
                    rock < needRock ||
                    wood < needWood ||
                    money < needMoney
                ) {
                    return m.reply(
                        `Material nahi sirf!\n\n` +
                        `${rock < needRock ? `${em('rock')} Rock: ${needRock - rock}\n` : ''}` +
                        `${wood < needWood ? `${em('wood')} Wood: ${needWood - wood}\n` : ''}` +
                        `${money < needMoney ? `${em('money')} Money: ${needMoney - money}` : ''}`
                    )
                }

                user.pickaxe += 1
                user.rock -= needRock
                user.wood -= needWood
                user.money -= needMoney
                user.pickaxedurability = user.pickaxe * 50

                return m.reply(
                    `✅ Pickaxe kamyab mein-upgrade level par ${user.pickaxe}

${em('rock')} -${needRock}
${em('wood')} -${needWood}
${em('money')} -${needMoney}`
                )
            }

            case 'sword': {
                if (sword < 1) {
                    return m.reply(`Aap abhi nahi rakhta hai Sword.\nUse karein *${usedPrefix}craft sword* pehle.`)
                }

                if (sword >= 10) {
                    return m.reply('⚔️ Sword ho chuka mencapai level Max.')
                }

                let needIron = sword * 25
                let needWood = sword * 15
                let needMoney = sword * 10000

                if (
                    iron < needIron ||
                    wood < needWood ||
                    money < needMoney
                ) {
                    return m.reply(
                        `Material nahi sirf!\n\n` +
                        `${iron < needIron ? `${em('iron')} Iron: ${needIron - iron}\n` : ''}` +
                        `${wood < needWood ? `${em('wood')} Wood: ${needWood - wood}\n` : ''}` +
                        `${money < needMoney ? `${em('money')} Money: ${needMoney - money}` : ''}`
                    )
                }

                user.sword += 1
                user.iron -= needIron
                user.wood -= needWood
                user.money -= needMoney
                user.sworddurability = user.sword * 50

                return m.reply(
                    `✅ Sword kamyab mein-upgrade level par ${user.sword}

${em('iron')} -${needIron}
${em('wood')} -${needWood}
${em('money')} -${needMoney}`
                )
            }

            case 'armor': {
                if (armor < 1) {
                    return m.reply(`Aap abhi nahi rakhta hai Armor.\nUse karein *${usedPrefix}craft armor* pehle.`)
                }

                if (armor >= 10) {
                    return m.reply('🥼 Armor ho chuka mencapai level Max.')
                }

                let needIron = armor * 30
                let needMoney = armor * 20000

                if (
                    iron < needIron ||
                    money < needMoney
                ) {
                    return m.reply(
                        `Material nahi sirf!\n\n` +
                        `${iron < needIron ? `${em('iron')} Iron: ${needIron - iron}\n` : ''}` +
                        `${money < needMoney ? `${em('money')} Money: ${needMoney - money}` : ''}`
                    )
                }

                user.armor += 1
                user.iron -= needIron
                user.money -= needMoney
                user.armordurability = user.armor * 50

                return m.reply(
                    `✅ Armor kamyab mein-upgrade level par ${user.armor}

${em('iron')} -${needIron}
${em('money')} -${needMoney}`
                )
            }

            default:
                return m.reply(txt)
        }
    } catch (e) {
        console.error(e)
        m.reply('Koi error aa gaya hai waqt upgrade.')
    }
}

handler.help = ['upgrade']
handler.tags = ['rpg']
handler.command = /^(upgrade)$/i
handler.rpg = true

export default adapt(handler, { category: 'rpg' })
