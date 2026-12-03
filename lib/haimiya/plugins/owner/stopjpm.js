// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const { loadJPM, setRunning } = require('../../library/jpm')
const { startJPMScheduler } = require('../../library/jpmScheduler')

let handler = async (m, { KUREZA, isCreator, Reply, prefix }) => {
    if (!isCreator) return Reply('❌ Ye Feature sirf Owner ke liye hai Bot!')

    startJPMScheduler(KUREZA)

    const pfx = prefix || '.'
    const db = loadJPM()

    if (!db.jobs || db.jobs.length === 0) return Reply('❌ Abhi maujood nahi hai Schedule Auto JPM jo walking.')

    setRunning(false)
    return Reply(`⏸️ Auto JPM dijeda. Schedule paigham stop temporary.\n\nUse karein *${pfx}startjpm* ya *${pfx}autojpm start* ke liye continue kar raha hai.`)
}

handler.command = ['stopjpm']
handler.owner = true

module.exports = handler
