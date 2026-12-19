import { getSessionUser } from "./services/authService.js";

const SESSION_COOKIE_NAME = "inventory_session";

export function getSessionToken(req) {
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader !== "string") {
    return null;
  }

  for (const entry of cookieHeader.split(";")) {
    const separator = entry.indexOf("=");
    if (separator < 0 || entry.slice(0, separator).trim() !== SESSION_COOKIE_NAME) {
      continue;
    }

    return entry.slice(separator + 1).trim();
  }

  return null;
}

export async function authenticateRequest(req) {
  const token = getSessionToken(req);
  if (!token) {
    throw new Error("AUTH_REQUIRED");
  }

  const user = await getSessionUser(token);
  if (!user) {
    throw new Error("SESSION_EXPIRED");
  }

  req.user = user;
  return user;
}
