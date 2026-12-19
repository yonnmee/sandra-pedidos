import { claveCorrecta, configurado, cookieDeSesion, responder } from "../_lib/auth.js";

export async function POST(request) {
  if (!configurado()) {
    console.error("Falta ADMIN_PASSWORD, o ADMIN_SESSION_SECRET tiene menos de 32 caracteres.");
    return responder({ error: "Acceso de administrador sin configurar" }, 500);
  }
  const datos = await request.json().catch(() => null);
  if (!claveCorrecta(datos?.password)) return responder({ error: "Clave incorrecta" }, 401);
  return responder({ authenticated: true }, 200, { "Set-Cookie": cookieDeSesion() });
}
