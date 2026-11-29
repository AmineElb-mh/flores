import { useCartStore } from '@/stores/cartStore'

/** Aantal boeketten in de winkelwagen (header, mobiel menu). */
export function useCartCount(): number {
  return useCartStore((s) => s.items.length)
}
