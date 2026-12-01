/**
 * Configurator-stappen en validatie per stap.
 * Elke stap geeft een map { veldpad: foutmelding } terug; leeg = stap in orde.
 */
import { addressSchema, colorsSchema, extrasSchema, personalisationSchema, type DraftBouquet } from '@/shared/bouquet'
import { LETTER_MIN_ROSES } from '@/shared/catalog'
import { brusselsNow, checkTiming } from '@/shared/delivery'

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
      return r.success ? {} : { colors: r.error.issues[0].message }
    }
    case 'personalisatie': {
      const r = personalisationSchema.safeParse(b.personalisation)
      const out: Issues = r.success ? {} : fromZod(r.error.issues)
      if (b.personalisation.date && !out.date && b.personalisation.date < brusselsNow(now).date)
        out.date = 'De datum ligt in het verleden.'
      if (b.personalisation.letter) {
        if (b.count < LETTER_MIN_ROSES) out.letter ??= `Een bloemenletter kan vanaf ${LETTER_MIN_ROSES} rozen. Kies in stap 01 een groter boeket.`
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
