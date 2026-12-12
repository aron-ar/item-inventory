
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
  // Read the latest persisted data
  const data = await getData();

  // Verify that the user exists
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Get groups owned by the user
  const ownedGroups = data.groups.filter(
    (group) => group.ownerId === userId
  );

  // Get group IDs where the user is a member
  const memberGroupIds = data.groupMembers
    .filter((member) => member.userId === userId)
    .map((member) => member.groupId);

  // Get groups where the user is a member
  const memberGroups = data.groups.filter(
    (group) => memberGroupIds.includes(group.id)
  );

  // Combine both collections without duplicates
  const userGroups = [
    ...ownedGroups,
    ...memberGroups.filter(
      (group) => !ownedGroups.some(
        (ownedGroup) => ownedGroup.id === group.id
      )
    )
  ];

  return userGroups.map((group) => ({
    ...group,
    role: group.ownerId === userId ? "Owner" : "Member"
  }));
}






export async function getGroupById(userId, groupId) {
  const data = await getData()

  // Verify that the user exists
  const userExists = data.users.some(
    (user) => user.id === userId
  )

  if (!userExists) {
    throw new Error("USER_NOT_FOUND")
  }

  // Find the requested group
  const group = data.groups.find(
    (group) => group.id === groupId
  )

  if (!group) {
    throw new Error("GROUP_NOT_FOUND")
  }

  // Check whether the user is the owner or a group member
  const isOwner = group.ownerId === userId

  const isMember = data.groupMembers.some(
    (member) =>
      member.groupId === groupId &&
      member.userId === userId
  )

  if (!isOwner && !isMember) {
    throw new Error("ACCESS_DENIED")
  }

  // Retrieve the group owner
  const owner = data.users.find(
    (user) => user.id === group.ownerId
  )

  // Build the members list, excluding the owner
  // to avoid duplicates
  const memberRecords = data.groupMembers.filter(
    (member) =>
      member.groupId === groupId &&
      member.userId !== group.ownerId
  )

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

  return {
    ...group,
    members
  }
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




/* ------------Gestión de invitaciones------------------------------------------ */


export async function createInvitation(userId, input) {
  let newInvitation;

  await updateData((data) => {
    // Verifica que el usuario que envía la invitación exista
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

    const { groupId, invitedUserId } = input;

    if (
      typeof groupId !== "string" ||
      !groupId.trim() ||
      typeof invitedUserId !== "string" ||
      !invitedUserId.trim()
    ) {
      throw new Error("INVALID_INVITATION_DATA");
    }

    // Encuentra el grupo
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
      (user) => user.id === invitedUserId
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







export async function getInvitations(userId) {
  // Leer los datos persistidos más recientes
  const data = await getData();

  // Verificar que el usuario existe
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Devolver invitaciones relacionadas con el usuario.
  // El propietario puede consultar todas las invitaciones de sus grupos, mientras que los destinatarios pueden consultar las que han recibido.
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

    // Encuentra la invitación
    const invitationIndex = data.groupInvitations.findIndex(
      (invitation) => invitation.id === invitationId
    );

    if (invitationIndex === -1) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    const invitation = data.groupInvitations[invitationIndex];

    // Verifica que el usuario sea el destinatario invitado.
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

    // Prepara la marca de tiempo de aceptación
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

    // Encuentra la invitación
    const invitationIndex = data.groupInvitations.findIndex(
      (invitation) => invitation.id === invitationId
    );

    if (invitationIndex === -1) {
      throw new Error("INVITATION_NOT_FOUND");
    }

    const invitation = data.groupInvitations[invitationIndex];

    // Verifica que el usuario sea el destinatario invitado.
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

    // Evitar la eliminación del propietario del grupo
    if (targetUserId === group.ownerId) {
      throw new Error("GROUP_OWNER_CANNOT_BE_REMOVED");
    }

    // Comprobar los permisos del solicitante
    // identificar si quien realiza la operación es el propietario del grupo
    const isGroupOwner = group.ownerId === userId;
    // Identificación de una salida voluntaria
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
