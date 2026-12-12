import { randomBytes, randomUUID } from "node:crypto";
import { getData, updateData } from "../data/dataManager.js";

// Compartir un elemento con un grupo
export async function shareItemWithGroup(userId, itemId, groupId) {
  return updateData((data) => {
    // Verify that the user exists.
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Verify that the item exists.
    const item = data.items.find(
      (item) => item.id === itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Only the item owner can share it.
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Verify that the group exists.
    const groupExists = data.groups.some(
      (group) => group.id === groupId
    );

    if (!groupExists) {
      throw new Error("GROUP_NOT_FOUND");
    }

    // Prevent duplicate item-group relationships.
    const existingShare = data.itemShares.some(
      (share) =>
        share.itemId === itemId &&
        share.groupId === groupId
    );

    if (existingShare) {
      throw new Error("ITEM_ALREADY_SHARED_WITH_GROUP");
    }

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

// Revoke an item's sharing relationship with a group.
export async function removeItemShare(userId, shareId) {
  return updateData((data) => {
    // Verify that the user exists.
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Find the sharing relationship.
    const shareIndex = data.itemShares.findIndex(
      (share) => share.id === shareId
    );

    if (shareIndex === -1) {
      throw new Error("ITEM_SHARE_NOT_FOUND");
    }

    const share = data.itemShares[shareIndex];

    // Verify that the shared item exists.
    const item = data.items.find(
      (item) => item.id === share.itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Only the item owner can revoke sharing.
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Remove only the sharing relationship.
    data.itemShares.splice(shareIndex, 1);

    return share;
  });
}



// Get authorized item sharing relationships.
export async function getShares(userId, filters = {}) {
  const data = await getData();

  // Validate the requesting user.
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  const { itemId, groupId } = filters;

  // Filter sharing relationships by the requested resources.
  return data.itemShares.filter((share) => {
    if (itemId && share.itemId !== itemId) {
      return false;
    }

    if (groupId && share.groupId !== groupId) {
      return false;
    }

    const item = data.items.find(
      (item) => item.id === share.itemId
    );

    const group = data.groups.find(
      (group) => group.id === share.groupId
    );

    if (!item || !group) {
      return false;
    }

    // Check whether the user owns the shared item.
    const isItemOwner = item.ownerId === userId;

    // Check whether the user owns the receiving group.
    const isGroupOwner = group.ownerId === userId;

    // Check whether the user belongs to the receiving group.
    const isGroupMember = data.groupMembers.some(
      (member) =>
        member.groupId === share.groupId &&
        member.userId === userId
    );

    return isItemOwner || isGroupOwner || isGroupMember;
  });
}




// Create a new public link for an item.
export async function createPublicLink(userId, itemId) {
  return updateData((data) => {
    // Verify that the user exists.
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Verify that the item exists.
    const item = data.items.find(
      (item) => item.id === itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Only the item owner can create a public link.
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    const now = new Date().toISOString();

    // Revoke any previously active public link.
    for (const link of data.publicLinks) {
      if (
        link.itemId === itemId &&
        link.status === "active"
      ) {
        link.status = "revoked";
        link.revokedAt = now;
      }
    }

    // Generate a unique and unpredictable token.
    let token;

    do {
      token = randomBytes(32).toString("hex");
    } while (
      data.publicLinks.some(
        (link) => link.token === token
      )
    );

    // Create the new public link.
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





// Revoke a public link by its ID.
export async function revokePublicLink(userId, linkId) {
  return updateData((data) => {
    // Verify that the user exists.
    const userExists = data.users.some(
      (user) => user.id === userId
    );

    if (!userExists) {
      throw new Error("USER_NOT_FOUND");
    }

    // Find the public link.
    const publicLink = data.publicLinks.find(
      (link) => link.id === linkId
    );

    if (!publicLink) {
      throw new Error("PUBLIC_LINK_NOT_FOUND");
    }

    // Find the associated item.
    const item = data.items.find(
      (item) => item.id === publicLink.itemId
    );

    if (!item) {
      throw new Error("ITEM_NOT_FOUND");
    }

    // Only the item owner can revoke the public link.
    if (item.ownerId !== userId) {
      throw new Error("ACCESS_DENIED");
    }

    // Prevent revoking an already inactive link.
    if (publicLink.status !== "active") {
      throw new Error("PUBLIC_LINK_NOT_ACTIVE");
    }

    // Revoke the public link.
    publicLink.status = "revoked";
    publicLink.revokedAt = new Date().toISOString();

    return publicLink;
  });
}






export async function getPublicItemByToken(token) {
  if (typeof token !== "string" || !token.trim()) {
    throw new Error("INVALID_PUBLIC_TOKEN");
  }
  const normalizedToken = token.trim();

  const data = await getData();

  // Find an active public link matching the token.
  // Share an item with a group
  const publicLink = data.publicLinks.find(
    (link) =>
      link.token === normalizedToken &&
      link.status === "active"
  );

  if (!publicLink) {
    throw new Error("PUBLIC_LINK_NOT_FOUND");
  }

  // Find the associated item.
  const item = data.items.find(
    (item) => item.id === publicLink.itemId
  );

  if (!item) {
    throw new Error("ITEM_NOT_FOUND");
  }

  // Return only the fields authorized for public access.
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


// Get the active public link for an item.
export async function getActivePublicLink(userId, itemId) {
  const data = await getData();

  // Verify that the user exists.
  const userExists = data.users.some(
    (user) => user.id === userId
  );

  if (!userExists) {
    throw new Error("USER_NOT_FOUND");
  }

  // Verify that the item exists.
  const item = data.items.find(
    (item) => item.id === itemId
  );

  if (!item) {
    throw new Error("ITEM_NOT_FOUND");
  }

  // Only the item owner can retrieve the public link.
  if (item.ownerId !== userId) {
    throw new Error("ACCESS_DENIED");
  }

  // Find the active public link.
  const publicLink = data.publicLinks.find(
    (link) =>
      link.itemId === itemId &&
      link.status === "active"
  );

  return publicLink || null;
}