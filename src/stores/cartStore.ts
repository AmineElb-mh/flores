import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { z } from 'zod'
import { bouquetSchema, type Bouquet } from '@/shared/bouquet'

export interface CartItem {
  id: string
  bouquet: Bouquet
  addedAt: string
}

const cartSchema = z.array(z.object({ id: z.string(), bouquet: bouquetSchema, addedAt: z.string() }))

interface CartState {
  items: CartItem[]
  add: (bouquet: Bouquet) => void
  remove: (id: string) => void
  clear: () => void
}

/** Winkelwagen met volledige boeketten. Prijzen worden altijd opnieuw berekend (nooit opgeslagen). */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (bouquet) =>
        set((s) => ({ items: [...s.items, { id: crypto.randomUUID(), bouquet, addedAt: new Date().toISOString() }] })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'flores-wagen',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const parsed = cartSchema.safeParse((persisted as { items?: unknown } | undefined)?.items)
        return { ...current, items: parsed.success ? parsed.data : [] }
      },
    },
  ),
)
