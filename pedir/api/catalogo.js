import { menuVigente } from "./_lib/menu.js";
import { responder } from "./_lib/auth.js";

// Menú público: productos y precios de Ordina con las descripciones del panel.
// La caché de Vercel evita consultar Ordina y Blob en cada visita.
export async function GET(request) {
  // Un parámetro distinto en cada visita se saltaría la caché
  if (new URL(request.url).search) return responder({ error: "Sin parámetros" }, 400);
  try {
    const { productos, fuente } = await menuVigente();
    return responder({ productos, fuente }, 200, {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": "max-age=240"
    });
  } catch (e) {
    if (!e.status) console.error(e);
    return responder({ error: "Menú no disponible" }, 503);
  }
}
