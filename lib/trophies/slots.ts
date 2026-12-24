// Slot 0 is the stage, the rest are the shelf from left to right.
const FEATURED = ["012", "003", "016", "002", "001"]

export function galleryOrder<T extends { id: string }>(projects: T[]): T[] {
  const rank = (id: string) => { const index = FEATURED.indexOf(id); return index < 0 ? FEATURED.length : index }
  return [...projects].sort((a, b) => rank(a.id) - rank(b.id))
}

// The picked trophy takes the stage and the old one takes the slot it left.
export function swapToStage(slots: string[], id: string): string[] {
  const from = slots.indexOf(id)
  if (from <= 0) return slots
  const next = [...slots]
  next[from] = slots[0]
  next[0] = id
  return next
}

// Previous / next follow the gallery's own order, wherever swaps have left things on the shelf.
export function neighbour(order: string[], current: string, step: 1 | -1): string {
  return order[(order.indexOf(current) + step + order.length) % order.length]
}
