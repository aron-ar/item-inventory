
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







export async function getGroupById(userId, groupId) {
  // Consulta los datos más recientes
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Encuentra el grupo solicitado
  const group = data.groups.find(
    (group) => group.id === groupId
  );

  if (!group) {
    throw new Error("GROUP_NOT_FOUND");
  }

  // Permitir el acceso al propietario del grupo
  if (group.ownerId === userId) {
    return group;
  }

  // Comprueba si el usuario es miembro de un grupo
  const isMember = data.groupMembers.some(
    (member) =>
      member.groupId === groupId &&
      member.userId === userId
  );

  if (!isMember) {
    throw new Error("ACCESS_DENIED");
  }

  // Devuelve el grupo si el usuario es miembro
  return group;
}








export async function updateGroup(userId, groupId, input) {
  let updatedGroup;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Encuentra el grupo
    const group = data.groups.find(
      (group) => group.id === groupId
    );

    if (!group) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Verificar la propiedad
    if (group.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Validar la entrada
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

    // Actualizar solo los campos editables
    group.name = input.name.trim();
    group.description = input.description?.trim() || null;

    // Conservar el grupo actualizado
    updatedGroup = group;
  });

  return updatedGroup;
}






export async function deleteGroup(userId, groupId) {
  let deletedGroup;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Encuentra el grupo
    const groupIndex = data.groups.findIndex(
      (group) => group.id === groupId
    );

    if (groupIndex === -1) {
      throw new Error("GROUP_NOT_FOUND");
    }

    const group = data.groups[groupIndex];

    // Verificar la propiedad
    if (group.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Conserva el grupo para la respuesta.
    deletedGroup = group;

    // Eliminar el grupo
    data.groups.splice(groupIndex, 1);

    // Eliminar todas las pertenencias a grupos
    data.groupMembers = data.groupMembers.filter(
      (member) => member.groupId !== groupId
    );

    // Eliminar todas las invitaciones a grupos
    data.groupInvitations = data.groupInvitations.filter(
      (invitation) => invitation.groupId !== groupId
    );

    // Eliminar todas las relaciones de uso compartido de elementos
    data.itemShares = data.itemShares.filter(
      (share) => share.groupId !== groupId
    );
  });

  return deletedGroup;
}
