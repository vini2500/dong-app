import { useState } from 'react'
import BottomNav from './ui/BottomNav.jsx'
import { VIEW_COLORS } from './config/appConfig.js'
import HomeMissions from './pages/HomeMissions.jsx'
import GamesHub from './pages/GamesHub.jsx'
import ErrorsRescue from './pages/ErrorsRescue.jsx'
import ProgressMap from './pages/ProgressMap.jsx'

const VIEWS = Object.freeze({
  missions: HomeMissions,
  games: GamesHub,
  errors: ErrorsRescue,
  map: ProgressMap,
})

export default function App() {
  const [activeView, setActiveView] = useState('missions')
  const ActiveView = VIEWS[activeView]

  return (
    <div
      className="min-h-dvh pb-32"
      style={{ backgroundColor: VIEW_COLORS[activeView] }}
    >
      <div className="mx-auto max-w-md">
        <ActiveView />
      </div>
      <BottomNav activeView={activeView} onChange={setActiveView} />
    </div>
  )
}
