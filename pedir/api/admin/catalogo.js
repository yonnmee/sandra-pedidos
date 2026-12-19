import { requireAdmin, responder } from "../_lib/auth.js";
import { guardar, leerActual, validar } from "../_lib/catalogo.js";

function fallo(e) {
  if (e.status) return responder({ error: e.message }, e.status);
  console.error(e);
  return responder({ error: "No se pudo conectar con el almacén" }, 502);
}

export async function GET(request) {
  const bloqueo = requireAdmin(request);
  if (bloqueo) return bloqueo;
  try { return responder(await leerActual()); } catch (e) { return fallo(e); }
}

export async function PUT(request) {
  const bloqueo = requireAdmin(request);
  if (bloqueo) return bloqueo;
  try {
    const datos = await request.json().catch(() => null);
    const productos = validar(datos?.productos);
    const version = typeof datos.version === "string" ? datos.version : null;
    return responder({ productos, version: await guardar(productos, version) });
  } catch (e) { return fallo(e); }
}
