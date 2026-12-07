import { randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";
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

    // Validate the input structure.
    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("INVALID_ITEM_DATA");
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



export async function getItems(userId) {
  // Consulta los datos más recientes
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Devolver solo artículos propiedad del usuario
  return data.items.filter(
    (item) => item.ownerId === userId
  );
}





export async function getItemById(userId, itemId) {
  // Consulta los datos más recientes
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Encuentra el artículo solicitado
  const item = data.items.find(
    (item) => item.id === itemId
  );

  if (!item) {
    throw new Error("ITEM_NOT_FOUND");
  }

  // Verificar la titularidad directa
  if (item.ownerId === userId) {
    return item;
  }

  // Comprobar el acceso a través de grupos compartidos
  //data.itemShares.some -> comprueba si existe al menos una relación de compartición que permita al usuario acceder al objeto. Dentro de esa comprobación verificamos si el usuario es propietario del grupo o miembro del mismo.
  const hasGroupAccess = data.itemShares.some((share) => {
    if (share.itemId !== itemId) {
      return false;
    }

    const group = data.groups.find(
      (group) => group.id === share.groupId
    );

    if (!group) {
      return false;
    }

    // El propietario del grupo tiene acceso sin necesidad de un registro GroupMember
    if (group.ownerId === userId) {
      return true;
    }

    // Compruebe si el usuario es miembro del grupo
    return data.groupMembers.some(
      (member) =>
        member.groupId === group.id &&
        member.userId === userId
    );
  });

  if (!hasGroupAccess) {
    throw new Error("ACCESS_DENIED");
  }

  // Devuelva el artículo autorizado
  return item;
}






export async function updateItem(userId, itemId, input) {
  let updatedItem;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Encuentra el artículo
    const item = data.items.find(
      (item) => item.id === itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Verificar la propiedad
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("INVALID_ITEM_DATA");
    }


    // Verifica la versión del elemento (control de versiones)
    // Si alguien modificó el objeto después de que el usuario lo consultó, los timestamps ya no coincidirán. La actualización se rechazará y no se sobrescribirán los cambios anteriores.
    if (
      typeof input.expectedUpdatedAt !== "string" ||
      input.expectedUpdatedAt !== item.updatedAt
    ) {
      throw new Error("ITEM_VERSION_CONFLICT");
    }

    // Validar los datos del nuevo elemento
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

    // Actualiza el elemento conservando su identidad
    updatedItem = {
      ...item,
      ...itemData,
      updatedAt: new Date().toISOString()
    };

    // Reemplaza el elemento existente
    const itemIndex = data.items.findIndex(
      (currentItem) => currentItem.id === itemId
    );

    data.items[itemIndex] = updatedItem;
  });

  return updatedItem;
}








export async function deleteItem(userId, itemId) {
  let deletedItem;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Encuentra el artículo
    const itemIndex = data.items.findIndex(
      (item) => item.id === itemId
    );

    if (itemIndex === -1) {
      throw new Error("ITEM_NOT_FOUND");
    }

    const item = data.items[itemIndex];

    // Verificar la propiedad
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Conserva el elemento eliminado para la respuesta.
    deletedItem = item;

    // Eliminar el elemento
    data.items.splice(itemIndex, 1);

    // Eliminar todas las notas relacionadas
    data.notes = data.notes.filter(
      (note) => note.itemId !== itemId
    );

    // Eliminar todos los enlaces públicos relacionados
    data.publicLinks = data.publicLinks.filter(
      (link) => link.itemId !== itemId
    );

    // Eliminar todas las relaciones de uso compartido
    data.itemShares = data.itemShares.filter(
      (share) => share.itemId !== itemId
    );
  });

  return deletedItem;
}
