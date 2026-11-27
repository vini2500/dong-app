import CardStepper from '../ui/CardStepper.jsx'
import LayerPills from '../ui/LayerPills.jsx'
import LessonCard from '../ui/LessonCard.jsx'
import MissionSelector from '../ui/MissionSelector.jsx'
import { useCardNavigation } from '../modules/useCardNavigation.js'

export default function HomeMissions({
  missions,
  mission,
  lesson,
  layers,
  onToggleLayer,
  onSelectMission,
  onResult,
}) {
  return (
    <section className="flex flex-col gap-5 px-4 pt-8 pb-32">
      <MissionSelector missions={missions} activeMissionId={mission.id} onSelect={onSelectMission} />

      <header className="flex flex-col gap-1">
        <p className="text-sm font-bold tracking-widest uppercase">{mission.badge_es}</p>
        <h1 className="text-2xl leading-tight font-black">{lesson.title_es}</h1>
      </header>

      <LayerPills layers={layers} onToggle={onToggleLayer} />

      <MissionCards key={mission.id} cards={lesson.cards} layers={layers} onResult={onResult} />
    </section>
  )
}

function MissionCards({ cards, layers, onResult }) {
  const navigation = useCardNavigation(cards.length)
  const card = cards[navigation.index]

  return (
    <>
      <CardStepper
        position={navigation.position}
        total={navigation.total}
        onPrevious={navigation.previous}
        onNext={navigation.next}
      />
      <LessonCard key={card.id} card={card} layers={layers} onResult={onResult} />
    </>
  )
}
