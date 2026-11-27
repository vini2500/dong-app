import { getProgressSummary } from '../core/srsEngine.js'
import CloudPanel from '../ui/CloudPanel.jsx'
import PopCard from '../ui/PopCard.jsx'

export default function ProgressMap({ allCards, cloud }) {
  const summary = getProgressSummary(allCards)

  return (
    <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">Tu avance</p>
        <h1 className="text-2xl leading-tight font-black">Mapa</h1>
      </header>

      <PopCard className="p-5">
        <p className="font-bold">
          {`Practicadas: ${summary.practiced} · Dominadas: ${summary.mastered} · Pendientes: ${summary.pending}`}
        </p>
      </PopCard>

      <CloudPanel cloud={cloud} />
    </section>
  )
}
