import { NAV_ITEMS } from '../config/appConfig.js'

export default function BottomNav({ activeView, onChange }) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-4 left-1/2 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 justify-around rounded-full border-2 border-black bg-white p-2 shadow-[4px_4px_0_0_#000]"
    >
      {NAV_ITEMS.map(({ id, label }) => {
        const isActive = activeView === id
        const stateClass = isActive ? 'bg-black text-white' : 'text-black'

        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onChange(id)}
            className={`min-h-11 flex-1 rounded-full px-3 text-sm font-bold ${stateClass}`}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}
