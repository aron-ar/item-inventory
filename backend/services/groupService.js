
import { randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";

export async function createGroup(userId, input) {
  let createdGroup;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Validar los datos del grupo
    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("INVALID_GROUP_DATA");
    }

    if (
      typeof input.name !== "string" ||
      input.name.trim() === ""
    ) {
      throw new Error("INVALID_GROUP_NAME");
    }

    if (
      input.description !== undefined &&
      input.description !== null &&
      typeof input.description !== "string"
    ) {
      throw new Error("INVALID_GROUP_DESCRIPTION");
    }

    // Normalizar los campos opcionales
    const groupData = {
      name: input.name.trim(),
      description: input.description?.trim() || null
    };

    // Genera el grupo
    createdGroup = {
      id: randomUUID(),
      ownerId: userId,
      ...groupData,
      createdAt: new Date().toISOString()
    };

    // Guardar el grupo
    data.groups.push(createdGroup);
  });

  return createdGroup;
}






export async function getGroups(userId) {
  // Consulta los datos más recientes
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Devolver solo grupos propiedad del usuario
  return data.groups.filter(
    (group) => group.ownerId === userId
  );
}
