const MEAT_KINDS = [
  { id: 'beef', label: 'Beef', match: (recipe) => recipe.id.startsWith('bf-') || /\bbeef\b/i.test(recipe.title) },
  { id: 'pork', label: 'Pork', match: (recipe) => recipe.id.startsWith('pk-') || /\bpork\b|\bbacon\b/i.test(recipe.title) },
  { id: 'chicken', label: 'Chicken', match: (recipe) => recipe.id.startsWith('ck-') || /\bchicken\b/i.test(recipe.title) },
  { id: 'turkey', label: 'Turkey', match: (recipe) => recipe.id.startsWith('ty-') || /\bturkey\b/i.test(recipe.title) },
  { id: 'seafood', label: 'Seafood', match: (recipe) => recipe.id.startsWith('sf-') || /\bsalmon\b|\bshrimp\b|\bfish\b|\bcod\b/i.test(recipe.title) },
]

export const RECIPE_SECTIONS = [
  { id: 'yours', label: 'Your recipes' },
  ...MEAT_KINDS.map(({ id, label }) => ({ id, label })),
  { id: 'vegetarian', label: 'Vegetarian' },
]

export function recipeKind(recipe) {
  if (recipe.source !== 'default') return { id: 'yours', label: 'Yours' }
  const kind = MEAT_KINDS.find((item) => item.match(recipe))
  return kind ? { id: kind.id, label: kind.label } : { id: 'vegetarian', label: 'Vegetarian' }
}

export function recipeSection(recipe) {
  return recipeKind(recipe).id
}
