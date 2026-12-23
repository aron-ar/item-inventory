// Crea un servidor HTTP
import { createServer } from "node:http";
import { initializeData, getData } from "./data/dataManager.js";

import { createItem, getItems, getItemById, updateItem, deleteItem } from "./services/itemService.js";

import {
  getGroups,
  getGroupById,
  createGroup,
  updateGroup,
  deleteGroup,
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
import {
  deactivateAccount,
  getUserDirectory,
  loginAccount,
  reactivateAccount,
  registerAccount,
  revokeSession,
  updateUserProfile
} from "./services/authService.js";
import { authenticateRequest, getSessionToken } from "./authMiddleware.js";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";

const FRONTEND_ORIGIN =
  process.env.FRONTEND_ORIGIN ||
  "https://sweet-darkslateblue-elk-88.hostingersite.com";

// Server espera a que termine la inicialización de los datos
await initializeData();

// Centraliza la forma en que el servidor devuelve respuestas al frontend: construir respuestas HTTP
function sendJson(res, statusCode, data, headers = {}) {
  // Establece el código de estado y las cabeceras HTTP
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers
  });

  res.end(JSON.stringify(data));
}


// La función recibe el error generado por otra parte del backend
function sendError(res, error) {
  // Catalogo de errores
  const errorMap = {
    AUTH_REQUIRED: {
      statusCode: 401,
      message: "Sign in to continue."
    },
    SESSION_EXPIRED: {
      statusCode: 401,
      message: "Your session has expired. Sign in again."
    },
    INVALID_REGISTRATION: {
      statusCode: 400,
      message: "Provide valid registration details."
    },
    INVALID_EMAIL: {
      statusCode: 400,
      message: "Enter a valid email address."
    },
    INVALID_DISPLAY_NAME: {
      statusCode: 400,
      message: "Display name must be between 1 and 60 characters."
    },
    INVALID_PASSWORD: {
      statusCode: 400,
      message: "Password must be between 8 and 128 characters."
    },
    INVALID_CREDENTIALS: {
      statusCode: 401,
      message: "Email or password is incorrect."
    },
    ACCOUNT_DISABLED: {
      statusCode: 403,
      message: "This account is disabled. Reactivate it to continue."
    },
    EMAIL_ALREADY_REGISTERED: {
      statusCode: 409,
      message: "An account with this email already exists."
    },
    INVALID_PROFILE: {
      statusCode: 400,
      message: "Provide a display name or email to update."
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
    INVITATION_NOT_FOUND: {
      statusCode: 404,
      message: "Invitation not found."
    },
    INVITATION_NOT_PENDING: {
      statusCode: 409,
      message: "This invitation has already been processed."
    },
    VERSION_CONFLICT: {
      statusCode: 409,
      message: "The item has been modified. Please reload it and try again."
    },
    REQUEST_BODY_TOO_LARGE: {
      statusCode: 413,
      message: "The request body is too large."
    }
  };

  const errorCode = error.message;
  const mappedError = errorMap[errorCode];

  // Error no registrado
  if (!mappedError) {
    console.error("Request failed:", error);
    sendJson(res, 500, {
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected server error occurred."
      }
    });
    return;
  }

  // Devuelve el código HTTP correspondiente y un objeto JSON
  sendJson(res, mappedError.statusCode, {
    success: false,
    error: {
      code: errorCode,
      message: mappedError.message,
      ...(Array.isArray(error.details) ? { details: error.details } : {})
    }
  }, errorCode === "SESSION_EXPIRED" ? { "Set-Cookie": sessionCookie("", 0) } : {});
}


// Gestionar errores de las solicitudes
async function handleRequest(req, res, callback) {
  try {
    await callback();
  } catch (error) {
    sendError(res, error);
  }
}


// Identifica al usuario de la solicitud
function getUserId(req) {
  if (!req.user) {
    throw new Error("AUTH_REQUIRED");
  }
  return req.user.id;
}

