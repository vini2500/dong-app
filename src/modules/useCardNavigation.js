import { useState } from 'react'

export function useCardNavigation(total) {
  const [index, setIndex] = useState(0)
  const lastIndex = total - 1

  return {
    index,
    position: index + 1,
    total,
    previous: () => setIndex((current) => Math.max(current - 1, 0)),
    next: () => setIndex((current) => Math.min(current + 1, lastIndex)),
  }
}
