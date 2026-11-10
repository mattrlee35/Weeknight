import { useMemo, useState } from 'react'

function RecipeCard({ recipe, onOpen }) {
  return (
    <button type="button" className="recipe-card" onClick={() => onOpen(recipe.id)}>
      <span className={recipe.source === 'default' ? 'tag' : 'tag yours'}>
        {recipe.source === 'default' ? 'Starter' : 'Yours'}
      </span>
      <h3>{recipe.title}</h3>
      <p>{recipe.summary || 'No description yet.'}</p>
      <span className="meta">
        {recipe.minutes ? `${recipe.minutes} min` : 'Time varies'}
        {recipe.servings ? ` · serves ${recipe.servings}` : ''}
        {` · ${recipe.ingredients.length} ${recipe.ingredients.length === 1 ? 'ingredient' : 'ingredients'}`}
      </span>
    </button>
  )
}

export default function RecipeLibrary({ recipes, missingDefaults, onOpen, onCreate, onRestore }) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return recipes
    return recipes.filter((recipe) =>
      `${recipe.title} ${recipe.summary}`.toLowerCase().includes(needle),
    )
  }, [query, recipes])
  const mine = filtered.filter((recipe) => recipe.source !== 'default')
  const starters = filtered.filter((recipe) => recipe.source === 'default')

  return (
    <section aria-labelledby="recipes-heading">
      <div className="panel-head">
        <div>
          <h2 id="recipes-heading">Recipes</h2>
          <p className="meta">Starter dinners are already here. Add any meal you actually cook.</p>
        </div>
        <div className="button-row">
          {missingDefaults && (
            <button type="button" className="btn secondary" onClick={onRestore}>
              Restore starters
            </button>
          )}
          <button type="button" className="btn" onClick={onCreate}>
            Add a recipe
          </button>
        </div>
      </div>
      <label className="search">
        <span className="sr-only">Search recipes</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search recipes"
        />
      </label>
      {filtered.length === 0 ? (
        <p className="hint">No recipes match that search.</p>
      ) : (
        <>
          <h3 className="group-label">Your recipes</h3>
          {mine.length === 0 ? (
            <p className="hint">Recipes you add will show up here.</p>
          ) : (
            <div className="recipe-grid">
              {mine.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} onOpen={onOpen} />
              ))}
            </div>
          )}
          <h3 className="group-label">Starter dinners</h3>
          <div className="recipe-grid">
            {starters.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} onOpen={onOpen} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