function sessionCookie(token, maxAgeSeconds) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `inventory_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}

function isPublicRoute(req) {
  const url = new URL(req.url, "http://localhost");
  return (
    (req.method === "POST" && [
      "/api/auth/register",
      "/api/auth/login",
      "/api/auth/logout",
      "/api/auth/reactivate"
    ].includes(url.pathname)) ||
    (req.method === "GET" && url.pathname === "/api/categories") ||
    (req.method === "GET" && /^\/api\/public-links\/[^/]+$/.test(url.pathname))
  );
}

// Leer el cuerpo de una solicitud
function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    let bodySize = 0;
    let tooLarge = false;

    // Recibe fragmentos de la solicitud
    req.on("data", (chunk) => {
      bodySize += chunk.length;
      if (bodySize > 1024 * 1024) {
        tooLarge = true;
        return;
      }
      body += chunk;
    });

    req.on("end", () => {
      if (tooLarge) {
        reject(new Error("REQUEST_BODY_TOO_LARGE"));
        return;
      }
      if (body.trim() === "") {
        reject(new Error("REQUEST_BODY_REQUIRED"));
        return;
      }

      // Interpreta contenido como JSON y convierte a objeto JS
      try {
        const parsedBody = JSON.parse(body);
        resolve(parsedBody);
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });

    // Captura errores
    req.on("error", (error) => {
      reject(error);
    });
  });
}

function configureCors(req, res) {
  const origin = req.headers.origin;

  if (origin === FRONTEND_ORIGIN) {
    res.setHeader("Access-Control-Allow-Origin", FRONTEND_ORIGIN);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Vary", "Origin");
  }
}

// Creación del servidor y estructura del enrutamiento
const server = createServer((req, res) => {

  configureCors(req, res);

  // Gestionar solicitudes preliminares de CORS
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Gestiona todas las solicitudes y errores de forma centralizada
  handleRequest(req, res, async () => {
    if (req.url.startsWith("/api/") && !isPublicRoute(req)) {
      await authenticateRequest(req);
    }

    if (req.method === "POST" && req.url === "/api/auth/register") {
      const result = await registerAccount(await readRequestBody(req));
      sendJson(res, 201, { success: true, data: result.user }, {
        "Set-Cookie": sessionCookie(result.token, 7 * 24 * 60 * 60)
      });
      return;
    }

    if (req.method === "POST" && req.url === "/api/auth/login") {
      const result = await loginAccount(await readRequestBody(req));
      sendJson(res, 200, { success: true, data: result.user }, {
        "Set-Cookie": sessionCookie(result.token, 7 * 24 * 60 * 60)
      });
      return;
    }

    if (req.method === "POST" && req.url === "/api/auth/reactivate") {
      const result = await reactivateAccount(await readRequestBody(req));
      sendJson(res, 200, { success: true, data: result.user }, {
        "Set-Cookie": sessionCookie(result.token, 7 * 24 * 60 * 60)
      });
      return;
    }

    if (req.method === "POST" && req.url === "/api/auth/logout") {
      await revokeSession(getSessionToken(req));
      sendJson(res, 200, { success: true, data: null }, {
        "Set-Cookie": sessionCookie("", 0)
      });
      return;
    }

    if (req.method === "GET" && req.url === "/api/auth/me") {
      sendJson(res, 200, { success: true, data: req.user });
      return;
    }

    if (req.method === "GET" && req.url === "/api/users") {
      const users = await getUserDirectory(getUserId(req));
      sendJson(res, 200, { success: true, data: users });
      return;
    }

    if (req.method === "PATCH" && req.url === "/api/users/me") {
      const user = await updateUserProfile(getUserId(req), await readRequestBody(req));
      sendJson(res, 200, { success: true, data: user });
      return;
    }

    if (req.method === "DELETE" && req.url === "/api/users/me") {
      await deactivateAccount(getUserId(req));
      sendJson(res, 200, { success: true, data: null }, {
        "Set-Cookie": sessionCookie("", 0)
      });
      return;
    }

    // Crea un nuevo item.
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

    // Obtiene las relaciones de compartición
    if (
      req.method === "GET" &&
      req.url.startsWith("/api/shares")
    ) {
      const userId = getUserId(req);
      // Onjto URL que puede interpretar los diferentes componentes de la dirección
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

    // Actualizar un item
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

    // Eliminar un item
    if (
      req.method === "DELETE" &&
      // Verifica esta estructura: /api/items/identificador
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

    // Obtener los items propios
    if (req.method === "GET" && req.url === "/api/items") {
      const userId = getUserId(req);
      const items = await getItems(userId);

      sendJson(res, 200, {
        success: true,
        data: items
      });

      return;
    }


    // Agregar una nota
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

    // Obtiene el historial de notas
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

    // Obtener un item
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

    // Consultar todos los grupos relacionados con un usuario
    if (req.method === "GET" && req.url === "/api/groups") {
      const userId = getUserId(req);
      const groups = await getGroups(userId);

      sendJson(res, 200, {
        success: true,
        data: groups
      });

      return;
    }

    // Obtener un grupo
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

    // Actualizar un grupo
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

    // Crear un grupo
    if (req.method === "DELETE" && req.url.match(/^\/api\/groups\/[^/]+$/)) {
      const userId = getUserId(req);
      const groupId = req.url.split("/")[3];
      const group = await deleteGroup(userId, groupId);
      sendJson(res, 200, { success: true, data: group });
      return;
    }

    // Crear un grupo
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

    // Obtener invitaciones relacionadas a un usuario
    if (req.method === "GET" && req.url === "/api/invitations") {
      const userId = getUserId(req);
      const invitations = await getInvitations(userId);

      sendJson(res, 200, {
        success: true,
        data: invitations
      });

      return;
    }

    // Crear una invitación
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

    // Aceptar una invitación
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


    // Rechazar una invitación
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

    // Eliminar un miembro o abandonar un grupo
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

    // Compartir item con un artículo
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

    // Elimina una relacion de compartición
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

    // Obtener link activo de un link publico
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

    // Crear un link publico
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

    // Revocar un link publico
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

    // Obtener item por un link publico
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

    // Obtener categorías predefinidas
    if (req.method === "GET" && req.url === "/api/categories") {
      const data = await getData();

      sendJson(res, 200, {
        success: true,
        data: data.categories
      });

      return;
    }

    // Endpoint no enconotrados
    sendJson(res, 404, {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Endpoint not found"
      }
    });

  });

});

// Iniciar el servidor HTTP
server.listen(PORT, HOST, () => {
  console.log(`Backend running at http://${HOST}:${PORT}`);
});
