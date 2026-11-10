import { useState } from 'react'

export default function GroceryList({
  items,
  checks,
  weekLabel,
  onToggle,
  onUncheckAll,
  onOpenShopping,
  compact = false,
}) {
  const [copyState, setCopyState] = useState('')
  const doneCount = items.filter((item) => checks[item.key]).length

  async function copyList() {
    const pending = items.filter((item) => !checks[item.key])
    const lines = pending.length ? pending : items
    const text = [
      `Grocery list · ${weekLabel}`,
      ...lines.map((item) => `${checks[item.key] ? '✓' : '•'} ${item.label}`),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopyState(pending.length ? 'Copied' : 'Copied the checked list')
    } catch {
      setCopyState('Could not copy')
    }
    window.setTimeout(() => setCopyState(''), 2000)
  }

  return (
    <section className={compact ? 'panel grocery' : 'panel grocery grocery-full'} aria-labelledby="grocery-heading">
      <div className="panel-head">
        <div>
          <h2 id="grocery-heading">Grocery list</h2>
          <p className="meta">
            {items.length === 0
              ? 'Nothing to buy yet'
              : `${doneCount} of ${items.length} in the cart`}
          </p>
        </div>
        {items.length > 0 && (
          <div className="button-row">
            <button type="button" className="btn secondary" onClick={copyList}>
              {copyState || 'Copy'}
            </button>
            {doneCount > 0 && (
              <button type="button" className="btn ghost" onClick={onUncheckAll}>
                Uncheck
              </button>
            )}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="hint">Plan a dinner and its ingredients will show up here. The same item from two nights is combined.</p>
      ) : (
        <ul className="grocery-list">
          {items.map((item) => {
            const checked = Boolean(checks[item.key])
            return (
              <li key={item.key}>
                <label className={checked ? 'grocery-item done' : 'grocery-item'}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(item.key)}
                  />
                  <span className="g-name">{item.label}</span>
                </label>
              </li>
            )
          })}
        </ul>
      )}

      <p className="fine-print">Amounts match each recipe as written. Planning the same dinner twice adds the ingredients twice.</p>
      {compact && onOpenShopping && items.length > 0 && (
        <button type="button" className="text-button" onClick={onOpenShopping}>
          Open the shopping view
        </button>
      )}
    </section>
  )
}
