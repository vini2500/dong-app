import roadmap from '../data/roadmap.json'

// Todas las lecciones de src/data/lessons, cargadas al inicio. La clave es la ruta relativa del archivo.
const LESSON_FILES = import.meta.glob('../data/lessons/*.json', { eager: true, import: 'default' })

export function getMissions() {
  return [...roadmap.missions].sort((first, second) => first.order - second.order)
}

export function findMission(missions, missionId) {
  return missions.find((mission) => mission.id === missionId)
}

export function getLesson(mission) {
  const lesson = LESSON_FILES[`../data/lessons/${mission.file}`]
  if (!lesson) {
    throw new Error(`Lesson file "${mission.file}" not found for mission "${mission.id}"`)
  }
  return lesson
}
