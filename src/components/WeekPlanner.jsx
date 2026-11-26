import { useEffect, useRef, useState } from 'react'
import { DAYS, addDays, formatDayDate, formatWeekRange, isSameDay, startOfWeek, toWeekKey } from '../lib/dates.js'
import DinnerPicker from './DinnerPicker.jsx'
import GroceryList from './GroceryList.jsx'

export function WeekSwitcher({ weekStart, today, onPrev, onNext, onToday }) {
  const showingThisWeek = toWeekKey(weekStart) === toWeekKey(startOfWeek(today))
  return (
    <div className="week-switch">
      <button type="button" onClick={onPrev} aria-label="Previous week">
        ‹
      </button>
      <p>
        <span>Week of</span>
        <strong>{formatWeekRange(weekStart)}</strong>
      </p>
      <button type="button" onClick={onNext} aria-label="Next week">
        ›
      </button>
      <button type="button" className="this-week" onClick={onToday} disabled={showingThisWeek}>
        This week
      </button>
    </div>
  )
}

export default function WeekPlanner({
  weekStart,
  recipes,
  plan,
  items,
  checks,
  onPrev,
  onNext,
  onToday,
  onAssign,
  onClearWeek,
  onRandomize,
  onToggle,
  onUncheckAll,
  onOpenShopping,
  onOpenRecipe,
  today,
}) {
  const planned = DAYS.filter((day) => recipes.some((recipe) => recipe.id === plan[day.key])).length
  const weekLabel = formatWeekRange(weekStart)
  const [toast, setToast] = useState(null)
  const cancelRef = useRef(null)
  const openNights = DAYS.length - planned

  useEffect(() => {
    setToast(null)
  }, [weekStart])

  useEffect(() => {
    if (!toast) return
    cancelRef.current?.focus()
    function onKey(event) {
      if (event.key === 'Escape') setToast(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [toast])

  function askClear() {
    if (!planned) return
    setToast('clear')
  }

  function askRandom() {
    if (!recipes.length) {
      setToast('none')
      return
    }
    if (!planned) {
      setToast('fill')
      return
    }
    setToast('random')
  }

  return (
    <div className="plan-layout">
      <section aria-labelledby="plan-heading">
        <div className="panel-head">
          <div>
            <h2 id="plan-heading">This week’s dinners</h2>
            <p className="meta">
              {planned === 0 ? 'No dinners planned yet' : planned === 1 ? '1 dinner planned' : `${planned} dinners planned`}
            </p>
          </div>
          <div className="button-row week-actions">
            <WeekSwitcher weekStart={weekStart} today={today} onPrev={onPrev} onNext={onNext} onToday={onToday} />
            <div className="week-tools">
              {planned > 0 && (
                <button type="button" className="btn ghost" onClick={askClear}>
                  Clear week
                </button>
              )}
              <button type="button" className="btn secondary" onClick={askRandom}>
                Random Meals
              </button>
            </div>
          </div>
        </div>
        {planned === 0 && (
          <p className="hint">Pick a dinner for each night, hit Random Meals to fill the week, or add your own under Recipes. The grocery list follows this week.</p>
        )}
        <div className="days">
          {DAYS.map((day, index) => {
            const date = addDays(weekStart, index)
            const recipe = recipes.find((item) => item.id === plan[day.key])
            const missing = plan[day.key] && !recipe
            return (
              <article key={day.key} className={isSameDay(date, today) ? 'day today' : 'day'}>
                <header className="day-head">
                  <h3>{day.label}</h3>
                  <p>{formatDayDate(date)}{isSameDay(date, today) ? ' · Today' : ''}</p>
                </header>
                <div className="day-choice">
                  {!recipe && (
                    <DinnerPicker
                      dayLabel={day.label}
                      recipes={recipes}
                      onChoose={(recipeId) => onAssign(day.key, recipeId)}
                    />
                  )}
                  {recipe && (
                    <button type="button" className="day-recipe" onClick={() => onOpenRecipe(recipe.id)}>
                      <strong>{recipe.title}</strong>
                      <span>
                        {recipe.minutes ? `${recipe.minutes} min` : 'Time varies'}
                        {recipe.servings ? ` · serves ${recipe.servings}` : ''}
                      </span>
                    </button>
                  )}
                  {missing && <p className="hint">That recipe was deleted.</p>}
                </div>
                {(recipe || missing) && (
                  <button type="button" className="text-button day-remove" onClick={() => onAssign(day.key, null)}>
                    Remove
                  </button>
                )}
              </article>
            )
          })}
        </div>
      </section>
      <GroceryList
        compact
        items={items}
        checks={checks}
        weekLabel={weekLabel}
        onToggle={onToggle}
        onUncheckAll={onUncheckAll}
        onOpenShopping={onOpenShopping}
      />
      {toast === 'clear' && (
        <div className="toast" role="alertdialog" aria-labelledby="clear-toast-title">
          <p id="clear-toast-title">Remove every dinner from this week?</p>
          <div className="toast-actions toast-choices">
            <button type="button" className="toast-finish" onClick={() => setToast(null)} ref={cancelRef}>
              Keep week
            </button>
            <button
              type="button"
              className="toast-confirm"
              onClick={() => {
                setToast(null)
                onClearWeek()
              }}
            >
              Clear week
            </button>
          </div>
        </div>
      )}
      {toast === 'none' && (
        <div className="toast" role="alertdialog" aria-labelledby="none-toast-title">
          <p id="none-toast-title">There aren’t any dinners to choose yet.</p>
          <div className="toast-actions toast-choices">
            <button type="button" className="toast-finish" onClick={() => setToast(null)} ref={cancelRef}>
              Okay
            </button>
          </div>
        </div>
      )}
      {toast === 'fill' && (
        <div className="toast" role="alertdialog" aria-labelledby="fill-toast-title">
          <p id="fill-toast-title">Fill every night with a random dinner?</p>
          <div className="toast-actions toast-choices">
            <button type="button" className="toast-finish" onClick={() => setToast(null)} ref={cancelRef}>
              Keep week
            </button>
            <button
              type="button"
              className="toast-confirm"
              onClick={() => {
                setToast(null)
                onRandomize('all')
              }}
            >
              Randomize all
            </button>
          </div>
        </div>
      )}
      {toast === 'random' && (
        <div className="toast" role="alertdialog" aria-labelledby="random-toast-title">
          <p id="random-toast-title">
            {openNights > 0 ? 'Fill the open nights, or replace them all?' : 'Replace every dinner this week?'}
          </p>
          <div className="toast-actions toast-choices">
            <button
              type="button"
              className="toast-finish"
              onClick={() => {
                setToast(null)
                if (openNights > 0) onRandomize('fill')
              }}
              ref={cancelRef}
            >
              {openNights > 0 ? 'Finish the week' : 'Keep meals'}
            </button>
            <button
              type="button"
              className="toast-confirm"
              onClick={() => {
                setToast(null)
                onRandomize('all')
              }}
            >
              Randomize all
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
