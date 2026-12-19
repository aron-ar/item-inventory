export function normalizeItemInput(input) {
  return {
    name: input.name.trim(),
    description: input.description?.trim() || null,
    categoryId: input.categoryId,
    location: input.location.trim(),
    quantity: input.quantity,
    brand: input.brand?.trim() || null,
    model: input.model?.trim() || null,
    condition: input.condition,
    managementDecision: input.managementDecision,
    purchaseDate: input.purchaseDate || null,
    purchasePrice: input.purchasePrice ?? null,
    purchaseCurrency: input.purchaseCurrency || null
  };
}
