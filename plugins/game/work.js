// cr: Abdul MD
const { getUser, save, rp, rand, pick, duration, cooldown } = require('../../lib/game')

const HOUR = 60 * 60 * 1000
const JOBS = ['kuli bangunan', 'driver ojek online', 'barista', 'Courier Package', 'penjaga Internet Cafe', 'Worker parkir', 'freelance desainer', 'penjual gorengan']

module.exports = {
  name: 'work',
  command: ['work'],
  category: 'game',
  desc: 'Work ke liye sakta hai paise (cooldown 1 ghanta)',
  run: async ({ sender, reply }) => {
    const u = getUser(sender)
    const left = cooldown(u, 'lastWork', HOUR)
    if (left) return reply(`Aap abhi bhi thak gaya. Rest ${duration(left)} dobara.`)

    const earn = rand(5000, 25000)
    u.money += earn
    u.exp += 1000
    u.lastWork = Date.now()
    save()
    await reply(`Aap working ke taur par ${pick(JOBS)} aur sakta hai ${rp(earn)}.`)
  }
}
