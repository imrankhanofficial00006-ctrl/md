// cr: Abdul MD
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

module.exports = {
  name: 'broadcast',
  command: ['bc', 'broadcast'],
  category: 'owner',
  desc: 'Bhejein paigham ke sab group',
  usage: '<pesan>',
  owner: true,
  run: async ({ sock, text, prefix, reply }) => {
    if (!text) return reply(`Misaal: ${prefix}bc Announcement important`)

    const groups = Object.keys(await sock.groupFetchAllParticipating())
    await reply(`Bhej raha broadcast ke ${groups.length} group...`)

    let sent = 0
    for (const jid of groups) {
      try {
        await sock.sendMessage(jid, { text })
        sent++
      } catch (err) {
        console.log(`[BC] nakaam bhejein ke ${jid}:`, err.message)
      }
      await sleep(2000)
    }
    await reply(`Broadcast khatam: ${sent}/${groups.length} group kamyab.`)
  }
}
