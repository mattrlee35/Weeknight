import { defaultRecipes } from '../data/defaultRecipes.js'

const KEY = 'weeknight-v1'
const CHICKEN_PACK = 2
const MEAT_PACK = 3

function mergePack(recipes, savedVersion, version, match) {
  let pack = Number(savedVersion) || 0
  if (pack >= version) return { recipes, pack }
  const ids = new Set(recipes.map((recipe) => recipe.id))
  const added = defaultRecipes.filter((recipe) => match(recipe.id) && !ids.has(recipe.id))
  return { recipes: [...recipes, ...added], pack: version }
}

function isRecipe(recipe) {
  return Boolean(
    recipe &&
      typeof recipe.id === 'string' &&
      typeof recipe.title === 'string' &&
      Array.isArray(recipe.ingredients) &&
      Array.isArray(recipe.steps),
  )
}

export function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!data || !Array.isArray(data.recipes) || !data.recipes.every(isRecipe)) return null
    const chicken = mergePack(data.recipes, data.chickenPack, CHICKEN_PACK, (id) => id.startsWith('ck-'))
    const meat = mergePack(
      chicken.recipes,
      data.meatPack,
      MEAT_PACK,
      (id) => /^(bf-|pk-|ty-|sf-|vg-)/.test(id),
    )
    // The first meat pack briefly included bf-broccoli, a duplicate of the starter Beef and Broccoli.
    const recipes =
      (Number(data.meatPack) || 0) < MEAT_PACK
        ? meat.recipes.filter((recipe) => recipe.id !== 'bf-broccoli')
        : meat.recipes
    return {
      recipes,
      plans: data.plans && typeof data.plans === 'object' ? data.plans : {},
      checks: data.checks && typeof data.checks === 'object' ? data.checks : {},
      chickenPack: chicken.pack,
      meatPack: meat.pack,
    }
  } catch {
    return null
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // The plan still works for this visit if storage is full or blocked.
  }
}

export function freshState() {
  return {
    recipes: defaultRecipes,
    plans: {},
    checks: {},
    chickenPack: CHICKEN_PACK,
    meatPack: MEAT_PACK,
  }
}

export function blankRecipe() {
  return {
    id: crypto.randomUUID(),
    title: '',
    summary: '',
    minutes: 30,
    servings: 4,
    source: 'custom',
    createdAt: Date.now(),
    isNew: true,
    ingredients: [{ id: crypto.randomUUID(), amount: '', unit: '', name: '' }],
    steps: [],
  }
}
