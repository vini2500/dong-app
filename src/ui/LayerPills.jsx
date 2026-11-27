import { LAYER_OPTIONS } from '../config/appConfig.js'

export default function LayerPills({ layers, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Capas visibles">
      {LAYER_OPTIONS.map(({ key, label }) => {
        const isOn = layers[key]
        const stateClass = isOn ? 'bg-black text-white' : 'bg-white text-black'

        return (
          <button
            key={key}
            type="button"
            aria-pressed={isOn}
            onClick={() => onToggle(key)}
            className={`min-h-11 min-w-11 rounded-full border-2 border-black px-4 text-sm font-bold ${stateClass}`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
