import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { DEFAULT_BOUQUET, draftBouquetSchema, type DraftBouquet } from '@/shared/bouquet'
import { EXTRAS, MAX_COLORS, type ColorId, type DeliveryMethod, type ExtraId, type RoseCount } from '@/shared/catalog'

type Personalisation = DraftBouquet['personalisation']

interface BouquetState {
  bouquet: DraftBouquet
  setCount: (count: RoseCount) => void
  /** Kleur aan/uit. Met al 2 kleuren vervangt een nieuwe kleur de tweede. */
  toggleColor: (color: ColorId) => void
  update: (patch: Partial<Omit<DraftBouquet, 'personalisation' | 'delivery'>>) => void
  setPersonalisation: (patch: Partial<Personalisation>) => void
  setExtra: (id: ExtraId, qty: number) => void
  setDeliveryMethod: (method: DeliveryMethod) => void
  setDelivery: (patch: { date?: string; slot?: string }) => void
  setAddress: (patch: Record<string, string>) => void
  reset: () => void
}

/**
 * Het boeket dat de bezoeker samenstelt — één getypeerd object.
 * Bewaard in localStorage zodat een refresh niets kwijtraakt; bij het terugladen
 * opnieuw gevalideerd (ongeldige of verouderde data → standaardboeket).
 */
export const useBouquetStore = create<BouquetState>()(
  persist(
    (set) => {
      const patch = (fn: (b: DraftBouquet) => Partial<DraftBouquet>) =>
        set((s) => ({ bouquet: { ...s.bouquet, ...fn(s.bouquet) } }))
      return {
        bouquet: DEFAULT_BOUQUET,
        setCount: (count) => patch(() => ({ count })),
        toggleColor: (color) =>
          patch(({ colors }) => {
            if (colors.includes(color)) return colors.length > 1 ? { colors: colors.filter((c) => c !== color) } : {}
            return { colors: colors.length < MAX_COLORS ? [...colors, color] : [colors[0], color] }
          }),
        update: (p) => patch(() => p),
        setPersonalisation: (p) => patch((b) => ({ personalisation: { ...b.personalisation, ...p } })),
        setExtra: (id, qty) =>
          patch(({ extras }) => {
            const q = Math.max(0, Math.min(EXTRAS[id].max, Math.round(qty)))
            const rest = extras.filter((e) => e.id !== id)
            return { extras: q ? [...rest, { id, qty: q }] : rest }
          }),
        // Ander leverwijze → tijdslot opnieuw kiezen (slots verschillen)
        setDeliveryMethod: (method) => patch((b) => ({ delivery: { ...b.delivery, method, slot: undefined } })),
        setDelivery: (p) => patch((b) => ({ delivery: { ...b.delivery, ...p } })),
        setAddress: (p) => patch((b) => ({ delivery: { ...b.delivery, address: { ...b.delivery.address, ...p } } })),
        reset: () => set({ bouquet: DEFAULT_BOUQUET }),
      }
    },
    {
      name: 'flores-boeket',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ bouquet: s.bouquet }),
      migrate: (persisted) => persisted as { bouquet: unknown },
      merge: (persisted, current) => {
        const parsed = draftBouquetSchema.safeParse((persisted as { bouquet?: unknown } | undefined)?.bouquet)
        return { ...current, bouquet: parsed.success ? parsed.data : DEFAULT_BOUQUET }
      },
    },
  ),
)
