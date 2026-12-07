
// Crea un servidor HTTP
import { createServer } from "node:http";
import { initializeData } from "./data/dataManager.js";

const PORT = 3000;

// Inicialice los datos persistentes antes de iniciar el servidor.
await initializeData();


/*req -> Contiene información de la solicitud recibida
res -> Permite construir la respuesta
req.method -> Identifica el método HTTP (GET, POST, etc.)
req.url -> Identifica la dirección solicitada
writeHead() -> Define el código HTTP de respuesta
end() -> Envía y finaliza la respuesta
listen() -> Inicia el servidor en un puerto
*/

const server = createServer((req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200);

    res.end(
      JSON.stringify({
        success: true,
        message: "Personal Item Inventory API is running"
      })
    );

    return;
  }

  res.writeHead(404);

  res.end(
    JSON.stringify({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Endpoint not found"
      }
    })
  );
});

server.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
