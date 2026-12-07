
import { readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createInitialData } from "./initialData.js";

const DATA_FILE = fileURLToPath(new URL("../data.json", import.meta.url));
const TEMP_FILE = `${DATA_FILE}.tmp`;

const REQUIRED_COLLECTIONS = [
  "users",
  "items",
  "groups",
  "groupMembers",
  "groupInvitations",
  "itemShares",
  "notes",
  "publicLinks",
  "categories"
];

let writeQueue = Promise.resolve();

// REVISAR CODIGO
function assertUniqueIds(collection, collectionName) {
  const ids = new Set();

  for (const record of collection) {
    if (
      !record ||
      typeof record !== "object" ||
      typeof record.id !== "string" ||
      record.id.trim() === ""
    ) {
      throw new Error(
        `Invalid data: every record in "${collectionName}" must have a valid id.`
      );
    }

    if (ids.has(record.id)) {
      throw new Error(
        `Invalid data: duplicate id "${record.id}" in "${collectionName}".`
      );
    }

    ids.add(record.id);
  }
}

function assertReference(records, field, validIds, collectionName) {
  for (const record of records) {
    if (
      typeof record[field] !== "string" ||
      !validIds.has(record[field])
    ) {
      throw new Error(
        `Invalid data: "${collectionName}" contains an invalid reference in "${field}".`
      );
    }
  }
}

function assertUniquePairs(records, fields, collectionName) {
  const pairs = new Set();

  for (const record of records) {
    const key = JSON.stringify(fields.map((field) => record[field]));

    if (pairs.has(key)) {
      throw new Error(
        `Invalid data: duplicate relationship in "${collectionName}".`
      );
    }

    pairs.add(key);
  }
}

function validateData(data) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid data structure: expected an object.");
  }

  for (const collection of REQUIRED_COLLECTIONS) {
    if (!Array.isArray(data[collection])) {
      throw new Error(
        `Invalid data structure: "${collection}" must be an array.`
      );
    }
  }

  // 1. Validate unique IDs in every collection.
  for (const collection of REQUIRED_COLLECTIONS) {
    assertUniqueIds(data[collection], collection);
  }

  // 2. Build ID sets for reference validation.
  const userIds = new Set(data.users.map((record) => record.id));
  const itemIds = new Set(data.items.map((record) => record.id));
  const groupIds = new Set(data.groups.map((record) => record.id));
  const categoryIds = new Set(data.categories.map((record) => record.id));

  // 3. Validate foreign-key references.
  assertReference(data.items, "ownerId", userIds, "items");
  assertReference(data.groups, "ownerId", userIds, "groups");

  assertReference(data.groupMembers, "groupId", groupIds, "groupMembers");
  assertReference(data.groupMembers, "userId", userIds, "groupMembers");

  assertReference(data.groupInvitations, "groupId", groupIds, "groupInvitations");
  assertReference(data.groupInvitations, "invitedUserId", userIds, "groupInvitations");
  assertReference(data.groupInvitations, "invitedByUserId", userIds, "groupInvitations");

  assertReference(data.itemShares, "itemId", itemIds, "itemShares");
  assertReference(data.itemShares, "groupId", groupIds, "itemShares");

  assertReference(data.notes, "itemId", itemIds, "notes");
  assertReference(data.notes, "authorId", userIds, "notes");

  assertReference(data.publicLinks, "itemId", itemIds, "publicLinks");

  // 4. Validate optional category references.
  for (const item of data.items) {
    if (item.categoryId != null && !categoryIds.has(item.categoryId)) {
      throw new Error(
        `Invalid data: item "${item.id}" references a non-existing category.`
      );
    }
  }

  // 5. Validate category hierarchy references.
  for (const category of data.categories) {
    if (category.parentId != null) {
      if (!categoryIds.has(category.parentId)) {
        throw new Error(
          `Invalid data: category "${category.id}" references a non-existing parent.`
        );
      }

      if (category.parentId === category.id) {
        throw new Error(
          `Invalid data: category "${category.id}" cannot be its own parent.`
        );
      }
    }
  }

  // 6. Validate unique relationships.
  assertUniquePairs(
    data.groupMembers,
    ["groupId", "userId"],
    "groupMembers"
  );

  assertUniquePairs(
    data.itemShares,
    ["itemId", "groupId"],
    "itemShares"
  );

  // 7. Validate invitation constraints.
  const pendingInvitations = data.groupInvitations.filter(
    (invitation) => invitation.status === "pending"
  );

  assertUniquePairs(
    pendingInvitations,
    ["groupId", "invitedUserId"],
    "groupInvitations"
  );

  // 8. A group owner must not have a GroupMember record.
  for (const group of data.groups) {
    const ownerMembershipExists = data.groupMembers.some(
      (member) =>
        member.groupId === group.id &&
        member.userId === group.ownerId
    );

    if (ownerMembershipExists) {
      throw new Error(
        `Invalid data: group owner "${group.ownerId}" cannot be a member of their own group.`
      );
    }
  }

  // 9. Validate public link constraints.
  const tokens = new Set();
  const activeLinksByItem = new Set();

  for (const link of data.publicLinks) {
    if (typeof link.token !== "string" || link.token.trim() === "") {
      throw new Error(
        `Invalid data: public link "${link.id}" must have a valid token.`
      );
    }

    if (tokens.has(link.token)) {
      throw new Error(
        `Invalid data: duplicate public link token "${link.token}".`
      );
    }

    tokens.add(link.token);

    if (link.status === "active") {
      if (activeLinksByItem.has(link.itemId)) {
        throw new Error(
          `Invalid data: item "${link.itemId}" has more than one active public link.`
        );
      }

      activeLinksByItem.add(link.itemId);
    }
  }

  return data;
}


// REVISAR CODIGO HASSTA AQUI


// Lee y valida el archivo JSON
async function readDataFile() {
  const content = await readFile(DATA_FILE, "utf-8");
  const data = JSON.parse(content);

  return validateData(data);
}

// Guarda los datos mediante un archivo temporal
// Primero se escribe data.json.tmp y después se reemplaza el archivo original. Si la escritura falla antes del reemplazo, el original permanece intacto.
async function saveDataFile(data) {
  validateData(data);

  const content = JSON.stringify(data, null, 2);

  await writeFile(TEMP_FILE, content, "utf-8");
  await rename(TEMP_FILE, DATA_FILE);
}

// Inicializa el archivo o carga el existente en data.json
export async function initializeData() {
  try {
    const data = await readDataFile();

    console.log("Data file loaded successfully.");
    return data;
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw new Error(
        `Could not initialize data file: ${error.message}`
      );
    }
  }

  const initialData = createInitialData();

  await saveDataFile(initialData);

  console.log("Initial data file created successfully.");

  return initialData;
}

// Lee los datos guardados
export async function getData() {
  return readDataFile();
}

// Ejecuta una modificación completa y secuencial
// Espera a que termine la operación anterior antes de leer y modificar los datos. Así evitamos que dos solicitudes trabajen simultáneamente sobre versiones diferentes.
export function updateData(updateFunction) {
  const operation = writeQueue.then(async () => {
    const currentData = await readDataFile();
    const updatedData = structuredClone(currentData);

    const result = await updateFunction(updatedData);

    validateData(updatedData);
    await saveDataFile(updatedData);

    return result;
  });

  // Mantiene la cola operativa incluso si una operación falla
  writeQueue = operation.catch(() => {});

  return operation;
}
