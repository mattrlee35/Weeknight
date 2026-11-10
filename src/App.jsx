import { useCallback, useEffect, useMemo, useState } from 'react'
import { defaultRecipes } from './data/defaultRecipes.js'
import RecipeDetail from './components/RecipeDetail.jsx'
import RecipeForm from './components/RecipeForm.jsx'
import RecipeLibrary from './components/RecipeLibrary.jsx'
import GroceryList from './components/GroceryList.jsx'
import WeekPlanner, { WeekSwitcher } from './components/WeekPlanner.jsx'
import { DAYS, addDays, formatWeekRange, startOfWeek, toWeekKey } from './lib/dates.js'
import { buildGroceryList } from './lib/grocery.js'
import { blankRecipe, freshState, loadState, saveState } from './lib/storage.js'

const VIEWS = [
  { id: 'plan', label: 'This week' },
  { id: 'recipes', label: 'Recipes' },
  { id: 'groceries', label: 'Groceries' },
]

function shuffleRecipes(recipes) {
  const pool = [...recipes]
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = pool[i]
    pool[i] = pool[j]
    pool[j] = swap
  }
  return pool
}

function cleanRecipe(recipe) {
  return {
    id: recipe.id,
    title: recipe.title.trim(),
    summary: recipe.summary.trim(),
    minutes: Number(recipe.minutes) || 0,
    servings: Number(recipe.servings) || 0,
    source: recipe.source === 'default' ? 'default' : 'custom',
    createdAt: recipe.createdAt || Date.now(),
    ingredients: recipe.ingredients
      .map((item) => ({
        id: item.id,
        amount: String(item.amount ?? '').trim(),
        unit: String(item.unit ?? '').trim(),
        name: item.name.trim(),
      }))
      .filter((item) => item.name),
    steps: recipe.steps.map((step) => step.trim()).filter(Boolean),
  }
}

