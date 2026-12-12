// Crea un servidor HTTP
import { createServer } from "node:http";
import { initializeData, getData } from "./data/dataManager.js";
import { createItem, getItems, getItemById, updateItem, deleteItem } from "./services/itemService.js";
import {
  getGroups,
  getGroupById,
  createGroup,
  updateGroup,
  createInvitation,
  getInvitations,
  acceptInvitation,
  rejectInvitation,
  removeGroupMember
} from "./services/groupService.js";
import {
  getShares,
  shareItemWithGroup,
  removeItemShare,
  createPublicLink,
  getActivePublicLink,
  revokePublicLink,
  getPublicItemByToken
} from "./services/sharingService.js";
import { addNote, getNotes } from "./services/noteService.js";

const PORT = 3000;

// Inicialice los datos persistentes antes de iniciar el servidor.
await initializeData();

// Send a JSON response.
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8"
  });

  res.end(JSON.stringify(data));
}


// La función recibe el error generado por otra parte del backend
function sendError(res, error) {
  const errorMap = {
    USER_ID_REQUIRED: {
      statusCode: 400,
      message: "A valid user identifier is required."
    },
    REQUEST_BODY_REQUIRED: {
      statusCode: 400,
      message: "The request body is required."
    },
    INVALID_JSON: {
      statusCode: 400,
      message: "The request body contains invalid JSON."
    },
    INVALID_ITEM_DATA: {
      statusCode: 400,
      message: "The provided item data is invalid."
    },
    INVALID_GROUP_DATA: {
      statusCode: 400,
      message: "The provided group data is invalid."
    },
    INVALID_GROUP_NAME: {
      statusCode: 400,
      message: "The group name is invalid."
    },
    INVALID_GROUP_DESCRIPTION: {
      statusCode: 400,
      message: "The group description is invalid."
    },
    ITEM_ALREADY_SHARED_WITH_GROUP: {
      statusCode: 409,
      message: "The item is already shared with this group."
    },
    GROUP_OWNER_CANNOT_BE_REMOVED: {
      statusCode: 400,
      message: "The group owner cannot be removed."
    },
    MEMBER_NOT_FOUND: {
      statusCode: 404,
      message: "Group member not found."
    },
    USER_NOT_FOUND: {
      statusCode: 404,
      message: "User not found."
    },
    ITEM_NOT_FOUND: {
      statusCode: 404,
      message: "Item not found."
    },
    ITEM_SHARE_NOT_FOUND: {
      statusCode: 404,
      message: "Item sharing relationship not found."
    },
    GROUP_NOT_FOUND: {
      statusCode: 404,
      message: "Group not found."
    },
    INVALID_PUBLIC_TOKEN: {
      statusCode: 400,
      message: "A valid public token is required."
    },
    PUBLIC_LINK_NOT_FOUND: {
      statusCode: 404,
      message: "Public link not found or no longer active."
    },
    PUBLIC_LINK_NOT_ACTIVE: {
      statusCode: 409,
      message: "The public link is no longer active."
    },
    INVALID_PUBLIC_LINK_QUERY: {
      statusCode: 400,
      message: "A valid item identifier is required."
    },
    INVALID_NOTE_DATA: {
      statusCode: 400,
      message: "The provided note data is invalid."
    },
    INVALID_NOTE_CONTENT: {
      statusCode: 400,
      message: "Note content cannot be empty."
    },
    INVALID_NOTE_RATING: {
      statusCode: 400,
      message: "Note rating must be an integer between 1 and 5."
    },
    ACCESS_DENIED: {
      statusCode: 403,
      message: "You do not have permission to perform this action."
    },
    INVALID_INVITATION_DATA: {
      statusCode: 400,
      message: "The provided invitation data is invalid."
    },
    INVITED_USER_NOT_FOUND: {
      statusCode: 404,
      message: "The invited user was not found."
    },
    USER_ALREADY_HAS_ACCESS: {
      statusCode: 409,
      message: "The user already has access to this group."
    },
    USER_ALREADY_MEMBER: {
      statusCode: 409,
      message: "The user is already a member of this group."
    },
    INVITATION_ALREADY_PENDING: {
      statusCode: 409,
      message: "A pending invitation already exists for this user."
    },
    VERSION_CONFLICT: {
      statusCode: 409,
      message: "The item has been modified. Please reload it and try again."
    }
  };

  const errorCode = error.message;
  const mappedError = errorMap[errorCode];

  if (!mappedError) {
    sendJson(res, 500, {
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected server error occurred."
      }
    });
    return;
  }

  sendJson(res, mappedError.statusCode, {
    success: false,
    error: {
      code: errorCode,
      message: mappedError.message
    }
  });
}


async function handleRequest(req, res, callback) {
  try {
    await callback();
  } catch (error) {
    sendError(res, error);
  }
}


