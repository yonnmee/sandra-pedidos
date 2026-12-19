import { leerPublico } from "./_lib/catalogo.js";
import { responder } from "./_lib/auth.js";

// Menú público. La caché de Vercel evita gastar una lectura de Blob por cada visita.
export async function GET(request) {
  // Un parámetro distinto en cada visita se saltaría la caché
  if (new URL(request.url).search) return responder({ error: "Sin parámetros" }, 400);
  try {
    return responder({ productos: await leerPublico() }, 200, {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": "max-age=240"
    });
  } catch (e) {
    if (!e.status) console.error(e);
    return responder({ error: "Menú no disponible" }, 503);
  }
}
