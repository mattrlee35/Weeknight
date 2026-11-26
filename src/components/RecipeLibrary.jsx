import { useEffect, useMemo, useRef, useState } from 'react'
import { RECIPE_SECTIONS, recipeSection } from '../lib/recipeGroups.js'

const MEAT_FILTERS = RECIPE_SECTIONS.filter((section) => section.id !== 'yours')

function RecipeRow({ recipe, onOpen }) {
  return (
    <button type="button" className="recipe-row" onClick={() => onOpen(recipe.id)}>
      <span className="recipe-row-main">
        <strong>{recipe.title}</strong>
        {recipe.summary ? <span className="recipe-row-summary">{recipe.summary}</span> : null}
      </span>
      <span className="recipe-row-time">{recipe.minutes ? `${recipe.minutes} min` : 'Time varies'}</span>
    </button>
  )
}

function filterLabel(meatIds) {
  if (meatIds.size === 0) return 'All types'
  const names = MEAT_FILTERS.filter((item) => meatIds.has(item.id)).map((item) => item.label)
  if (names.length === 1) return names[0]
  return `${names.length} types`
}

export default function RecipeLibrary({ recipes, missingDefaults, onOpen, onCreate, onRestore }) {
  const [query, setQuery] = useState('')
  const [openIds, setOpenIds] = useState(() => new Set(['yours']))
  const [meatIds, setMeatIds] = useState(() => new Set())
  const [filterOpen, setFilterOpen] = useState(false)
  const filterRef = useRef(null)
  const searching = query.trim().length > 0
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return recipes.filter((recipe) => {
      if (meatIds.size > 0 && !meatIds.has(recipeSection(recipe))) return false
      if (!needle) return true
      return `${recipe.title} ${recipe.summary}`.toLowerCase().includes(needle)
    })
  }, [meatIds, query, recipes])
  const grouped = RECIPE_SECTIONS.map((section) => ({
    ...section,
    recipes: filtered
      .filter((recipe) => recipeSection(recipe) === section.id)
      .sort((a, b) => a.title.localeCompare(b.title)),
  })).filter((section) => {
    if (meatIds.size > 0 && section.id !== 'yours' && !meatIds.has(section.id)) return false
    if (searching) return section.recipes.length > 0
    return section.id === 'yours' || section.recipes.length > 0
  })

  useEffect(() => {
    if (!filterOpen) return undefined
    function onPointerDown(event) {
      if (!filterRef.current?.contains(event.target)) setFilterOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setFilterOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [filterOpen])

  function toggleMeat(id) {
    setMeatIds((current) => {
      const next = current.size === 0 ? new Set(MEAT_FILTERS.map((item) => item.id)) : new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      if (next.size === 0 || next.size === MEAT_FILTERS.length) return new Set()
      return next
    })
  }

  function toggle(id) {
    setOpenIds((current) => (current.has(id) ? new Set() : new Set([id])))
  }

  const selected = grouped.find((section) => openIds.has(section.id))

  return (
    <section aria-labelledby="recipes-heading">
      <div className="panel-head">
        <div>
          <h2 id="recipes-heading">Recipes</h2>
          <p className="meta">Dinners are grouped by meat. Add any meal you actually cook.</p>
        </div>
        <div className="button-row">
          {missingDefaults && (
            <button type="button" className="btn secondary" onClick={onRestore}>
              Restore dinners
            </button>
          )}
          <button type="button" className="btn" onClick={onCreate}>
            Add a recipe
          </button>
        </div>
      </div>
      <div className="recipe-tools">
        <label className="search">
          <span className="sr-only">Search recipes</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search recipes"
          />
        </label>
        <div className={filterOpen ? 'meat-filter open' : 'meat-filter'} ref={filterRef}>
          <button
            type="button"
            className="meat-filter-toggle"
            aria-expanded={filterOpen}
            aria-haspopup="listbox"
            onClick={() => setFilterOpen((open) => !open)}
          >
            <span>{filterLabel(meatIds)}</span>
            <span className="dinner-caret" aria-hidden="true" />
          </button>
          {filterOpen && (
            <div className="meat-filter-menu" role="listbox" aria-label="Meat types" aria-multiselectable="true">
              <label className="meat-filter-option">
                <input type="checkbox" checked={meatIds.size === 0} onChange={() => setMeatIds(new Set())} />
                <span>All types</span>
              </label>
              {MEAT_FILTERS.map((item) => (
                <label className="meat-filter-option" key={item.id}>
                  <input
                    type="checkbox"
                    checked={meatIds.size === 0 || meatIds.has(item.id)}
                    onChange={() => toggleMeat(item.id)}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
      {grouped.length === 0 ? (
        <p className="hint">No recipes match that search.</p>
      ) : (
        <div className="recipe-board">
          <div className="recipe-groups">
            {grouped.map((section) => {
              const open = selected?.id === section.id
              const count = section.recipes.length
              return (
                <div className={open ? 'recipe-section open' : 'recipe-section'} key={section.id}>
                  <button
                    type="button"
                    className="recipe-section-toggle"
                    aria-expanded={open}
                    onClick={() => toggle(section.id)}
                  >
                    <span className="recipe-section-label">
                      <span className="recipe-section-title">{section.label}</span>
                      <span className="meta">
                        {count === 0 ? 'None yet' : `${count} ${count === 1 ? 'dinner' : 'dinners'}`}
                      </span>
                    </span>
                    <span className="section-caret" aria-hidden="true" />
                  </button>
                </div>
              )
            })}
          </div>
          {selected && selected.recipes.length === 0 && (
            <p className="hint recipe-section-empty">Recipes you add show up here.</p>
          )}
          {selected && selected.recipes.length > 0 && (
            <div className="recipe-list">
              {selected.recipes.map((recipe) => (
                <RecipeRow key={recipe.id} recipe={recipe} onOpen={onOpen} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
