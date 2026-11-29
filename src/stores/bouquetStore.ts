import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { bouquetSchema, DEFAULT_BOUQUET, type Bouquet } from '@/shared/bouquet'
import type { RoseCount } from '@/shared/catalog'

interface BouquetState {
  bouquet: Bouquet
  setCount: (count: RoseCount) => void
  update: (patch: Partial<Bouquet>) => void
  reset: () => void
}

/**
 * Het boeket dat de bezoeker samenstelt. Bewaard in localStorage, zodat een refresh
 * niets kwijtraakt. Bij het terugladen opnieuw gevalideerd: ongeldige of verouderde
 * data valt terug op de standaardwaarden.
 */
export const useBouquetStore = create<BouquetState>()(
  persist(
    (set) => ({
      bouquet: DEFAULT_BOUQUET,
      setCount: (count) => set((s) => ({ bouquet: { ...s.bouquet, count } })),
      update: (patch) => set((s) => ({ bouquet: { ...s.bouquet, ...patch } })),
      reset: () => set({ bouquet: DEFAULT_BOUQUET }),
    }),
    {
      name: 'flores-boeket',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ bouquet: s.bouquet }),
      merge: (persisted, current) => {
        const parsed = bouquetSchema.safeParse((persisted as { bouquet?: unknown } | undefined)?.bouquet)
        return { ...current, bouquet: parsed.success ? parsed.data : DEFAULT_BOUQUET }
      },
    },
  ),
)
