import { DAYS } from './dates.js'

const UNIT_ALIASES = {
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tbsp: 'tbsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tsp: 'tsp',
  pound: 'lb',
  pounds: 'lb',
  lbs: 'lb',
  lb: 'lb',
  ounce: 'oz',
  ounces: 'oz',
  oz: 'oz',
  cup: 'cup',
  cups: 'cup',
  clove: 'clove',
  cloves: 'clove',
  can: 'can',
  cans: 'can',
  head: 'head',
  heads: 'head',
}

const SHORT_UNITS = new Set(['tbsp', 'tsp', 'lb', 'oz', 'g', 'kg', 'ml'])

export function parseAmount(value) {
  const text = String(value ?? '').trim()
  if (!text) return null
  if (/^\d+(\.\d+)?$/.test(text)) return Number(text)
  let match = text.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (match) return Number(match[1]) / Number(match[2])
  match = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (match) return Number(match[1]) + Number(match[2]) / Number(match[3])
  return null
}

export function formatAmount(value) {
  const rounded = Math.round(value * 1000) / 1000
  const whole = Math.floor(rounded + 1e-9)
  const fraction = Math.round((rounded - whole) * 1000) / 1000
  const fractions = [
    [0, ''],
    [0.25, '1/4'],
    [0.333, '1/3'],
    [0.5, '1/2'],
    [0.667, '2/3'],
    [0.75, '3/4'],
  ]
  const found = fractions.find(([amount]) => Math.abs(fraction - amount) < 0.02)
  if (!found) {
    return Number.isInteger(rounded) ? String(rounded) : String(Math.round(value * 100) / 100)
  }
  if (!found[1]) return String(whole)
  return whole ? `${whole} ${found[1]}` : found[1]
}

export function normalizeUnit(unit) {
  const key = String(unit ?? '').trim().toLowerCase()
  if (!key) return ''
  return UNIT_ALIASES[key] || key
}

function unitLabel(unit, amount) {
  if (!unit) return ''
  if (SHORT_UNITS.has(unit)) return unit
  if (amount > 1) {
    if (unit === 'cup') return 'cups'
    if (unit === 'clove') return 'cloves'
    if (unit === 'can') return 'cans'
    if (unit === 'head') return 'heads'
    if (!unit.endsWith('s')) return `${unit}s`
  }
  return unit
}

function nameLabel(name, amount, unit) {
  if (unit || amount <= 1 || name.endsWith('s')) return name
  return `${name}s`
}

function lineLabel(bucket) {
  if (bucket.hasNumeric) {
    const amount = formatAmount(bucket.amount)
    const unit = unitLabel(bucket.unit, bucket.amount)
    const name = nameLabel(bucket.name, bucket.amount, bucket.unit)
    const main = [amount, unit, name].filter(Boolean).join(' ')
    if (bucket.notes.length) return `${main} (+ ${bucket.notes.join(', ')})`
    return main
  }
  if (bucket.notes.length) return `${bucket.name}, ${bucket.notes.join(', ')}`
  return bucket.name
}

export function buildGroceryList(recipes, plan) {
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]))
  const buckets = new Map()

  for (const day of DAYS) {
    const recipe = byId.get(plan?.[day.key])
    if (!recipe) continue
    for (const ingredient of recipe.ingredients) {
      const name = ingredient.name.trim()
      if (!name) continue
      const unit = normalizeUnit(ingredient.unit)
      const key = `${name.toLowerCase()}|${unit}`
      let bucket = buckets.get(key)
      if (!bucket) {
        bucket = {
          key,
          name,
          unit,
          amount: 0,
          hasNumeric: false,
          notes: [],
          uses: [],
        }
        buckets.set(key, bucket)
      }
      const amount = parseAmount(ingredient.amount)
      if (amount != null) {
        bucket.amount += amount
        bucket.hasNumeric = true
      } else if (String(ingredient.amount).trim()) {
        const note = String(ingredient.amount).trim()
        if (!bucket.notes.includes(note)) bucket.notes.push(note)
      }
      const use = `${day.short} · ${recipe.title}`
      if (!bucket.uses.includes(use)) bucket.uses.push(use)
    }
  }

  return [...buckets.values()]
    .map((bucket) => ({ ...bucket, label: lineLabel(bucket) }))
    .sort((a, b) => a.label.localeCompare(b.label))
}
