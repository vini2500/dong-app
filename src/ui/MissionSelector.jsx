export default function MissionSelector({ missions, activeMissionId, onSelect }) {
  return (
    <div
      role="group"
      aria-label="Seleccionar misión"
      className="flex gap-2 rounded-full border-2 border-black bg-white p-1"
    >
      {missions.map((mission) => {
        const isActive = mission.id === activeMissionId
        const stateClass = isActive ? 'bg-black text-white' : 'text-black'

        return (
          <button
            key={mission.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(mission.id)}
            className={`min-h-11 flex-1 rounded-full px-3 text-sm font-bold ${stateClass}`}
          >
            {`Misión ${mission.order}`}
          </button>
        )
      })}
    </div>
  )
}
