/* Sesión de administrador: cookie HttpOnly firmada con HMAC-SHA256.
   Los archivos dentro de carpetas con "_" no se publican como endpoints. */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// El prefijo __Host- obliga al navegador a exigir Secure, Path=/ y sin Domain
const COOKIE = "__Host-se_admin";
const DURACION_SEG = 8 * 60 * 60;
const SECRETO_MINIMO = 32;

export function responder(datos, status = 200, cabeceras = {}) {
  return Response.json(datos, { status, headers: { "Cache-Control": "no-store", ...cabeceras } });
}

// Sin clave o sin un secreto largo, nadie puede entrar
export function configurado() {
  return Boolean(process.env.ADMIN_PASSWORD) && (process.env.ADMIN_SESSION_SECRET || "").length >= SECRETO_MINIMO;
}

// Se comparan resúmenes del mismo largo para no revelar nada por tiempo de respuesta
function iguales(a, b) {
  const resumen = (t) => createHash("sha256").update(t).digest();
  return timingSafeEqual(resumen(a), resumen(b));
}

export function claveCorrecta(clave) {
  return configurado() && typeof clave === "string" && iguales(clave, process.env.ADMIN_PASSWORD);
}

// La clave forma parte de la firma: al cambiarla se cierran todas las sesiones
function firmar(vence) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET)
    .update(JSON.stringify(["admin", vence, process.env.ADMIN_PASSWORD]))
    .digest("base64url");
}

const cookie = (valor, segundos) =>
  `${COOKIE}=${valor}; Path=/; Max-Age=${segundos}; HttpOnly; Secure; SameSite=Lax`;

export function cookieDeSesion() {
  const vence = String(Math.floor(Date.now() / 1000) + DURACION_SEG);
  return cookie(`${vence}.${firmar(vence)}`, DURACION_SEG);
}

export const cookieBorrada = () => cookie("", 0);

export function esAdmin(req) {
  if (!configurado()) return false;
  const par = (req.headers.get("cookie") || "").split(";").map((c) => c.trim()).find((c) => c.startsWith(COOKIE + "="));
  if (!par) return false;
  const [vence, firma, sobra] = par.slice(COOKIE.length + 1).split(".");
  if (!/^\d{1,12}$/.test(vence) || !firma || sobra !== undefined) return false;
  return iguales(firma, firmar(vence)) && Number(vence) > Date.now() / 1000;
}

/* Uso en cualquier endpoint privado, siempre como primera línea:
     const bloqueo = requireAdmin(request);
     if (bloqueo) return bloqueo;
   Devuelve una respuesta 401 si no hay sesión válida, o null si la hay. */
export function requireAdmin(req) {
  return esAdmin(req) ? null : responder({ error: "No autorizado" }, 401);
}
