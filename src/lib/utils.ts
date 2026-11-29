import { createCn } from 'cn/config'

/**
 * Class-merger die de FLORES.-tokens kent. Zonder deze uitbreiding ziet `cn`
 * bv. `text-pill` aan voor een kleur en gooit het die weg naast `text-ink`.
 * Nieuwe token in index.css? Voeg hem hier toe.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [
        { text: ['hero', 'display-xl', 'display-lg', 'display-md', 'numeral', 'script-lg', 'lead', 'pill', 'nav', 'label'] },
      ],
      tracking: [{ tracking: ['pill', 'nav', 'label'] }],
      shadow: [{ shadow: ['logo', 'panel', 'float', 'rose'] }],
      rounded: [{ rounded: ['panel', 'card', 'section', 'arch'] }],
    },
  },
})
