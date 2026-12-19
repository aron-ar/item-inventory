// randomUUID genera identificadores únicos mediante UUID
import { randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";


/*------------------Gestión de grupos-----------------------*/
// Crea un nuevo grupo para un usuario específico
export async function createGroup(userId, input) {
  let createdGroup;

  await updateData((data) => {
    // Verifica que el usuario existe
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
    // Valida nombre *
    if (
      typeof input.name !== "string" ||
      input.name.trim() === ""
    ) {
      throw new Error("INVALID_GROUP_NAME");
    }
    //Valida descripción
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


// Obtiene los grupos relacionados con un usuario (propietario o miembro)
export async function getGroups(userId) {
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Obtener grupos propios del usuario
  const ownedGroups = data.groups.filter(
    (group) => group.ownerId === userId
  );

  // Obtener los IDs de los grupos donde el usuario es miembro  
  const memberGroupIds = data.groupMembers
    .filter((member) => member.userId === userId)
    .map((member) => member.groupId);

  // Obtener los grupos donde es miembro
  const memberGroups = data.groups.filter(
    (group) => memberGroupIds.includes(group.id)
  );

  // Combinar los grupos sin duplicados
  const userGroups = [
    ...ownedGroups,
    ...memberGroups.filter(
      (group) => !ownedGroups.some(
        (ownedGroup) => ownedGroup.id === group.id
      )
    )
  ];

  // Añadir el rol del usuario
  return userGroups.map((group) => ({
    ...group,
    role: group.ownerId === userId ? "owner" : "member"
  }));
}


// Obtiene los detalles de un grupo específico, incluyendo su lista de miembros
export async function getGroupById(userId, groupId) {
  const data = await getData()

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  )

  if (!userExists) {
    throw new Error("USER_NOT_FOUND")
  }

  // Buscar el grupo
  const group = data.groups.find(
    (group) => group.id === groupId
  )

  if (!group) {
    throw new Error("GROUP_NOT_FOUND")
  }

  // Comprobar si el usuario es propietario o miembro
  const isOwner = group.ownerId === userId

  const isMember = data.groupMembers.some(
    (member) =>
      member.groupId === groupId &&
      member.userId === userId
  )

  if (!isOwner && !isMember) {
    throw new Error("ACCESS_DENIED")
  }

  // Recuperar la información del propietario
  const owner = data.users.find(
    (user) => user.id === group.ownerId
  )

  // Obtener los miembros del grupo, excluyendo al propietario
  const memberRecords = data.groupMembers.filter(
    (member) =>
      member.groupId === groupId &&
      member.userId !== group.ownerId
  )

  //Construir la lista de miembros
  const members = [
    {
      id: `owner-${group.id}`,
      userId: group.ownerId,
      displayName: owner?.displayName ?? "Unknown user",
      joinedAt: group.createdAt,
      role: "owner"
    },
    ...memberRecords.map((member) => {
      const user = data.users.find(
        (user) => user.id === member.userId
      )

      return {
        id: member.id,
        userId: member.userId,
        displayName: user?.displayName ?? "Unknown user",
        joinedAt: member.joinedAt,
        role: "member"
      }
    })
  ]
  // Devolver el grupo con sus miembros
  return {
    ...group,
    members
  }
}


// Permite actualizar un grupo existente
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

    // Validar datos recibidos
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


// Elimina un grupo y también elimina las relaciones asociadas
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

    // Buscar la posición del grupo
    const groupIndex = data.groups.findIndex(
      (group) => group.id === groupId
    );

    if (groupIndex === -1) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Verificar la propiedad
    const group = data.groups[groupIndex];

    if (group.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Conserva el grupo para la respuesta.
    deletedGroup = group;

    // Eliminar el grupo
    data.groups.splice(groupIndex, 1);

    // Eliminar los miembros del grupo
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


/* ------------Gestión de invitaciones----------------------------- */

// Crea una invitación para que otro usuario se incorpore a un grupo
export async function createInvitation(userId, input) {
  let newInvitation;

  await updateData((data) => {
    // Verifica que el usuario que invita exista
    const inviterExists = data.users.some(
      (user) => user.id === userId
    );

    if (!inviterExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Validar entrada
    if (
      !input ||
      typeof input !== "object" ||
      Array.isArray(input)
    ) {
      throw new Error("INVALID_INVITATION_DATA");
    }

    // destructuring
    const { groupId, invitedUserId } = input;

    if (
      typeof groupId !== "string" ||
      !groupId.trim() ||
      typeof invitedUserId !== "string" ||
      !invitedUserId.trim()
    ) {
      throw new Error("INVALID_INVITATION_DATA");
    }

    // Busca el grupo
    const group = data.groups.find(
      (group) => group.id === groupId
    );

    if (!group) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Verificar la propiedad del grupo
    if (group.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Verifica que el usuario invitado exista
    const invitedUserExists = data.users.some(
      (user) => user.id === invitedUserId && user.isActive
    );

    if (!invitedUserExists) {
      throw new Error("INVITED_USER_NOT_FOUND");
    }

    // Evitar invitar al propietario del grupo
    if (group.ownerId === invitedUserId) {
      throw new Error("USER_ALREADY_HAS_ACCESS");
    }

    // Comprueba si el usuario ya es miembro
    const alreadyMember = data.groupMembers.some(
      (member) =>
        member.groupId === groupId &&
        member.userId === invitedUserId
    );

    if (alreadyMember) {
      throw new Error("USER_ALREADY_MEMBER");
    }

    // Comprueba si existe una invitación pendiente
    const pendingInvitation = data.groupInvitations.some(
      (invitation) =>
        invitation.groupId === groupId &&
        invitation.invitedUserId === invitedUserId &&
        invitation.status === "pending"
    );

    if (pendingInvitation) {
      throw new Error("INVITATION_ALREADY_PENDING");
    }

    // Crea la invitación
    newInvitation = {
      id: randomUUID(),
      groupId,
      invitedUserId,
      invitedByUserId: userId,
      status: "pending",
      createdAt: new Date().toISOString(),
      respondedAt: null
    };

    // Guarda la invitación
    data.groupInvitations.push(newInvitation);
  });

  return newInvitation;
}


// Obtiene las invitaciones relacionadas con un usuario
export async function getInvitations(userId) {
  // Leer los datos recientes
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Devolver invitaciones relacionadas con el usuario.
  const invitations = data.groupInvitations.filter(
    (invitation) => {
      // El usuario es el destinatario invitado
      if (invitation.invitedUserId === userId) {
        return true;
      }

      // El usuario es el propietario del grupo de la invitación
      const group = data.groups.find(
        (group) => group.id === invitation.groupId
      );

      return group?.ownerId === userId;
    }
  );

  //Enriquecer la información de las invitaciones
  return invitations.map((invitation) => {
    const group = data.groups.find(
      (group) => group.id === invitation.groupId
    );

    const inviter = data.users.find(
      (user) => user.id === invitation.invitedByUserId
    );

    return {
      ...invitation,
      groupName: group?.name || "Unknown group",
      invitedByDisplayName: inviter?.displayName || "Unknown user",
    };
  });
}


// Permite a un usuario aceptar una invitación y se agrega al grupo
export async function acceptInvitation(userId, invitationId) {
  let acceptedInvitation;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Busca la invitación
    const invitationIndex = data.groupInvitations.findIndex(
      (invitation) => invitation.id === invitationId
    );

    if (invitationIndex === -1) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    const invitation = data.groupInvitations[invitationIndex];

    // Verifica que el usuario sea el destinatario invitado
    if (invitation.invitedUserId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Verifica que la invitación esté pendiente
    if (invitation.status !== "pending") {
      throw new Error("INVITATION_NOT_PENDING");
    }

    // Verifica que el grupo exista
    const groupExists = data.groups.some(
      (group) => group.id === invitation.groupId
    );

    if (!groupExists) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Evitar membresías duplicadas
    const alreadyMember = data.groupMembers.some(
      (member) =>
        member.groupId === invitation.groupId &&
        member.userId === userId
    );

    if (alreadyMember) {
      throw new Error("USER_ALREADY_MEMBER");
    }

    // Registrar la fecha de aceptación
    const respondedAt = new Date().toISOString();

    // Actualiza la invitación
    acceptedInvitation = {
      ...invitation,
      status: "accepted",
      respondedAt
    };

    data.groupInvitations[invitationIndex] = acceptedInvitation;

    // Crea la pertenencia al grupo
    data.groupMembers.push({
      id: randomUUID(),
      groupId: invitation.groupId,
      userId,
      joinedAt: respondedAt
    });
  });

  return acceptedInvitation;
}


// Permite rechazar una invitación
export async function rejectInvitation(userId, invitationId) {
  let rejectedInvitation;

  await updateData((data) => {
    // Verificar que el usuario existe
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Busca la invitación
    const invitationIndex = data.groupInvitations.findIndex(
      (invitation) => invitation.id === invitationId
    );

    if (invitationIndex === -1) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    const invitation = data.groupInvitations[invitationIndex];

    // Verifica que el usuario sea el destinatario invitado
    if (invitation.invitedUserId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Verifica que la invitación esté pendiente
    if (invitation.status !== "pending") {
      throw new Error("INVITATION_NOT_PENDING");
    }

    // Actualiza la invitación
    rejectedInvitation = {
      ...invitation,
      status: "rejected",
      respondedAt: new Date().toISOString()
    };

    data.groupInvitations[invitationIndex] = rejectedInvitation;
  });

  return rejectedInvitation;
}


// Permite eliminar a un miembro o que un miembro abandone el grupo
export async function removeGroupMember(userId, groupId, targetUserId) {
  await updateData((data) => {
    // Validar al solicitante
    const requesterExists = data.users.some(
      (user) => user.id === userId
    );

    if (!requesterExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Validar grupo
    const group = data.groups.find(
      (group) => group.id === groupId
    );

    if (!group) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Validar usuario objetivo
    const targetUserExists = data.users.some(
      (user) => user.id === targetUserId
    );

    if (!targetUserExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Evitar la eliminación del propietario
    if (targetUserId === group.ownerId) {
      throw new Error("GROUP_OWNER_CANNOT_BE_REMOVED");
    }

    // Propietario del grupo elimina
    const isGroupOwner = group.ownerId === userId;
    // Salida voluntaria
    const isLeavingOwnMembership = userId === targetUserId;


    //Garantiza que un miembro no pueda retirar a otro miembro
    if (!isGroupOwner && !isLeavingOwnMembership) {
      throw new Error("ACCESS_DENIED");
    }

    // Encontrar la membresía objetivo
    const membershipIndex = data.groupMembers.findIndex(
      (member) =>
        member.groupId === groupId &&
        member.userId === targetUserId
    );

    if (membershipIndex === -1) {
      throw new Error("MEMBER_NOT_FOUND");
    }

    // Eliminar la membresía
    data.groupMembers.splice(membershipIndex, 1);
  });

  return {
    groupId,
    userId: targetUserId
  };
}
