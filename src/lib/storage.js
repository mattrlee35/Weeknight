import { defaultRecipes } from '../data/defaultRecipes.js'

const KEY = 'weeknight-v1'
const CHICKEN_PACK = 2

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
    let recipes = data.recipes
    let chickenPack = Number(data.chickenPack) || 0
    if (chickenPack < CHICKEN_PACK) {
      const ids = new Set(recipes.map((recipe) => recipe.id))
      const added = defaultRecipes.filter((recipe) => recipe.id.startsWith('ck-') && !ids.has(recipe.id))
      recipes = [...recipes, ...added]
      chickenPack = CHICKEN_PACK
    }
    return {
      recipes,
      plans: data.plans && typeof data.plans === 'object' ? data.plans : {},
      checks: data.checks && typeof data.checks === 'object' ? data.checks : {},
      chickenPack,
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