function getUserId(req) {
  // Obtiene el valor del encabezado HTTP
  const userId = req.headers["x-user-id"];

  if (
    // Comprueba que sea una cadena
    typeof userId !== "string" ||
    // Comprueba que no esté vacío o compuesto únicamente por espacios
    userId.trim() === ""
  ) {
    throw new Error("USER_ID_REQUIRED");
  }
  // Devuelve el identificador sin espacios al principio ni al final
  return userId.trim();
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      if (body.trim() === "") {
        reject(new Error("REQUEST_BODY_REQUIRED"));
        return;
      }

      try {
        const parsedBody = JSON.parse(body);
        resolve(parsedBody);
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });

    req.on("error", (error) => {
      reject(error);
    });
  });
}

// Create the HTTP server
const server = createServer((req, res) => {

  // Handle all requests and errors centrally.
  handleRequest(req, res, async () => {

    // Create a new item.
    if (req.method === "POST" && req.url === "/api/items") {
      const userId = getUserId(req);
      const body = await readRequestBody(req);

      const item = await createItem(userId, body);

      sendJson(res, 201, {
        success: true,
        data: item
      });

      return;
    }

    // Get authorized item sharing relationships.
    if (
      req.method === "GET" &&
      req.url.startsWith("/api/shares")
    ) {
      const userId = getUserId(req);
      const url = new URL(req.url, "http://localhost");

      const itemId = url.searchParams.get("itemId");
      const groupId = url.searchParams.get("groupId");

      const shares = await getShares(userId, {
        itemId,
        groupId
      });

      sendJson(res, 200, {
        success: true,
        data: shares
      });

      return;
    }

    // Update an existing item.
    if (req.method === "PUT" && req.url.startsWith("/api/items/")) {
      const userId = getUserId(req);
      const itemId = req.url.split("/")[3];
      const body = await readRequestBody(req);

      const item = await updateItem(userId, itemId, body);

      sendJson(res, 200, {
        success: true,
        data: item
      });

      return;
    }

    // Delete an existing item.
    if (
      req.method === "DELETE" &&
      req.url.match(/^\/api\/items\/[^/]+$/)
    ) {
      const userId = getUserId(req);
      const itemId = req.url.split("/")[3];

      const result = await deleteItem(userId, itemId);

      sendJson(res, 200, {
        success: true,
        data: result
      });

      return;
    }


    // Get all items owned by the current user.
    if (req.method === "GET" && req.url === "/api/items") {
      const userId = getUserId(req);
      const items = await getItems(userId);

      sendJson(res, 200, {
        success: true,
        data: items
      });

      return;
    }


    // Add a note to an item.
    if (
      req.method === "POST" &&
      req.url === "/api/notes"
    ) {
      const userId = getUserId(req);
      const body = await readRequestBody(req);

      const note = await addNote(userId, body.itemId, body);

      sendJson(res, 201, {
        success: true,
        data: note
      });
      return;
    }

    // Get the chronological note history of an item.
    if (
      req.method === "GET" &&
      req.url.startsWith("/api/notes?")
    ) {
      const userId = getUserId(req);
      const url = new URL(req.url, "http://localhost");
      const itemId = url.searchParams.get("itemId");

      const notes = await getNotes(userId, itemId);

      sendJson(res, 200, {
        success: true,
        data: notes
      });
      return;
    }



    // Get a specific item by its ID.
    if (req.method === "GET" && req.url.startsWith("/api/items/")) {
      const userId = getUserId(req);
      const itemId = req.url.split("/")[3];

      const item = await getItemById(userId, itemId);

      sendJson(res, 200, {
        success: true,
        data: item
      });

      return;
    }


    // Get all groups related to the current user.
    if (req.method === "GET" && req.url === "/api/groups") {
      const userId = getUserId(req);
      const groups = await getGroups(userId);

      sendJson(res, 200, {
        success: true,
        data: groups
      });

      return;
    }

    // Get a specific group by its ID.
    if (
      req.method === "GET" &&
      req.url.match(/^\/api\/groups\/[^/]+$/)
    ) {
      const userId = getUserId(req);
      const groupId = req.url.split("/")[3];

      const group = await getGroupById(userId, groupId);

      sendJson(res, 200, {
        success: true,
        data: group
      });

      return;
    }

    // Update an existing group.
    if (
      req.method === "PUT" &&
      req.url.match(/^\/api\/groups\/[^/]+$/)
    ) {
      const userId = getUserId(req);
      const groupId = req.url.split("/")[3];
      const body = await readRequestBody(req);

      const group = await updateGroup(userId, groupId, body);

      sendJson(res, 200, {
        success: true,
        data: group
      });

      return;
    }


    // Get invitations related to the current user.
    if (req.method === "GET" && req.url === "/api/invitations") {
      const userId = getUserId(req);
      const invitations = await getInvitations(userId);

      sendJson(res, 200, {
        success: true,
        data: invitations
      });

      return;
    }

    // Create a new group.
    if (req.method === "POST" && req.url === "/api/groups") {
      const userId = getUserId(req);
      const body = await readRequestBody(req);

      const group = await createGroup(userId, body);

      sendJson(res, 201, {
        success: true,
        data: group
      });

      return;
    }


    // Create a group invitation.
    if (req.method === "POST" && req.url.startsWith("/api/groups/") && req.url.endsWith("/invitations")) {
      const userId = getUserId(req);
      const groupId = req.url.split("/")[3];
      const body = await readRequestBody(req);

      const invitation = await createInvitation(userId, {
        groupId,
        invitedUserId: body.invitedUserId
      });

      sendJson(res, 201, {
        success: true,
        data: invitation
      });

      return;
    }

    // Accept a group invitation.
    if (
      req.method === "POST" &&
      req.url.startsWith("/api/invitations/") &&
      req.url.endsWith("/accept")
    ) {
      const userId = getUserId(req);
      const invitationId = req.url.split("/")[3];

      const invitation = await acceptInvitation(userId, invitationId);

      sendJson(res, 200, {
        success: true,
        data: invitation
      });

      return;
    }


    // Reject a group invitation.
    if (
      req.method === "POST" &&
      req.url.startsWith("/api/invitations/") &&
      req.url.endsWith("/reject")
    ) {
      const userId = getUserId(req);
      const invitationId = req.url.split("/")[3];

      const invitation = await rejectInvitation(userId, invitationId);

      sendJson(res, 200, {
        success: true,
        data: invitation
      });

      return;
    }

    // Remove a group member or leave a group.
    if (
      req.method === "DELETE" &&
      req.url.startsWith("/api/groups/") &&
      req.url.includes("/members/")
    ) {
      const userId = getUserId(req);
      const pathParts = req.url.split("/");

      const groupId = pathParts[3];
      const targetUserId = pathParts[5];

      const result = await removeGroupMember(
        userId,
        groupId,
        targetUserId
      );

      sendJson(res, 200, {
        success: true,
        data: result
      });

      return;
    }

    // Share an item with a group.
    if (
      req.method === "POST" &&
      req.url === "/api/shares"
    ) {
      const userId = getUserId(req);
      const body = await readRequestBody(req);

      const result = await shareItemWithGroup(
        userId,
        body.itemId,
        body.groupId
      );

      sendJson(res, 201, {
        success: true,
        data: result
      });

      return;
    }


    // Remove an item sharing relationship.
    if (
      req.method === "DELETE" &&
      req.url.match(/^\/api\/shares\/[^/]+$/)
    ) {
      const userId = getUserId(req);
      const url = new URL(req.url, "http://localhost");
      const shareId = url.pathname.split("/")[3];

      const result = await removeItemShare(
        userId,
        shareId
      );

      sendJson(res, 200, {
        success: true,
        data: result
      });

      return;
    }


    // Get the active public link for an item.
    if (
      req.method === "GET" &&
      req.url.startsWith("/api/public-links?")
    ) {
      const userId = getUserId(req);
      const url = new URL(req.url, "http://localhost");
      const itemId = url.searchParams.get("itemId");

      if (!itemId) {
        throw new Error("INVALID_PUBLIC_LINK_QUERY");
      }

      const result = await getActivePublicLink(userId, itemId);

      sendJson(res, 200, {
        success: true,
        data: result
      });

      return;
    }


    // Create a public link for an item.
    if (
      req.method === "POST" &&
      req.url === "/api/public-links"
    ) {
      const userId = getUserId(req);
      const body = await readRequestBody(req);

      const result = await createPublicLink(
        userId,
        body.itemId
      );

      sendJson(res, 201, {
        success: true,
        data: result
      });

      return;
    }

    // Revoke a public link by its ID.
    if (
      req.method === "DELETE" &&
      req.url.match(/^\/api\/public-links\/[^/]+$/)
    ) {
      const userId = getUserId(req);
      const url = new URL(req.url, "http://localhost");
      const linkId = url.pathname.split("/")[3];

      const result = await revokePublicLink(
        userId,
        linkId
      );

      sendJson(res, 200, {
        success: true,
        data: result
      });

      return;
    }

    // Get an item through a public link.
    if (
      req.method === "GET" &&
      req.url.match(/^\/api\/public-links\/[^/]+$/)
    ) {
      const url = new URL(req.url, "http://localhost");
      const token = url.pathname.split("/")[3];

      const result = await getPublicItemByToken(token);

      sendJson(res, 200, {
        success: true,
        data: result
      });

      return;
    }

    // Get all predefined categories.
    if (req.method === "GET" && req.url === "/api/categories") {
      const data = await getData();

      sendJson(res, 200, {
        success: true,
        data: data.categories
      });

      return;
    }

    // Get all predefined demo users.
    if (req.method === "GET" && req.url === "/api/users") {
      const data = await getData();

      sendJson(res, 200, {
        success: true,
        data: data.users
      });

      return;
    }


    // No matching endpoint was found.
    sendJson(res, 404, {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Endpoint not found"
      }
    });

  });

});

server.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