export default function App() {
  const [data, setData] = useState(() => loadState() || freshState())
  const [today] = useState(() => new Date())
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today))
  const [view, setView] = useState('plan')
  const [activeRecipeId, setActiveRecipeId] = useState(null)
  const [editor, setEditor] = useState(null)

  useEffect(() => {
    saveState(data)
  }, [data])

  const weekKey = toWeekKey(weekStart)
  const plan = data.plans[weekKey] || {}
  const checks = data.checks[weekKey] || {}
  const weekLabel = formatWeekRange(weekStart)
  const items = useMemo(
    () => buildGroceryList(data.recipes, data.plans[weekKey] || {}),
    [data.recipes, data.plans, weekKey],
  )
  const activeRecipe = data.recipes.find((recipe) => recipe.id === activeRecipeId) || null
  const missingDefaults = defaultRecipes.some((recipe) => !data.recipes.some((item) => item.id === recipe.id))

  const closeRecipe = useCallback(() => setActiveRecipeId(null), [])

  function assign(dayKey, recipeId) {
    setData((current) => {
      const days = { ...(current.plans[weekKey] || {}) }
      if (recipeId) days[dayKey] = recipeId
      else delete days[dayKey]
      return { ...current, plans: { ...current.plans, [weekKey]: days } }
    })
  }

  function clearWeek() {
    setData((current) => ({ ...current, plans: { ...current.plans, [weekKey]: {} } }))
  }

  function randomizeWeek(mode = 'all') {
    const recipes = data.recipes
    if (!recipes.length) return
    const kept = {}
    if (mode === 'fill') {
      for (const day of DAYS) {
        const id = plan[day.key]
        if (id && recipes.some((recipe) => recipe.id === id)) kept[day.key] = id
      }
    }
    const used = new Set(Object.values(kept))
    const available = recipes.filter((recipe) => !used.has(recipe.id))
    const pool = shuffleRecipes(available.length ? available : recipes)
    const days = { ...kept }
    let cursor = 0
    for (const day of DAYS) {
      if (days[day.key]) continue
      days[day.key] = pool[cursor % pool.length].id
      cursor += 1
    }
    setData((current) => ({ ...current, plans: { ...current.plans, [weekKey]: days } }))
  }

  function toggleCheck(itemKey) {
    setData((current) => {
      const weekChecks = { ...(current.checks[weekKey] || {}) }
      if (weekChecks[itemKey]) delete weekChecks[itemKey]
      else weekChecks[itemKey] = true
      return { ...current, checks: { ...current.checks, [weekKey]: weekChecks } }
    })
  }

  function uncheckAll() {
    setData((current) => ({ ...current, checks: { ...current.checks, [weekKey]: {} } }))
  }

  function saveRecipe(recipe) {
    const cleaned = cleanRecipe(recipe)
    setData((current) => {
      const exists = current.recipes.some((item) => item.id === cleaned.id)
      return {
        ...current,
        recipes: exists
          ? current.recipes.map((item) => (item.id === cleaned.id ? cleaned : item))
          : [cleaned, ...current.recipes],
      }
    })
    setEditor(null)
    setView('recipes')
    setActiveRecipeId(cleaned.id)
  }

  function deleteRecipe(recipe) {
    if (!window.confirm(`Delete ${recipe.title}? It will also come off your weekly plans.`)) return
    setData((current) => {
      const plans = {}
      for (const [key, days] of Object.entries(current.plans)) {
        plans[key] = {}
        for (const [day, recipeId] of Object.entries(days)) {
          if (recipeId !== recipe.id) plans[key][day] = recipeId
        }
      }
      return {
        ...current,
        recipes: current.recipes.filter((item) => item.id !== recipe.id),
        plans,
      }
    })
    setActiveRecipeId(null)
  }

  function restoreDefaults() {
    setData((current) => {
      const ids = new Set(current.recipes.map((recipe) => recipe.id))
      const missing = defaultRecipes.filter((recipe) => !ids.has(recipe.id))
      return { ...current, recipes: [...current.recipes, ...missing] }
    })
  }

  function editRecipe(recipe) {
    setActiveRecipeId(null)
    setEditor({
      ...recipe,
      ingredients: recipe.ingredients.map((item) => ({ ...item })),
      steps: [...recipe.steps],
    })
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <h1>Weeknight</h1>
            <p className="tagline">Pick dinners, plan the week, and shop from one list.</p>
          </div>
          <nav className="nav" aria-label="Sections">
            {VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={view === item.id && !editor ? 'page' : undefined}
                onClick={() => {
                  setEditor(null)
                  setView(item.id)
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="shell">
        {editor ? (
          <RecipeForm
            key={editor.id}
            initial={editor}
            isNew={Boolean(editor.isNew)}
            onSave={saveRecipe}
            onCancel={() => setEditor(null)}
          />
        ) : view === 'plan' ? (
          <WeekPlanner
            weekStart={weekStart}
            recipes={data.recipes}
            plan={plan}
            items={items}
            checks={checks}
            onPrev={() => setWeekStart((start) => addDays(start, -7))}
            onNext={() => setWeekStart((start) => addDays(start, 7))}
            onToday={() => setWeekStart(startOfWeek(today))}
            onAssign={assign}
            onClearWeek={clearWeek}
            onRandomize={randomizeWeek}
            onToggle={toggleCheck}
            onUncheckAll={uncheckAll}
            onOpenShopping={() => setView('groceries')}
            onOpenRecipe={setActiveRecipeId}
            today={today}
          />
        ) : view === 'recipes' ? (
          <RecipeLibrary
            recipes={data.recipes}
            missingDefaults={missingDefaults}
            onOpen={setActiveRecipeId}
            onCreate={() => setEditor(blankRecipe())}
            onRestore={restoreDefaults}
          />
        ) : (
          <div className="grocery-page">
            <WeekSwitcher
              weekStart={weekStart}
              today={today}
              onPrev={() => setWeekStart((start) => addDays(start, -7))}
              onNext={() => setWeekStart((start) => addDays(start, 7))}
              onToday={() => setWeekStart(startOfWeek(today))}
            />
            <GroceryList
              items={items}
              checks={checks}
              weekLabel={weekLabel}
              onToggle={toggleCheck}
              onUncheckAll={uncheckAll}
            />
          </div>
        )}
      </main>
      {activeRecipe && !editor && (
        <RecipeDetail
          recipe={activeRecipe}
          recipes={data.recipes}
          plan={plan}
          weekLabel={weekLabel}
          onClose={closeRecipe}
          onAssign={assign}
          onEdit={() => editRecipe(activeRecipe)}
          onDelete={() => deleteRecipe(activeRecipe)}
        />
      )}
    </>
  )
}
