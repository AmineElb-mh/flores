/**
 * Configurator-stappen en validatie per stap.
 * Elke stap geeft een map { veldpad: foutmelding } terug; leeg = stap in orde.
 */
import { addressSchema, colorsSchema, extrasSchema, personalisationSchema, type DraftBouquet } from '@/shared/bouquet'
import { LETTER_MIN_ROSES } from '@/shared/catalog'
import { checkTiming } from '@/shared/delivery'

export const STEPS = [
  { id: 'aantal', title: 'Aantal rozen' },
  { id: 'kleur', title: 'Kleur' },
  { id: 'afwerking', title: 'Afwerking' },
  { id: 'personalisatie', title: 'Personalisatie' },
  { id: 'extras', title: 'Extra’s' },
  { id: 'levering', title: 'Levering' },
] as const

export type StepId = (typeof STEPS)[number]['id']
export type Issues = Record<string, string>

const fromZod = (issues: { path: PropertyKey[]; message: string }[], prefix = ''): Issues =>
  Object.fromEntries(issues.map((i) => [prefix + i.path.map(String).join('.'), i.message]))

export function stepIssues(step: StepId, b: DraftBouquet, now: Date): Issues {
  switch (step) {
    case 'aantal':
    case 'afwerking':
      return {}
    case 'kleur': {
      const r = colorsSchema.safeParse(b.colors)
      if (!r.success) return { colors: r.error.issues[0].message }
      if (b.personalisation.letter && b.colors.length < 2) return { colors: 'Kies een tweede kleur voor de letter in rozen.' }
      return {}
    }
    case 'personalisatie': {
      const r = personalisationSchema.safeParse(b.personalisation)
      const out: Issues = r.success ? {} : fromZod(r.error.issues)
      if (b.personalisation.letter) {
        if (b.count < LETTER_MIN_ROSES) out.letter ??= `Een letter in rozen kan vanaf ${LETTER_MIN_ROSES} rozen. Kies in stap 01 een groter boeket.`
        else if (b.colors.length < 2) out.letter ??= 'De letter krijgt een tweede kleur. Kies die in stap 02.'
      }
      return out
    }
    case 'extras': {
      const r = extrasSchema.safeParse(b.extras)
      return r.success ? {} : fromZod(r.error.issues, 'extras.')
    }
    case 'levering': {
      const out: Issues = {}
      const timing = checkTiming(b.delivery, now)
      if (timing) out[timing.field] = timing.message
      if (b.delivery.method === 'bezorgen') {
        const r = addressSchema.safeParse(b.delivery.address ?? {})
        if (!r.success) Object.assign(out, fromZod(r.error.issues, 'address.'))
      }
      return out
    }
  }
}

export const firstInvalidStep = (b: DraftBouquet, now: Date) =>
  STEPS.findIndex((s) => Object.keys(stepIssues(s.id, b, now)).length > 0)
