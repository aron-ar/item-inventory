import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual
} from "node:crypto";
import { promisify } from "node:util";
import { getData, updateData } from "../data/dataManager.js";

const scrypt = promisify(scryptCallback);
const PASSWORD_KEY_LENGTH = 64;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function normalizeEmail(email) {
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new Error("INVALID_EMAIL");
  }

  return email.trim().toLowerCase();
}

function validateDisplayName(displayName) {
  if (
    typeof displayName !== "string" ||
    displayName.trim().length < 1 ||
    displayName.trim().length > 60
  ) {
    throw new Error("INVALID_DISPLAY_NAME");
  }

  return displayName.trim();
}

function validatePassword(password) {
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 128
  ) {
    throw new Error("INVALID_PASSWORD");
  }
}

async function hashPassword(password, salt) {
  const result = await scrypt(password, salt, PASSWORD_KEY_LENGTH, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024
  });
  return result.toString("hex");
}

function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    createdAt: user.createdAt
  };
}

function createSession(data, userId) {
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();

  data.sessions = data.sessions.filter(
    (session) => Date.parse(session.expiresAt) > now.getTime() && !session.revokedAt
  );
  data.sessions.push({
    id: randomUUID(),
    userId,
    tokenHash: createHash("sha256").update(token).digest("hex"),
    createdAt: now.toISOString(),
    expiresAt,
    revokedAt: null
  });

  return { token, expiresAt };
}

async function credentialMatches(password, salt, expectedHash) {
  const actualHash = await hashPassword(password, salt);
  const actual = Buffer.from(actualHash, "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function registerAccount(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("INVALID_REGISTRATION");
  }

  const email = normalizeEmail(input.email);
  const displayName = validateDisplayName(input.displayName);
  validatePassword(input.password);

  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = await hashPassword(input.password, passwordSalt);

  return updateData((data) => {
    if (data.users.some((user) => user.email === email)) {
      throw new Error("EMAIL_ALREADY_REGISTERED");
    }

    const user = {
      id: randomUUID(),
      email,
      displayName,
      passwordSalt,
      passwordHash,
      isActive: true,
      deactivatedAt: null,
      createdAt: new Date().toISOString()
    };
    data.users.push(user);

    return {
      user: toPublicUser(user),
      ...createSession(data, user.id)
    };
  });
}

export async function loginAccount(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const email = normalizeEmail(input.email);
  validatePassword(input.password);
  const data = await getData();
  const user = data.users.find((record) => record.email === email);
  const passwordMatches = await credentialMatches(
    input.password,
    user?.passwordSalt || "00000000000000000000000000000000",
    user?.passwordHash || "0".repeat(PASSWORD_KEY_LENGTH * 2)
  );

  if (
    !user ||
    !user.passwordSalt ||
    !user.passwordHash ||
    !passwordMatches
  ) {
    throw new Error("INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new Error("ACCOUNT_DISABLED");
  }

  return updateData((currentData) => {
    const currentUser = currentData.users.find((record) => record.id === user.id);
    if (
      !currentUser ||
      !currentUser.isActive ||
      currentUser.passwordHash !== user.passwordHash
    ) {
      throw new Error("INVALID_CREDENTIALS");
    }

    return {
      user: toPublicUser(currentUser),
      ...createSession(currentData, currentUser.id)
    };
  });
}

export async function reactivateAccount(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const email = normalizeEmail(input.email);
  validatePassword(input.password);
  const data = await getData();
  const user = data.users.find((record) => record.email === email);
  const passwordMatches = await credentialMatches(
    input.password,
    user?.passwordSalt || "00000000000000000000000000000000",
    user?.passwordHash || "0".repeat(PASSWORD_KEY_LENGTH * 2)
  );

  if (
    !user ||
    !user.passwordSalt ||
    !user.passwordHash ||
    !passwordMatches
  ) {
    throw new Error("INVALID_CREDENTIALS");
  }

  return updateData((currentData) => {
    const currentUser = currentData.users.find((record) => record.id === user.id);
    if (!currentUser || currentUser.passwordHash !== user.passwordHash) {
      throw new Error("INVALID_CREDENTIALS");
    }

    currentUser.isActive = true;
    currentUser.deactivatedAt = null;

    return {
      user: toPublicUser(currentUser),
      ...createSession(currentData, currentUser.id)
    };
  });
}

export async function getSessionUser(token) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return null;
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const data = await getData();
  const session = data.sessions.find(
    (record) =>
      record.tokenHash === tokenHash &&
      !record.revokedAt &&
      Date.parse(record.expiresAt) > Date.now()
  );
  const user = session && data.users.find(
    (record) => record.id === session.userId && record.isActive
  );

  return user ? toPublicUser(user) : null;
}

export async function getUserDirectory(excludedUserId) {
  const data = await getData();
  return data.users
    .filter((user) => user.isActive && user.id !== excludedUserId)
    .map((user) => ({
      id: user.id,
      displayName: user.displayName
    }));
}

export async function revokeSession(token) {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return;
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  await updateData((data) => {
    const session = data.sessions.find((record) => record.tokenHash === tokenHash);
    if (session && !session.revokedAt) {
      session.revokedAt = new Date().toISOString();
    }
  });
}

export async function updateUserProfile(userId, input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("INVALID_PROFILE");
  }

  const hasDisplayName = Object.hasOwn(input, "displayName");
  const hasEmail = Object.hasOwn(input, "email");
  if (!hasDisplayName && !hasEmail) {
    throw new Error("INVALID_PROFILE");
  }

  const displayName = hasDisplayName ? validateDisplayName(input.displayName) : null;
  const email = hasEmail ? normalizeEmail(input.email) : null;

  return updateData((data) => {
    const user = data.users.find((record) => record.id === userId && record.isActive);
    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    if (email && data.users.some((record) => record.email === email && record.id !== userId)) {
      throw new Error("EMAIL_ALREADY_REGISTERED");
    }

    if (displayName) user.displayName = displayName;
    if (email) user.email = email;

    return toPublicUser(user);
  });
}

export async function deactivateAccount(userId) {
  await updateData((data) => {
    const user = data.users.find((record) => record.id === userId && record.isActive);
    if (!user) {
      throw new Error("USER_NOT_FOUND");
    }

    user.isActive = false;
    user.deactivatedAt = new Date().toISOString();

    for (const session of data.sessions) {
      if (session.userId === userId && !session.revokedAt) {
        session.revokedAt = user.deactivatedAt;
      }
    }
  });
}
