import { randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";

// Compruebe si un usuario tiene acceso a un item
function hasItemAccess(data, userId, itemId) {
  // Busca el item
  const item = data.items.find(
    (item) => item.id === itemId
  );

  if (!item) {
    return false;
  }

  // Verifica que el usuario existe
  if (item.ownerId === userId) {
    return true;
  }

  // Compruebe el acceso a través de grupos compartidos
  return data.itemShares.some((share) => {
    if (share.itemId !== itemId) {
      return false;
    }

    // Busca el grupo
    const group = data.groups.find(
      (group) => group.id === share.groupId
    );
    if (!group) {
      return false;
    }

    // Los propietarios de grupos tienen acceso a los items compartidos
    if (group.ownerId === userId) {
      return true;
    }

    // Compruebe si el usuario es miembro de un grupo
    return data.groupMembers.some(
      (member) =>
        member.groupId === group.id &&
        member.userId === userId
    );
  });
}

// Añadir una nota a un elemento
export async function addNote(userId, itemId, input) {
  return updateData((data) => {
    // Verifica que el usuario exista
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Verifica el input
    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("INVALID_NOTE_DATA");
    }

    // Verifica que item exista
    const itemExists = data.items.some(
      (item) => item.id === itemId
    );

    if (!itemExists) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Verifica los permisos
    if (!hasItemAccess(data, userId, itemId)) {
      throw new Error("ACCESS_DENIED");
    }

    // Valida contenido de nota
    if (
      typeof input.content !== "string" ||
      input.content.trim() === ""
    ) {
      throw new Error("INVALID_NOTE_CONTENT");
    }

    // Valida calificación
    if (
      !Number.isInteger(input.rating) ||
      input.rating < 1 ||
      input.rating > 5
    ) {
      throw new Error("INVALID_NOTE_RATING");
    }

    const note = {
      id: randomUUID(),
      itemId,
      authorId: userId,
      content: input.content.trim(),
      rating: input.rating,
      createdAt: new Date().toISOString()
    };

    data.notes.push(note);

    return note;
  });
}

// Obtiene las notas de un item
export async function getNotes(userId, itemId) {
  const data = await getData();

  // Verificar que el usuario exista
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Verifica qua el artículo exista
  const itemExists = data.items.some(
    (item) => item.id === itemId
  );

  if (!itemExists) {
    throw new Error("ITEM_NOT_FOUND");
  }

  // Verifica los permisos
  if (!hasItemAccess(data, userId, itemId)) {
    throw new Error("ACCESS_DENIED");
  }

  
  return data.notes
    .filter((note) => note.itemId === itemId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    )
    .map((note) => {
      const author = data.users.find(
        (user) => user.id === note.authorId
      );

      return {
        ...note,
        authorName: author?.displayName ?? "Unknown user"
      };
    });
}
