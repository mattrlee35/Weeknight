import { useEffect, useRef } from 'react'
import { DAYS } from '../lib/dates.js'
import { recipeKind } from '../lib/recipeGroups.js'

export default function RecipeDetail({ recipe, recipes, plan, weekLabel, onClose, onAssign, onEdit, onDelete }) {
  const closeRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="modal-back" onClick={onClose}>
      <article
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recipe-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-toolbar">
          <button type="button" className="modal-close" onClick={onClose} ref={closeRef} aria-label="Close">
            ×
          </button>
        </div>
        <div className="modal-body">
        <div className="panel-head">
          <div>
            <span className={recipe.source === 'default' ? 'tag' : 'tag yours'}>
              {recipeKind(recipe).label}
            </span>
            <h2 id="recipe-title">{recipe.title}</h2>
            <p className="meta">
              {recipe.minutes ? `${recipe.minutes} min` : 'Time varies'}
              {recipe.servings ? ` · serves ${recipe.servings}` : ''}
            </p>
          </div>
        </div>
        {recipe.summary && <p>{recipe.summary}</p>}

        <h3 className="group-label">Add to {weekLabel}</h3>
        <div className="day-picks">
          {DAYS.map((day) => {
            const currentId = plan[day.key]
            const active = currentId === recipe.id
            const other = recipes.find((item) => item.id === currentId)
            return (
              <button
                key={day.key}
                type="button"
                className={active ? 'day-chip on' : 'day-chip'}
                aria-pressed={active}
                title={
                  active
                    ? `Remove from ${day.label}`
                    : other
                      ? `Replace ${other.title}`
                      : `Add to ${day.label}`
                }
                onClick={() => onAssign(day.key, active ? null : recipe.id)}
              >
                {day.short}
              </button>
            )
          })}
        </div>

        <h3 className="group-label">Ingredients</h3>
        <ul className="plain-list">
          {recipe.ingredients.map((item) => (
            <li key={item.id}>{[item.amount, item.unit, item.name].filter(Boolean).join(' ')}</li>
          ))}
        </ul>

        {recipe.steps.length > 0 && (
          <>
            <h3 className="group-label">Steps</h3>
            <ol className="plain-list steps">
              {recipe.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </>
        )}

        <div className="button-row">
          <button type="button" className="btn secondary" onClick={onEdit}>Edit</button>
          <button type="button" className="btn danger" onClick={onDelete}>Delete</button>
        </div>
        </div>
      </article>
    </div>
  )
}
