//Constantes que contienen los valores permitidos para determinados campos de un objeto
const ITEM_CONDITIONS = [
  "New",
  "Like new",
  "Good",
  "Acceptable",
  "Poor",
  "For parts"
];

const ITEM_MANAGEMENT_DECISIONS = [
  "In use",
  "In storage",
  "Loaned",
  "For sale",
  "Broken",
  "Needs repair"
];

const PURCHASE_CURRENCIES = ["RUB", "USD", "EUR"];

// Comprueba si un valor es una fecha de calendario válida en formato AAAA-MM-DD
function isValidDate(value) {
  if (typeof value !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// Comprueba si existe una categoría. Permite seleccionar tanto categorías principales como subcategorías
function categoryExists(categoryId, categories) {
  return categories.some(
    (category) => category.id === categoryId
  );
}


// Valida los datos recibidos al crear o actualizar un elemento
export function validateItemInput(input, categories) {
  const errors = [];
  // Comprueba que el input es un objeto válido
  if (
    input === null ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    return [
      {
        field: "item",
        message: "Item data must be an object."
      }
    ];
  }

  // Comprueba que categories es un array
  if (!Array.isArray(categories)) {
    return [
      {
        field: "categories",
        message: "Categories data is invalid."
      }
    ];
  }

  // Comprueba Nombre *
  if (
    typeof input.name !== "string" ||
    input.name.trim() === ""
  ) {
    errors.push({
      field: "name",
      message: "Name is required."
    });
  }

  // Comprueba Descripción
  if (
    input.description !== undefined &&
    input.description !== null &&
    typeof input.description !== "string"
  ) {
    errors.push({
      field: "description",
      message: "Description must be a string."
    });
  }

  // Comprueba Categoría *
  if (
    typeof input.categoryId !== "string" ||
    !categoryExists(input.categoryId, categories)
  ) {
    errors.push({
      field: "categoryId",
      message: "A valid category is required."
    });
  }

  // Comprueba Ubicación *
  if (
    typeof input.location !== "string" ||
    input.location.trim() === ""
  ) {
    errors.push({
      field: "location",
      message: "Location is required."
    });
  }

  // Comprueba Cantidad
  if (
    !Number.isInteger(input.quantity) ||
    input.quantity < 1
  ) {
    errors.push({
      field: "quantity",
      message: "Quantity must be an integer greater than or equal to 1."
    });
  }

  // Comprueba Marca
  if (
    input.brand !== undefined &&
    input.brand !== null &&
    typeof input.brand !== "string"
  ) {
    errors.push({
      field: "brand",
      message: "Brand must be a string."
    });
  }

  // Comprueba Modelo
  if (
    input.model !== undefined &&
    input.model !== null &&
    typeof input.model !== "string"
  ) {
    errors.push({
      field: "model",
      message: "Model must be a string."
    });
  }

  // Comprueba Condición física incluido en ITEM_CONDITIONS *
  if (!ITEM_CONDITIONS.includes(input.condition)) {
    errors.push({
      field: "condition",
      message: "Condition value is not valid."
    });
  }

  // Comprueba Decisión de uso incluido en ITEM_MANAGEMENT_DECISIONS *
  if (!ITEM_MANAGEMENT_DECISIONS.includes(input.managementDecision)) {
    errors.push({
      field: "managementDecision",
      message: "Management decision value is not valid."
    });
  }

  // Comprueba Fecha de compra
  if (
    input.purchaseDate !== undefined &&
    input.purchaseDate !== null &&
    input.purchaseDate !== "" &&
    !isValidDate(input.purchaseDate)
  ) {
    errors.push({
      field: "purchaseDate",
      message: "Purchase date must use YYYY-MM-DD format."
    });
  }

  // Comprueba Precio de compra
  const hasPurchasePrice =
    input.purchasePrice !== undefined &&
    input.purchasePrice !== null;

  if (
    hasPurchasePrice &&
    (
      typeof input.purchasePrice !== "number" ||
      !Number.isFinite(input.purchasePrice) ||
      input.purchasePrice < 0
    )
  ) {
    errors.push({
      field: "purchasePrice",
      message: "Purchase price must be a non-negative number or null."
    });
  }

  // Comprueba Moneda de compra
  const hasPurchaseCurrency =
    input.purchaseCurrency !== undefined &&
    input.purchaseCurrency !== null &&
    input.purchaseCurrency !== "";

  if (hasPurchasePrice && !hasPurchaseCurrency) {
    errors.push({
      field: "purchaseCurrency",
      message: "Purchase currency is required when a purchase price is provided."
    });
  }

  if (!hasPurchasePrice && hasPurchaseCurrency) {
    errors.push({
      field: "purchaseCurrency",
      message: "Purchase currency must be null when purchase price is null."
    });
  }

  if (hasPurchaseCurrency && !PURCHASE_CURRENCIES.includes(input.purchaseCurrency)) {
    errors.push({
      field: "purchaseCurrency",
      message: "Purchase currency must be RUB, USD or EUR."
    });
  }

  return errors;
}
