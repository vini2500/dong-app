export const ACTIVE_MISSION_STORAGE_KEY = 'dong.activeMissionId'

export function readActiveMissionId(missions) {
  const fallbackId = missions[0].id
  try {
    const storedId = localStorage.getItem(ACTIVE_MISSION_STORAGE_KEY)
    return missions.some((mission) => mission.id === storedId) ? storedId : fallbackId
  } catch {
    // Sin localStorage (bloqueado por el navegador) se abre la primera misión en cada carga.
    return fallbackId
  }
}

export function writeActiveMissionId(missionId) {
  try {
    localStorage.setItem(ACTIVE_MISSION_STORAGE_KEY, missionId)
  } catch {
    // Sin localStorage la selección solo dura mientras la pestaña esté abierta.
  }
}
