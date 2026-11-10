import { useState } from 'react'

const UNITS = ['cup', 'tbsp', 'tsp', 'lb', 'oz', 'clove', 'can', 'head']

export default function RecipeForm({ initial, isNew, onSave, onCancel }) {
  const [title, setTitle] = useState(initial.title)
  const [summary, setSummary] = useState(initial.summary)
  const [minutes, setMinutes] = useState(initial.minutes)
  const [servings, setServings] = useState(initial.servings)
  const [ingredients, setIngredients] = useState(initial.ingredients)
  const [stepsText, setStepsText] = useState(initial.steps.join('\n'))
  const [error, setError] = useState('')

  function updateIngredient(id, field, value) {
    setIngredients((list) => list.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  function addIngredient() {
    setIngredients((list) => [...list, { id: crypto.randomUUID(), amount: '', unit: '', name: '' }])
  }

  function removeIngredient(id) {
    setIngredients((list) => (list.length === 1 ? list : list.filter((item) => item.id !== id)))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError('Give the recipe a name.')
      return
    }
    if (!ingredients.some((item) => item.name.trim())) {
      setError('Add at least one ingredient.')
      return
    }
    onSave({
      ...initial,
      title,
      summary,
      minutes,
      servings,
      ingredients,
      steps: stepsText.split('\n'),
      isNew: undefined,
    })
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <div className="panel-head">
        <div>
          <h2>{isNew ? 'New recipe' : 'Edit recipe'}</h2>
          <p className="meta">Use familiar ingredient names, like onion or olive oil, so the grocery list can combine them.</p>
        </div>
      </div>
      <div className="form-grid">
        <label>
          Name
          <input value={title} onChange={(event) => setTitle(event.target.value)} required />
        </label>
        <label className="span-2">
          Short description
          <input
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            placeholder="What is this dinner like?"
          />
        </label>
        <label>
          Minutes
          <input
            type="number"
            min="0"
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
          />
        </label>
        <label>
          Servings
          <input
            type="number"
            min="1"
            value={servings}
            onChange={(event) => setServings(event.target.value)}
          />
        </label>
      </div>

      <fieldset>
        <legend>Ingredients</legend>
        {ingredients.map((item) => (
          <div className="ing-row" key={item.id}>
            <input
              aria-label="Amount"
              value={item.amount}
              inputMode="decimal"
              placeholder="1"
              autoComplete="off"
              onChange={(event) => updateIngredient(item.id, 'amount', event.target.value)}
            />
            <input
              aria-label="Unit"
              value={item.unit}
              placeholder="cup"
              list="units"
              autoComplete="off"
              onChange={(event) => updateIngredient(item.id, 'unit', event.target.value)}
            />
            <input
              className="ing-name"
              aria-label="Ingredient"
              value={item.name}
              placeholder="onion"
              autoComplete="off"
              onChange={(event) => updateIngredient(item.id, 'name', event.target.value)}
            />
            <button type="button" className="icon-button" onClick={() => removeIngredient(item.id)} aria-label="Remove ingredient">
              ×
            </button>
          </div>
        ))}
        <datalist id="units">
          {UNITS.map((unit) => (
            <option key={unit} value={unit} />
          ))}
        </datalist>
        <button type="button" className="btn secondary" onClick={addIngredient}>
          Add ingredient
        </button>
      </fieldset>

      <label>
        Steps, one per line
        <textarea
          rows="5"
          value={stepsText}
          onChange={(event) => setStepsText(event.target.value)}
          placeholder={'Heat the oven to 425°F.\nRoast until the chicken is cooked through.'}
        />
      </label>

      {error && <p className="form-error">{error}</p>}
      <div className="button-row">
        <button type="submit" className="btn">Save recipe</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
