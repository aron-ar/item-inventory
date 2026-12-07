
import { randomUUID } from "node:crypto";
import { updateData } from "../data/dataManager.js";
import { validateItemInput } from "../utils/validators.js";

export async function createItem(userId, input) {
  let createdItem;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Validar los datos del elemento
    const errors = validateItemInput(input, data.categories);

    if (errors.length > 0) {
      const error = new Error("INVALID_ITEM_DATA");
      error.details = errors;
      throw error;
    }

    // Normalizar los campos opcionales
    const itemData = {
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
      purchaseCurrency: input.purchaseCurrency ?? null
    };

    // Generar el elemento
    const now = new Date().toISOString();

    createdItem = {
      id: randomUUID(),
      ownerId: userId,
      ...itemData,
      createdAt: now,
      updatedAt: now
    };

    // Guardar el elemento
    data.items.push(createdItem);
  });

  return createdItem;
}
