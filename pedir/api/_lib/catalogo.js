/* Catálogo compartido: un solo archivo JSON en Vercel Blob (almacén público). */
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";

const RUTA = "catalogo/productos.json";
const CATEGORIAS = ["hojuelas", "empanadas", "quipes", "picaderas"];
const MAXIMO_PRODUCTOS = 300;

export class ErrorCatalogo extends Error {
  constructor(mensaje, status) { super(mensaje); this.status = status; }
}

function exigirAlmacen() {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    throw new ErrorCatalogo("Falta conectar el almacén Blob en Vercel", 503);
  }
}

// Lectura para clientes: pasa por la caché del Blob (hasta 60 s de retraso) y gasta menos operaciones
export async function leerPublico() {
  exigirAlmacen();
  const r = await get(RUTA, { access: "public" });
  return r ? new Response(r.stream).json() : null;
}

// Lectura para el panel: siempre la última versión, con su etag para detectar ediciones cruzadas
export async function leerActual() {
  exigirAlmacen();
  let meta;
  try { meta = await head(RUTA); } catch (e) {
    if (e instanceof BlobNotFoundError) return { productos: null, version: null };
    throw e;
  }
  const r = await fetch(`${meta.url}?v=${encodeURIComponent(meta.etag)}`, { cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo leer el catálogo: " + r.status);
  return { productos: await r.json(), version: meta.etag };
}

export async function guardar(productos, version) {
  exigirAlmacen();
  const conflicto = () => new ErrorCatalogo("El menú cambió desde que abriste el panel", 409);
  if (!version && (await leerActual()).version) throw conflicto();
  try {
    const r = await put(RUTA, JSON.stringify(productos), {
      access: "public", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 60,
      ...(version ? { allowOverwrite: true, ifMatch: version } : {})
    });
    return r.etag;
  } catch (e) {
    if (e instanceof BlobPreconditionFailedError) throw conflicto();
    throw e;
  }
}

// Devuelve una copia limpia, solo con los campos conocidos, o lanza un error 400
export function validar(lista) {
  const mal = (m) => { throw new ErrorCatalogo(m, 400); };
  if (!Array.isArray(lista) || lista.length === 0) mal("El menú no puede quedar vacío");
  if (lista.length > MAXIMO_PRODUCTOS) mal("Hay demasiados productos");
  const ids = new Set();
  return lista.map((p) => {
    const nombre = typeof p?.nombre === "string" ? p.nombre.trim() : "";
    if (!nombre || nombre.length > 100) mal("Cada producto necesita un nombre de hasta 100 letras");
    if (typeof p.id !== "string" || !/^[\w-]{1,60}$/.test(p.id) || ids.has(p.id)) mal(`Producto no válido: ${nombre}`);
    ids.add(p.id);
    const desc = typeof p.desc === "string" ? p.desc.trim() : "";
    if (desc.length > 300) mal(`La descripción de "${nombre}" es muy larga`);
    if (!CATEGORIAS.includes(p.categoria)) mal(`Categoría no válida en "${nombre}"`);
    if (p.estado !== "disponible" && p.estado !== "agotado") mal(`Estado no válido en "${nombre}"`);
    const cotizar = p.cotizar === true;
    const precio = typeof p.precio === "number" && Number.isFinite(p.precio) ? Math.round(p.precio * 100) / 100 : -1;
    if (precio < 0 || precio > 1000000 || (precio === 0 && !cotizar)) mal(`Escribe un precio mayor que 0 en "${nombre}"`);
    return { id: p.id, nombre, desc, precio, categoria: p.categoria, estado: p.estado, cotizar };
  });
}
