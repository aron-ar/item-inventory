// Permite trabajar con archivos utilizando operaciones asíncronas basadas en promesas
import { readFile, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";
// Convierte una URL de archivo en una ruta que el sistema operativo puede utilizar
import { fileURLToPath } from "node:url";
// Se utiliza para generar los datos iniciales cuando todavía no existe el archivo data.json
import { createInitialData } from "./initialData.js";

//Ubicación de data.json
const DATA_FILE = process.env.INVENTORY_DATA_FILE
  ? resolve(process.env.INVENTORY_DATA_FILE)
  : fileURLToPath(new URL("../data.json", import.meta.url));
const TEMP_FILE = `${DATA_FILE}.tmp`;

// Nombres de las colecciones que deben existir dentro de data.json
const REQUIRED_COLLECTIONS = [
  "users",
  "sessions",
  "items",
  "groups",
  "groupMembers",
  "groupInvitations",
  "itemShares",
  "notes",
  "publicLinks",
  "categories"
];

//Crea una promesa que ya está resuelta. Esa promesa funciona como punto de partida de una cadena de operaciones
let writeQueue = Promise.resolve();

// Comprueba que los registros de una colección tengan identificadores únicos y válidos
function assertUniqueIds(collection, collectionName) {
  const ids = new Set();

  for (const record of collection) {
    // Id válido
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

    // Id duplicados
    if (ids.has(record.id)) {
      throw new Error(
        `Invalid data: duplicate id "${record.id}" in "${collectionName}".`
      );
    }

    ids.add(record.id);
  }
}

// Comprueba que una referencia apunte a un registro que realmente existe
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

// Comprueba que no existan relaciones duplicadas entre registros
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

// Coordina las validaciones anteriores y añade otras reglas específicas del modelo de datos
function validateData(data) {
  // data sea un objeto y no un array, null u otro tipo de valor
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid data structure: expected an object.");
  }

  // Recorre REQUIRED_COLLECTIONS y comprueba que cada propiedad exista y sea un array
  for (const collection of REQUIRED_COLLECTIONS) {
    if (!Array.isArray(data[collection])) {
      throw new Error(
        `Invalid data structure: "${collection}" must be an array.`
      );
    }
  }

  const emails = new Set();
  for (const user of data.users) {
    if (user.email !== null && user.email !== undefined) {
      if (typeof user.email !== "string" || user.email !== user.email.toLowerCase()) {
        throw new Error("Invalid data: user email must be normalized.");
      }

      if (emails.has(user.email)) {
        throw new Error(`Invalid data: duplicate email "${user.email}".`);
      }
      emails.add(user.email);
    }

    if (typeof user.isActive !== "boolean") {
      throw new Error(`Invalid data: user "${user.id}" must have an active status.`);
    }

    if (
      user.isActive &&
      (
        typeof user.email !== "string" ||
        typeof user.passwordSalt !== "string" ||
        typeof user.passwordHash !== "string"
      )
    ) {
      throw new Error(`Invalid data: active user "${user.id}" must have credentials.`);
    }
  }

  const sessionHashes = new Set();
  for (const session of data.sessions) {
    if (
      typeof session.tokenHash !== "string" ||
      !/^[a-f0-9]{64}$/.test(session.tokenHash) ||
      typeof session.expiresAt !== "string" ||
      Number.isNaN(Date.parse(session.expiresAt))
    ) {
      throw new Error(`Invalid data: session "${session.id}" is invalid.`);
    }

    if (sessionHashes.has(session.tokenHash)) {
      throw new Error("Invalid data: duplicate session token hash.");
    }
    sessionHashes.add(session.tokenHash);
  }

  // Validar los IDs de todas las colecciones
  for (const collection of REQUIRED_COLLECTIONS) {
    assertUniqueIds(data[collection], collection);
  }

  // Construir conjuntos de IDs para luego validar
  const userIds = new Set(data.users.map((record) => record.id));
  const itemIds = new Set(data.items.map((record) => record.id));
  const groupIds = new Set(data.groups.map((record) => record.id));
  const categoryIds = new Set(data.categories.map((record) => record.id));


  // Validar las referencias entre colecciones. Evita que existan registros huérfanos

  // items.ownerId <-> users.id
  assertReference(data.items, "ownerId", userIds, "items");
  assertReference(data.sessions, "userId", userIds, "sessions");
  // groups.ownerId <->  users.id
  assertReference(data.groups, "ownerId", userIds, "groups");

  // groupMembers.groupId <-> groups.id
  // groupMembers.userId <-> users.id
  assertReference(data.groupMembers, "groupId", groupIds, "groupMembers");
  assertReference(data.groupMembers, "userId", userIds, "groupMembers");
  
  //groupInvitations.groupId <-> groups.id
  //groupInvitations.invitedUserId <-> users.id
  //groupInvitations.invitedByUserId <-> users.id
  assertReference(data.groupInvitations, "groupId", groupIds, "groupInvitations");
  assertReference(data.groupInvitations, "invitedUserId", userIds, "groupInvitations");
  assertReference(data.groupInvitations, "invitedByUserId", userIds, "groupInvitations");

  // itemShares.itemId <-> items.id
  // itemShares.groupId <-> groups.id
  assertReference(data.itemShares, "itemId", itemIds, "itemShares");
  assertReference(data.itemShares, "groupId", groupIds, "itemShares");

  // notes.itemId <-> items.id
  // notes.authorId <-> users.id
  assertReference(data.notes, "itemId", itemIds, "notes");
  assertReference(data.notes, "authorId", userIds, "notes");
  
  // publicLinks.itemId <-> items.id
  assertReference(data.publicLinks, "itemId", itemIds, "publicLinks");

  // Valida que la categoria exista o que sea nula en cada item
  for (const item of data.items) {
    if (item.categoryId != null && !categoryIds.has(item.categoryId)) {
      throw new Error(
        `Invalid data: item "${item.id}" references a non-existing category.`
      );
    }
  }

  // Valida que la categoría padre exista y que no se haga referencia a sí misma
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

  // Valida que usuario no tenga relaciones de membresía duplicadas en un grupo
  assertUniquePairs(
    data.groupMembers,
    ["groupId", "userId"],
    "groupMembers"
  );

  // Valida que objeto no tenga relaciones de compartición duplicadas con el mismo grupo
  assertUniquePairs(
    data.itemShares,
    ["itemId", "groupId"],
    "itemShares"
  );

  // Validar invitaciones pendientes
  const pendingInvitations = data.groupInvitations.filter(
    (invitation) => invitation.status === "pending"
  );

  assertUniquePairs(
    pendingInvitations,
    ["groupId", "invitedUserId"],
    "groupInvitations"
  );

  // Comprobar que el propietario no tenga una membresía duplicada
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

  // Validar los enlaces públicos
  const tokens = new Set();
  const activeLinksByItem = new Set();

  for (const link of data.publicLinks) {
    // Token valido
    if (typeof link.token !== "string" || link.token.trim() === "") {
      throw new Error(
        `Invalid data: public link "${link.id}" must have a valid token.`
      );
    }
    // Token duplicado
    if (tokens.has(link.token)) {
      throw new Error(
        `Invalid data: duplicate public link token "${link.token}".`
      );
    }

    tokens.add(link.token);
    // Solo puede haber un enlace público activo por objeto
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

// Lee data.json, convvierte su contenido a un objeto JS y validar estructura
async function readDataFile() {
  const content = await readFile(DATA_FILE, "utf-8");
  const data = migrateLegacyData(JSON.parse(content));

  return validateData(data);
}

function migrateLegacyData(data) {
  let migrated = false;

  if (!Array.isArray(data.sessions)) {
    data.sessions = [];
    migrated = true;
  }

  if (Array.isArray(data.users)) {
    for (const user of data.users) {
      if (typeof user.isActive !== "boolean") {
        user.email = null;
        user.passwordSalt = null;
        user.passwordHash = null;
        user.isActive = false;
        user.deactivatedAt = null;
        migrated = true;
      }
    }
  }

  if (migrated) {
    Object.defineProperty(data, "__migrated", { value: true, enumerable: false });
  }

  return data;
}

// Recibe un objeto JavaScript y lo guarda en data.json
// Reduce el riesgo de dejar el data.json parcialmente escrito si falla la operación de escritura del temporal
async function saveDataFile(data) {
  validateData(data);

  const content = JSON.stringify(data, null, 2);
  // Escribe primero en un archivo temporal
  await writeFile(TEMP_FILE, content, "utf-8");
  await rename(TEMP_FILE, DATA_FILE);
}

// Inicializa el archivo o carga el existente en data.json.
// Determinar si el archivo de datos ya existe o si debe crearse.
export async function initializeData() {
  try {
    const data = await readDataFile();

    if (data.__migrated) {
      await saveDataFile(data);
      console.log("Legacy demo profiles were disabled; existing inventory data was preserved.");
      return data;
    }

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

// Permitir que otros archivos del backend puedan solicitar los datos almacenados
export async function getData() {
  return readDataFile();
}

// Ejecuta una modificación completa y secuencial (en cola)
// Espera a que termine la operación anterior antes de leer y modificar los datos. Así evitamos que dos solicitudes trabajen simultáneamente sobre versiones diferentes.
export function updateData(updateFunction) {
  // Esperar el turno en la cola
  const operation = writeQueue.then(async () => {
    const currentData = await readDataFile();
    // crea una copia profunda del objeto
    const updatedData = structuredClone(currentData);

    const result = await updateFunction(updatedData);

    await saveDataFile(updatedData);

    return result;
  });

  // Mantiene la cola operativa incluso si una operación falla
  writeQueue = operation.catch(() => {});

  return operation;
}
