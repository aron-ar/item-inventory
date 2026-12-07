import { randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";

// Compruebe si un usuario tiene acceso a un elemento
function hasItemAccess(data, userId, itemId) {
  const item = data.items.find(
    (item) => item.id === itemId
  );

  if (!item) {
    return false;
  }

  // El propietario del artículo siempre tiene acceso
  if (item.ownerId === userId) {
    return true;
  }

  // Compruebe el acceso a través de grupos compartidos
  return data.itemShares.some((share) => {
    if (share.itemId !== itemId) {
      return false;
    }

    const group = data.groups.find(
      (group) => group.id === share.groupId
    );

    if (!group) {
      return false;
    }

    // Los propietarios de grupos tienen acceso a los elementos compartidos con sus grupos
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
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("INVALID_NOTE_DATA");
    }

    const itemExists = data.items.some(
      (item) => item.id === itemId
    );

    if (!itemExists) {
      throw new Error("ITEM_NOT_FOUND");
    }

    if (!hasItemAccess(data, userId, itemId)) {
      throw new Error("ACCESS_DENIED");
    }

    if (
      typeof input.content !== "string" ||
      input.content.trim() === ""
    ) {
      throw new Error("INVALID_NOTE_CONTENT");
    }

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

// Recuperar el historial cronológico de notas de un elemento
export async function getNotes(userId, itemId) {
  const data = await getData();

  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  const itemExists = data.items.some(
    (item) => item.id === itemId
  );

  if (!itemExists) {
    throw new Error("ITEM_NOT_FOUND");
  }

  if (!hasItemAccess(data, userId, itemId)) {
    throw new Error("ACCESS_DENIED");
  }

  return data.notes
    .filter((note) => note.itemId === itemId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    );
}
