/* Reenvía el pedido del modal "Mi pedido" al POS Ordina.
   La llave (WEB_ORDERS_SECRET) solo vive aquí, en el servidor: el navegador nunca la ve.
   Variables en Vercel:
     ORDINA_APP_ORDERS_URL  dirección completa, por ejemplo https://<ordina>.vercel.app/api/integrations/app-orders
     WEB_ORDERS_SECRET      la misma llave que tiene Ordina */
import { responder } from "../_lib/auth.js";
import { leerPublico } from "../_lib/catalogo.js";

const ESPERA_ORDINA_MS = 2500; // el navegador espera 3 s en total
const MAXIMO_BYTES = 20000;
const MAXIMO_PRODUCTOS = 100;

const textoLimpio = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const centavos = (rd) => Math.round(Number(rd) * 100);

// Solo se aceptan envíos desde esta misma página
function mismoOrigen(request) {
  const origen = request.headers.get("origin");
  if (!origen) return true;
  try { return new URL(origen).host === new URL(request.url).host; } catch { return false; }
}

async function catalogo() {
  try {
    const lista = await leerPublico();
    return new Map((Array.isArray(lista) ? lista : []).map((p) => [p.id, p]));
  } catch {
    return new Map(); // sin menú del servidor: se usan los datos del pedido y Ordina los revisa
  }
}

// Acepta la dirección aunque venga con espacios, comillas, sin https:// o solo con el dominio de Ordina
function direccionOrdina(valor) {
  let t = String(valor || "").trim().replace(/^["']+|["']+$/g, "").trim();
  if (!t) return null;
  if (!/^https?:\/\//i.test(t)) t = "https://" + t.replace(/^\/+/, "");
  try {
    const u = new URL(t);
    if (u.pathname === "/" || u.pathname === "") u.pathname = "/api/integrations/app-orders";
    return u.toString();
  } catch {
    return null;
  }
}

export async function POST(request) {
  if (!mismoOrigen(request)) return responder({ error: "No autorizado" }, 403);
  const destino = direccionOrdina(process.env.ORDINA_APP_ORDERS_URL);
  const llave = process.env.WEB_ORDERS_SECRET;
  if (!llave) return responder({ error: "Falta WEB_ORDERS_SECRET en Vercel" }, 503);
  if (!destino) {
    // Pistas sin mostrar el valor: sirven para ver si la variable está vacía, cambiada o mal pegada
    const crudo = String(process.env.ORDINA_APP_ORDERS_URL || "");
    return responder({
      error: "ORDINA_APP_ORDERS_URL falta o no es una dirección válida",
      pista: { largo: crudo.length, tiene_espacios: /\s/.test(crudo.trim()), tiene_punto: crudo.includes("."), igual_a_la_llave: crudo.trim() === llave.trim() }
    }, 503);
  }

  let datos;
  try {
    const crudo = await request.text();
    if (crudo.length > MAXIMO_BYTES) return responder({ error: "Pedido demasiado grande" }, 413);
    datos = JSON.parse(crudo);
  } catch {
    return responder({ error: "Pedido no válido" }, 400);
  }
  if (!datos || typeof datos !== "object") return responder({ error: "Pedido no válido" }, 400);

  const id = datos.external_order_id;
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) return responder({ error: "Pedido no válido" }, 400);

  // "Ana María Pérez" → nombre "Ana", apellido "María Pérez"
  const completo = textoLimpio(datos.nombre, 120).replace(/\s+/g, " ");
  const [nombre, ...resto] = completo.split(" ");
  const telefono = textoLimpio(datos.telefono, 30);
  const entrega = datos.entrega === "delivery" ? "delivery" : "recoger";
  const pago = datos.pago === "transferencia" ? "transferencia" : "efectivo";
  const pagaCon = Number(datos.paga_con);
  if (!nombre || telefono.replace(/\D/g, "").length < 7) return responder({ error: "Pedido no válido" }, 400);

  const lista = Array.isArray(datos.items) ? datos.items.slice(0, MAXIMO_PRODUCTOS) : [];
  const menu = await catalogo();
  const items = [];
  for (const it of lista) {
    const cantidad = Number(it?.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 1000) continue;
    const p = menu.get(it.id);
    // Nombre y precio del menú publicado; si no se pudo leer, los del pedido
    const descripcion = p ? p.nombre : textoLimpio(it.nombre, 120);
    const precio = p ? Number(p.precio) : Number(it.precio);
    if (!descripcion || !(precio > 0) || (p && p.cotizar)) continue;
    items.push({ product_id: textoLimpio(it.id, 100), description: descripcion, quantity: cantidad, unit_price_cents: centavos(precio) });
  }
  if (items.length === 0) return responder({ error: "Pedido vacío" }, 400);

  const cuerpo = {
    external_order_id: id,
    customer: { first_name: nombre, last_name: resto.join(" ") || null, phone: telefono },
    fulfillment: entrega,
    delivery_address: entrega === "delivery" ? textoLimpio(datos.direccion, 300) || null : null,
    payment_method: pago,
    cash_tendered_cents: pago === "efectivo" && pagaCon > 0 && pagaCon <= 10000000 ? centavos(pagaCon) : null,
    notes: textoLimpio(datos.notas, 800) || null,
    items
  };

  try {
    const r = await fetch(destino, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-orders-webhook-secret": llave },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(ESPERA_ORDINA_MS)
    });
    const respuesta = await r.json().catch(() => ({}));
    if (!r.ok || !respuesta.ok) {
      console.error("Ordina rechazó el pedido", r.status, respuesta.error || "");
      // El código de Ordina ayuda a saber qué revisar: 401 llave distinta, 404 dirección mal escrita, 503 falta configurar
      return responder({ error: "Ordina no recibió el pedido", ordina_status: r.status }, 502);
    }
    return responder({ ok: true, reference: typeof respuesta.reference === "string" ? respuesta.reference.slice(0, 20) : null });
  } catch (e) {
    // Motivo corto (sin datos privados) para saber qué revisar: TimeoutError, ENOTFOUND, URL no válida…
    const motivo = e?.name === "TimeoutError" ? "TimeoutError" : String(e?.cause?.code || e?.cause?.message || e?.message || e?.name || "").slice(0, 80);
    console.error("Sin respuesta de Ordina", motivo);
    return responder({ error: "Ordina no respondió", motivo }, 504);
  }
}
