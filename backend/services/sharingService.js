// randomBytes: genera bytes aleatorios
import { randomBytes, randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";

// Compartir un elemento con un grupo
export async function shareItemWithGroup(userId, itemId, groupId) {
  return updateData((data) => {

    // Verifica que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Verifica que item existe
    const item = data.items.find(
      (item) => item.id === itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // User es propietario del item
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Verifica que el grupo  existe
    const groupExists = data.groups.some(
      (group) => group.id === groupId
    );

    if (!groupExists) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Comprueba si el artículo ya está compartido con ese grupo
    const existingShare = data.itemShares.some(
      (share) =>
        share.itemId === itemId &&
        share.groupId === groupId
    );

    if (existingShare) {
      throw new Error("ITEM_ALREADY_SHARED_WITH_GROUP");
    }

    // Crea la relación
    const share = {
      id: randomUUID(),
      itemId,
      groupId,
      sharedAt: new Date().toISOString()
    };

    data.itemShares.push(share);

    return share;
  });
}

// Revoca la compartición de un artículo con un grupo
export async function removeItemShare(userId, shareId) {
  return updateData((data) => {
    // Verifica que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Busca la relación de compartido
    const shareIndex = data.itemShares.findIndex(
      (share) => share.id === shareId
    );

    if (shareIndex === -1) {
      throw new Error("ITEM_SHARE_NOT_FOUND");
    }

    // Recupera la relación
    const share = data.itemShares[shareIndex];

    // Verifica que el articulo exista
    const item = data.items.find(
      (item) => item.id === share.itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Solo el propietario puede eliminar
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Elimina la relación de compartición
    data.itemShares.splice(shareIndex, 1);

    return share;
  });
}


// Permite consultar las relaciones de compartición a usuarios autorizados
export async function getShares(userId, filters = {}) {
  const data = await getData();

  // Valida que el usuario exista
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // destructuring
  const { itemId, groupId } = filters;

  // Filtra las relaciones
  return data.itemShares.filter((share) => {

    if (itemId && share.itemId !== itemId) {
      return false;
    }

    if (groupId && share.groupId !== groupId) {
      return false;
    }

    // Obtiene artículo y grupo
    const item = data.items.find(
      (item) => item.id === share.itemId
    );

    const group = data.groups.find(
      (group) => group.id === share.groupId
    );

    if (!item || !group) {
      return false;
    }

    // Verifica si el usuario es propietario del artículo
    const isItemOwner = item.ownerId === userId;

    // Comprueba si es propietario del grupo receptor
    const isGroupOwner = group.ownerId === userId;

    // Comprueba si pertenece al grupo receptor
    const isGroupMember = data.groupMembers.some(
      (member) =>
        member.groupId === share.groupId &&
        member.userId === userId
    );

    return isItemOwner || isGroupOwner || isGroupMember;
  });
}


// Genera un enlace público para un item
export async function createPublicLink(userId, itemId) {
  return updateData((data) => {
    // Verifica que usuario exista
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Verifica que item exista
    const item = data.items.find(
      (item) => item.id === itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Verifica que user es propietario del item
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    const now = new Date().toISOString();

    // Revoca enlaces anteriores
    for (const link of data.publicLinks) {
      if (
        link.itemId === itemId &&
        link.status === "active"
      ) {
        link.status = "revoked";
        link.revokedAt = now;
      }
    }

    // Genera un token aleatorio
    let token;

    do {
      token = randomBytes(32).toString("hex");
    } while (
      // Verifique el token generado no exista antes
      data.publicLinks.some(
        (link) => link.token === token
      )
    );

    // Genra el enlace público
    const publicLink = {
      id: randomUUID(),
      itemId,
      token,
      status: "active",
      createdAt: now,
      revokedAt: null
    };

    data.publicLinks.push(publicLink);

    return publicLink;
  });
}


// Permite revocar un enlace público existente
export async function revokePublicLink(userId, linkId) {
  return updateData((data) => {
    // Verifica que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Busca el enlace publico
    const publicLink = data.publicLinks.find(
      (link) => link.id === linkId
    );

    if (!publicLink) {
      throw new Error("PUBLIC_LINK_NOT_FOUND");
    }

    // Busca el item asociado
    const item = data.items.find(
      (item) => item.id === publicLink.itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Propiedad del item
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Verifica estado del enlace
    if (publicLink.status !== "active") {
      throw new Error("PUBLIC_LINK_NOT_ACTIVE");
    }

    // Revoca el enlace publico
    publicLink.status = "revoked";
    publicLink.revokedAt = new Date().toISOString();

    return publicLink;
  });
}


// Permite el acceso de una persona que recibe un enlace público
export async function getPublicItemByToken(token) {
  // Valida el token
  if (typeof token !== "string" || !token.trim()) {
    throw new Error("INVALID_PUBLIC_TOKEN");
  }
  const normalizedToken = token.trim();

  const data = await getData();

  // Verifica que token existe y esta activo
  const publicLink = data.publicLinks.find(
    (link) =>
      link.token === normalizedToken &&
      link.status === "active"
  );

  if (!publicLink) {
    throw new Error("PUBLIC_LINK_NOT_FOUND");
  }

  // Recupera el item asociado
  const item = data.items.find(
    (item) => item.id === publicLink.itemId
  );

  if (!item) {
    throw new Error("ITEM_NOT_FOUND");
  }

  // Retorna solo los datos autorizados
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    categoryId: item.categoryId,
    location: item.location,
    quantity: item.quantity,
    brand: item.brand,
    model: item.model,
    condition: item.condition
  };
}


// Permite al propietario consultar el enlace público activo de uno de sus artículos
export async function getActivePublicLink(userId, itemId) {
  const data = await getData();

  // Verifica existencia del usuario
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Verifica que item existe
  const item = data.items.find(
    (item) => item.id === itemId
  );

  if (!item) {
    throw new Error("ITEM_NOT_FOUND");
  }

  // Verifica propiedad del usuario
  if (item.ownerId !== userId) {
    throw new Error("ACCESS_DENIED");
  }

  // Busca el enlace activo
  const publicLink = data.publicLinks.find(
    (link) =>
      link.itemId === itemId &&
      link.status === "active"
  );

  return publicLink || null;
}