import { useState } from 'react'
import BottomNav from './ui/BottomNav.jsx'
import { DEFAULT_LAYERS, VIEW_COLORS } from './config/appConfig.js'
import { readActiveMissionId, writeActiveMissionId } from './core/activeMission.js'
import { findMission, getLesson, getMissions } from './core/missionCatalog.js'
import { recordCardResult } from './core/srsEngine.js'
import { createSupabaseClient, getSupabaseConfig } from './core/supabaseSync.js'
import { useCloudSync } from './core/useCloudSync.js'
import HomeMissions from './pages/HomeMissions.jsx'
import GamesHub from './pages/GamesHub.jsx'
import ErrorsRescue from './pages/ErrorsRescue.jsx'
import ProgressMap from './pages/ProgressMap.jsx'
import VocabView from './pages/VocabView.jsx'

const MISSIONS = getMissions()
const ALL_CARDS = MISSIONS.flatMap((mission) => getLesson(mission).cards)
// Sin variables de entorno el cliente es null y la app funciona solo en local.
const CLOUD_CLIENT = createSupabaseClient(getSupabaseConfig())

const VIEWS = Object.freeze({
  missions: HomeMissions,
  games: GamesHub,
  vocab: VocabView,
  errors: ErrorsRescue,
  map: ProgressMap,
})

function handleResult(cardId, isCorrect) {
  recordCardResult(cardId, isCorrect)
}

export default function App() {
  const [activeView, setActiveView] = useState('missions')
  const [activeMissionId, setActiveMissionId] = useState(() => readActiveMissionId(MISSIONS))
  const [layers, setLayers] = useState(DEFAULT_LAYERS)
  const cloud = useCloudSync(CLOUD_CLIENT)
  const mission = findMission(MISSIONS, activeMissionId)
  const lesson = getLesson(mission)
  const ActiveView = VIEWS[activeView]

  function handleSelectMission(missionId) {
    setActiveMissionId(missionId)
    writeActiveMissionId(missionId)
  }

  function handleToggleLayer(key) {
    setLayers((current) => ({ ...current, [key]: !current[key] }))
  }

  return (
    <div
      className="min-h-dvh pb-32"
      style={{ backgroundColor: VIEW_COLORS[activeView] }}
    >
      <div className="mx-auto max-w-md">
        <ActiveView
          missions={MISSIONS}
          mission={mission}
          lesson={lesson}
          allCards={ALL_CARDS}
          layers={layers}
          onToggleLayer={handleToggleLayer}
          onSelectMission={handleSelectMission}
          onResult={handleResult}
          cloud={cloud}
        />
      </div>
      <BottomNav activeView={activeView} onChange={setActiveView} />
    </div>
  )
}
