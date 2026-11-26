import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { RECIPE_SECTIONS, recipeSection } from '../lib/recipeGroups.js'

function MenuGroup({ label, recipes, empty, onChoose }) {
  return (
    <div className="dinner-group">
      <p className="dinner-group-label">{label}</p>
      {recipes.length === 0 ? (
        <p className="dinner-empty">{empty}</p>
      ) : (
        recipes.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            className="dinner-option"
            onClick={() => onChoose(recipe.id)}
          >
            <span>{recipe.title}</span>
            <span>{recipe.minutes ? `${recipe.minutes} min` : ''}</span>
          </button>
        ))
      )}
    </div>
  )
}

export default function DinnerPicker({ dayLabel, recipes, onChoose }) {
  const [open, setOpen] = useState(false)
  const [dropUp, setDropUp] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef(null)
  const searchRef = useRef(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return undefined
    searchRef.current?.focus()
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const matches = needle
      ? recipes.filter((recipe) => recipe.title.toLowerCase().includes(needle))
      : recipes
    return [...matches].sort((a, b) => a.title.localeCompare(b.title))
  }, [query, recipes])

  const grouped = RECIPE_SECTIONS.map((section) => ({
    ...section,
    recipes: filtered.filter((recipe) => recipeSection(recipe) === section.id),
  }))

  function choose(id) {
    onChoose(id)
    setQuery('')
    setOpen(false)
  }

  function toggle() {
    setOpen((value) => {
      const next = !value
      if (next && rootRef.current) {
        const rect = rootRef.current.getBoundingClientRect()
        const spaceBelow = window.innerHeight - rect.bottom
        setDropUp(spaceBelow < 320 && rect.top > spaceBelow)
      }
      return next
    })
  }

  return (
    <div className={open ? `dinner-picker open${dropUp ? ' drop-up' : ''}` : 'dinner-picker'} ref={rootRef}>
      <button
        type="button"
        className="dinner-picker-toggle"
        aria-expanded={open}
        aria-controls={listId}
        onClick={toggle}
      >
        <span>Choose a dinner</span>
        <span className="dinner-caret" aria-hidden="true" />
      </button>
      {open && (
        <div className="dinner-menu" id={listId} role="group" aria-label={`Dinner for ${dayLabel}`}>
          <input
            ref={searchRef}
            className="dinner-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dinners"
            aria-label={`Search dinners for ${dayLabel}`}
          />
          <div className="dinner-menu-scroll">
            {grouped.map((section) =>
              section.recipes.length === 0 && section.id !== 'yours' ? null : (
                <MenuGroup
                  key={section.id}
                  label={section.label}
                  recipes={section.recipes}
                  empty={
                    section.id === 'yours'
                      ? query
                        ? 'None of your recipes match.'
                        : 'Recipes you add show up here.'
                      : 'No dinners match.'
                  }
                  onChoose={choose}
                />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  )
}
