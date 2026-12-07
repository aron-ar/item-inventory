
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

// Comprueba que existan las nueve colecciones y que sean arrays.
function validateData(data) {
  if (
    data === null ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    throw new Error("Invalid data structure: expected an object.");
  }

  for (const collection of REQUIRED_COLLECTIONS) {
    if (!Array.isArray(data[collection])) {
      throw new Error(
        `Invalid data structure: "${collection}" must be an array.`
      );
    }
  }

  return data;
}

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
