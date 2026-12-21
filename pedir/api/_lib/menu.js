/* Menú vigente: productos y precios de Ordina (el sistema de la tienda), con las
   descripciones, "agotado" y "solo cotizar" que se guardan desde el panel de esta app.
   Si Ordina no responde, se usa el menú guardado en Vercel Blob como antes. */
import { leerPublico } from "./catalogo.js";

export const ORDINA_BASE_POR_DEFECTO = "https://ordina-pos.vercel.app";
const ESPERA_ORDINA_MS = 2500;
const CATEGORIAS = ["hojuelas", "empanadas", "quipes", "picaderas"];

// Minúsculas, sin acentos ni espacios dobles
export const normalizar = (t) =>
  String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

const slug = (t) => normalizar(t).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50);

// Dirección de Ordina a partir de ORDINA_APP_ORDERS_URL. Acepta el dominio solo, sin https://,
// con comillas o espacios; si no es una dirección (por ejemplo, una llave pegada ahí), usa la de siempre.
export function baseOrdina() {
  let t = String(process.env.ORDINA_APP_ORDERS_URL || "").trim().replace(/^["']+|["']+$/g, "").trim();
  if (t && !/^https?:\/\//i.test(t)) t = "https://" + t.replace(/^\/+/, "");
  try {
    const u = new URL(t);
    if (u.hostname.includes(".")) return u.origin;
  } catch { /* cae abajo */ }
  return ORDINA_BASE_POR_DEFECTO;
}

export async function leerOrdina() {
  const llave = process.env.WEB_ORDERS_SECRET;
  if (!llave) return null;
  try {
    const r = await fetch(baseOrdina() + "/api/integrations/app-catalog", {
      headers: { "x-orders-webhook-secret": llave },
      signal: AbortSignal.timeout(ESPERA_ORDINA_MS),
      cache: "no-store"
    });
    if (!r.ok) { console.error("Catálogo de Ordina no disponible", r.status); return null; }
    const datos = await r.json();
    return Array.isArray(datos.items) ? datos.items : null;
  } catch (e) {
    console.error("Sin respuesta del catálogo de Ordina", e?.name || e);
    return null;
  }
}

// Categoría de la app para un producto de Ordina: una de las 4 de siempre si el nombre coincide,
// la que ya tenía en el panel, o una nueva con el nombre que tiene en Ordina.
function categoriaPara(item, previo) {
  const id = normalizar(item.category);
  const nombre = normalizar(item.category_name);
  const fija = CATEGORIAS.find((c) => c === id || c === nombre || nombre.startsWith(c) || id.startsWith(c));
  if (fija) return { categoria: fija };
  if (previo && CATEGORIAS.includes(previo.categoria)) return { categoria: previo.categoria };
  const nueva = "o-" + (slug(item.category) || slug(item.category_name) || "otros");
  return { categoria: nueva, categoria_nombre: String(item.category_name || item.category || "Otros").slice(0, 60) };
}

/** Une Ordina (productos y precios) con el menú del panel (descripciones y estados). */
export function unirMenus(ordina, guardado) {
  const lista = Array.isArray(guardado) ? guardado : [];
  const porId = new Map(lista.map((p) => [p.id, p]));
  const porNombre = new Map(lista.map((p) => [normalizar(p.nombre), p]));
  const usados = new Set();
  const orden = new Map(lista.map((p, i) => [p.id, i]));

  const productos = ordina
    .filter((i) => i && typeof i.id === "string" && typeof i.name === "string" && Number.isFinite(i.price_cents) && i.price_cents > 0)
    .map((i) => {
      const previo = porId.get(i.id) || porNombre.get(normalizar(i.name));
      if (previo) usados.add(previo.id);
      return {
        id: i.id,
        nombre: i.name,
        desc: previo?.desc || "",
        precio: i.price_cents / 100,
        ...categoriaPara(i, previo),
        estado: previo?.estado === "agotado" ? "agotado" : "disponible",
        cotizar: false,
        _orden: previo ? orden.get(previo.id) : Infinity
      };
    });

  // Los "solo cotizar" del panel no tienen precio fijo en Ordina: se quedan
  for (const p of lista) if (p.cotizar && !usados.has(p.id)) productos.push({ ...p, _orden: orden.get(p.id) });

  productos.sort((a, b) => (a._orden === b._orden ? 0 : a._orden - b._orden));
  return productos.map(({ _orden, ...p }) => p);
}

export async function menuVigente() {
  const [ordina, guardado] = await Promise.all([leerOrdina(), leerPublico().catch(() => null)]);
  if (ordina && ordina.length) return { productos: unirMenus(ordina, guardado), fuente: "ordina" };
  return { productos: guardado, fuente: "panel" };
}
