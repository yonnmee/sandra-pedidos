/* Reenvía el pedido del modal "Mi pedido" al POS Ordina.
   La llave (WEB_ORDERS_SECRET) solo vive aquí, en el servidor: el navegador nunca la ve.
   Variables en Vercel:
     ORDINA_APP_ORDERS_URL  (opcional) dirección completa; si falta o no es válida se usa https://ordina-pos.vercel.app/api/integrations/app-orders
     WEB_ORDERS_SECRET      la misma llave que tiene Ordina */
import { responder } from "../_lib/auth.js";
import { baseOrdina } from "../_lib/menu.js";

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

export async function POST(request) {
  if (!mismoOrigen(request)) return responder({ error: "No autorizado" }, 403);
  const destino = baseOrdina() + "/api/integrations/app-orders";
  const llave = process.env.WEB_ORDERS_SECRET;
  if (!llave) return responder({ error: "Falta WEB_ORDERS_SECRET en Vercel" }, 503);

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
  // Ordina revisa cada producto contra su propio catálogo y usa sus precios
  const items = [];
  for (const it of lista) {
    const cantidad = Number(it?.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 1000) continue;
    const descripcion = textoLimpio(it.nombre, 120);
    const precio = Number(it.precio);
    if (!descripcion || !(precio > 0) || precio > 1000000) continue;
    items.push({ product_id: textoLimpio(it.id, 100), description: descripcion, quantity: cantidad, unit_price_cents: centavos(precio) });
  }
  if (items.length === 0) return responder({ error: "Pedido vacío" }, 400);

  // Fecha y hora de entrega elegida en la app (hora de República Dominicana, UTC−4 todo el año)
  const fecha = typeof datos.fecha_entrega === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(datos.fecha_entrega) ? datos.fecha_entrega : null;

  const cuerpo = {
    scheduled_for: fecha ? `${fecha}:00-04:00` : null,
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
    const texto = (v) => (typeof v === "string" ? v.slice(0, 20) : null);
    return responder({ ok: true, reference: texto(respuesta.reference), order_number: texto(respuesta.order_number) });
  } catch (e) {
    // Motivo corto (sin datos privados) para saber qué revisar: TimeoutError, ENOTFOUND, URL no válida…
    const motivo = e?.name === "TimeoutError" ? "TimeoutError" : String(e?.cause?.code || e?.cause?.message || e?.message || e?.name || "").slice(0, 80);
    console.error("Sin respuesta de Ordina", motivo);
    return responder({ error: "Ordina no respondió", motivo }, 504);
  }
}
