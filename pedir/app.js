/* =========================================================
   Sandra Empanadas · Pedidos
   JavaScript puro, sin dependencias. Datos en localStorage.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Configuración del negocio ---------- */
  const NEGOCIO = {
    nombre: "Sandra Empanadas",
    whatsapp: "18098132962",
    telefonoVisible: "809-813-2962",
    ciudad: "La Romana",
    zonaHoraria: "America/Santo_Domingo",
    // 0 = domingo … 6 = sábado. Horas en formato 24 h.
    horario: {
      0: { abre: 8, cierra: 15 },
      1: { abre: 8, cierra: 18 }, 2: { abre: 8, cierra: 18 }, 3: { abre: 8, cierra: 18 },
      4: { abre: 8, cierra: 18 }, 5: { abre: 8, cierra: 18 }, 6: { abre: 8, cierra: 18 }
    }
  };

  const PIN_POR_DEFECTO = "1234";

  const CATEGORIAS = [
    { id: "hojuelas", nombre: "Hojuelas y cativías", nota: "Hojuelas en varios tamaños y cativías de yuca rellenas." },
    { id: "empanadas", nombre: "Empanadas", nota: "Empanadas de yuca, doraditas y hechas al momento." },
    { id: "quipes", nombre: "Quipes y bocadillos", nota: "Quipes, bollitos de yuca, croquetas y pastelitos con cubierta de harina y relleno." },
    { id: "picaderas", nombre: "Picaderas por encargo", nota: "Crudas para freír o fritas listas para servir. Precio por unidad. Escribe la fecha del encargo en las notas del pedido." }
  ];

  // Precios iniciales de referencia: edítalos desde el panel de administrador.
  const PRODUCTOS_POR_DEFECTO = [
    // Hojuelas y cativías
    { id: "hojuela-viaje", nombre: "Hojuela viaje", desc: "", precio: 20, categoria: "hojuelas", estado: "disponible", cotizar: false },
    { id: "hojuela-grande", nombre: "Hojuela grande", desc: "", precio: 16, categoria: "hojuelas", estado: "disponible", cotizar: false },
    { id: "hojuela-mediana", nombre: "Hojuela mediana", desc: "", precio: 8, categoria: "hojuelas", estado: "disponible", cotizar: false },
    { id: "hojuela-pequena", nombre: "Hojuela pequeña", desc: "", precio: 7, categoria: "hojuelas", estado: "disponible", cotizar: false },
    { id: "cativia-pollo", nombre: "Cativía de yuca de pollo", desc: "Hojuela de yuca rellena de pollo.", precio: 50, categoria: "hojuelas", estado: "disponible", cotizar: false },
    { id: "cativia-res", nombre: "Cativía de yuca de res", desc: "Hojuela de yuca rellena de res.", precio: 50, categoria: "hojuelas", estado: "disponible", cotizar: false },
    // Empanadas
    { id: "emp-grande-pollo-consumidor", nombre: "Empanada grande de pollo", desc: "", precio: 45, categoria: "empanadas", estado: "disponible", cotizar: false },
    { id: "emp-grande-res-consumidor", nombre: "Empanada grande de res", desc: "", precio: 45, categoria: "empanadas", estado: "disponible", cotizar: false },
    // Quipes y bocadillos
    { id: "quipe-res", nombre: "Quipe de res", desc: "Kipe de trigo relleno de carne de res.", precio: 40, categoria: "quipes", estado: "disponible", cotizar: false },
    { id: "bollito-yuca", nombre: "Bollito de yuca", desc: "Bolitas de yuca rellenas de queso.", precio: 25, categoria: "quipes", estado: "disponible", cotizar: false },
    { id: "croqueta-pollo", nombre: "Croqueta de pollo", desc: "Cremosa por dentro, crujiente por fuera.", precio: 35, categoria: "quipes", estado: "disponible", cotizar: false },
    { id: "pastelito-pollo", nombre: "Pastelito de pollo", desc: "Cubierta de harina con relleno de pollo.", precio: 35, categoria: "quipes", estado: "disponible", cotizar: false },
    { id: "pastelito-res", nombre: "Pastelito de res", desc: "Cubierta de harina con relleno de res.", precio: 35, categoria: "quipes", estado: "disponible", cotizar: false },
    { id: "pastelito-queso", nombre: "Pastelito de queso", desc: "Cubierta de harina con relleno de queso.", precio: 30, categoria: "quipes", estado: "disponible", cotizar: false },
    // Picaderas por encargo
    { id: "pic-cruda-empanada", nombre: "Empanada de picadera (cruda)", desc: "Se entrega cruda, para freír.", precio: 23, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-cruda-bollito", nombre: "Bollito de yuca de picadera (crudo)", desc: "Se entrega crudo, para freír.", precio: 23, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-cruda-quipe", nombre: "Quipe de picadera (crudo)", desc: "Se entrega crudo, para freír.", precio: 23, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-cruda-croqueta", nombre: "Croqueta de picadera (cruda)", desc: "Se entrega cruda, para freír.", precio: 23, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-cruda-pastelito", nombre: "Pastelito de picadera (crudo)", desc: "Se entrega crudo, para freír.", precio: 23, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-frita-empanada", nombre: "Empanada de picadera (frita)", desc: "Frita, lista para servir.", precio: 25, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-frita-bollito", nombre: "Bollito de yuca de picadera (frito)", desc: "Frito, listo para servir.", precio: 25, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-frita-quipe", nombre: "Quipe de picadera (frito)", desc: "Frito, listo para servir.", precio: 25, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-frita-croqueta", nombre: "Croqueta de picadera (frita)", desc: "Frita, lista para servir.", precio: 25, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "pic-frita-pastelito", nombre: "Pastelito de picadera (frito)", desc: "Frito, listo para servir.", precio: 25, categoria: "picaderas", estado: "disponible", cotizar: false },
    { id: "hojuelas-encargo", nombre: "Pedidos de hojuelas de yuca", desc: "Hojuelas de yuca por docena o al por mayor.", precio: 0, categoria: "picaderas", estado: "disponible", cotizar: true }
  ];

  /* ---------- Almacenamiento seguro ---------- */
  const CLAVES = {
    productos: "se_productos_v1",
    pin: "se_pin_v1",
    cliente: "se_cliente_v1",
    carrito: "se_carrito_v1",
    cuentas: "se_cuentas_v1"
  };
  const almacen = {
    leer(clave, porDefecto) {
      try {
        const v = localStorage.getItem(clave);
        return v === null ? porDefecto : JSON.parse(v);
      } catch (e) { return porDefecto; }
    },
    guardar(clave, valor) {
      try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) { /* almacenamiento no disponible */ }
    },
    borrar(clave) {
      try { localStorage.removeItem(clave); } catch (e) { /* nada */ }
    }
  };

  const clonar = (o) => JSON.parse(JSON.stringify(o));

  /* ---------- Estado ---------- */
  let productos = almacen.leer(CLAVES.productos, null);
  if (!Array.isArray(productos) || productos.length === 0) productos = clonar(PRODUCTOS_POR_DEFECTO);
  let carrito = almacen.leer(CLAVES.carrito, {}) || {};
  let cliente = almacen.leer(CLAVES.cliente, null);
  let categoriaActiva = CATEGORIAS[0].id;
  let adminDesbloqueado = false;

  const guardarProductos = () => almacen.guardar(CLAVES.productos, productos);
  const guardarCarrito = () => almacen.guardar(CLAVES.carrito, carrito);
  const obtenerPin = () => String(almacen.leer(CLAVES.pin, PIN_POR_DEFECTO) || PIN_POR_DEFECTO);

  /* ---------- Utilidades ---------- */
  const $ = (sel) => document.querySelector(sel);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const formatoRD = (n) => "RD$" + Number(n || 0).toLocaleString("es-DO", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const nuevoId = () => "p-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const buscarProducto = (id) => productos.find((p) => p.id === id);
  const nombreCategoria = (id) => (CATEGORIAS.find((c) => c.id === id) || {}).nombre || id;

  let toastTimer;
  function aviso(texto) {
    const t = $("#toast");
    t.textContent = texto;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function abrirModal(dlg) {
    if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); }
    else dlg.setAttribute("open", "");
  }
  function cerrarModal(dlg) {
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  }
  // Cerrar al tocar el fondo
  document.querySelectorAll("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) cerrarModal(dlg); });
  });

  function enlaceWhatsApp(texto) {
    return "https://wa.me/" + NEGOCIO.whatsapp + (texto ? "?text=" + encodeURIComponent(texto) : "");
  }

  /* ---------- Horario ---------- */
  function horaDominicana() {
    try {
      const partes = new Intl.DateTimeFormat("en-US", {
        timeZone: NEGOCIO.zonaHoraria, weekday: "short", hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(new Date());
      const get = (t) => (partes.find((p) => p.type === t) || {}).value;
      const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { dia: dias[get("weekday")], hora: Number(get("hour")) % 24, minuto: Number(get("minute")) };
    } catch (e) {
      const d = new Date();
      return { dia: d.getDay(), hora: d.getHours(), minuto: d.getMinutes() };
    }
  }
  const fmtHora = (h) => (h === 12 ? "12:00 p. m." : h > 12 ? (h - 12) + ":00 p. m." : h + ":00 a. m.");

  function actualizarHorario() {
    const { dia, hora, minuto } = horaDominicana();
    const h = NEGOCIO.horario[dia];
    const ahora = hora + minuto / 60;
    const abierto = h && ahora >= h.abre && ahora < h.cierra;
    const dot = $("#statusDot");
    dot.className = "status-dot " + (abierto ? "abierto" : "cerrado");
    if (abierto) {
      $("#statusText").textContent = "Recibiendo pedidos · hasta las " + fmtHora(h.cierra);
    } else {
      let msg = "Cerrado";
      if (h && ahora < h.abre) msg += " · abre hoy a las " + fmtHora(h.abre);
      else {
        const manana = NEGOCIO.horario[(dia + 1) % 7];
        if (manana) msg += " · abre mañana a las " + fmtHora(manana.abre);
      }
      $("#statusText").textContent = msg;
    }
  }

  /* ---------- Pestañas ---------- */
  function pintarPestanas() {
    const cont = $("#tabs");
    cont.innerHTML = CATEGORIAS.map((c) =>
      `<button class="tab" role="tab" type="button" data-cat="${esc(c.id)}" aria-selected="${c.id === categoriaActiva}">${esc(c.nombre)}</button>`
    ).join("");
    const cat = CATEGORIAS.find((c) => c.id === categoriaActiva);
    $("#catNote").textContent = cat ? cat.nota : "";
  }
  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (!b) return;
    categoriaActiva = b.dataset.cat;
    pintarPestanas();
    pintarCatalogo();
    // pintarPestanas() recrea los botones: hay que buscar el nuevo, no usar "b"
    const activa = $('#tabs .tab[aria-selected="true"]');
    if (activa) activa.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  });

  /* ---------- Casilla de cantidad ---------- */
  const CANTIDAD_MAXIMA = 9999;
  const casillaCantidad = (p, cant) =>
    `<input class="qty-num" type="text" inputmode="numeric" placeholder="0" autocomplete="off" data-cant="${esc(p.id)}" value="${cant || ""}" aria-label="Cantidad de ${esc(p.nombre)}" ${p.estado === "agotado" ? "disabled" : ""} />`;

  // Mientras se escribe no se vuelve a pintar la casilla, para no perder el cursor
  function escribirCantidad(campo) {
    const p = buscarProducto(campo.dataset.cant);
    if (!p || p.cotizar || p.estado === "agotado") return;
    const limpio = campo.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 4);
    if (campo.value !== limpio) campo.value = limpio;
    const cant = Math.min(CANTIDAD_MAXIMA, Number(limpio) || 0);
    if (cant === 0) delete carrito[p.id]; else carrito[p.id] = cant;
    guardarCarrito();
    actualizarBarra(false);
    campo.closest(".qty").querySelector("[data-menos]").disabled = cant === 0;
  }
  function activarCasillas(cont, alEscribir, alTerminar) {
    cont.addEventListener("focusin", (e) => { if (e.target.matches("[data-cant]")) e.target.select(); });
    cont.addEventListener("input", (e) => {
      if (!e.target.matches("[data-cant]")) return;
      escribirCantidad(e.target);
      if (alEscribir) alEscribir(e.target);
    });
    cont.addEventListener("focusout", (e) => {
      if (!e.target.matches("[data-cant]")) return;
      const cant = carrito[e.target.dataset.cant] || 0;
      e.target.value = cant || "";
      if (alTerminar) alTerminar(cant);
    });
    // Enter confirma la cantidad sin enviar el pedido
    cont.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("[data-cant]")) { e.preventDefault(); e.target.blur(); }
    });
  }

  /* ---------- Catálogo ---------- */
  function pintarCatalogo() {
    const lista = productos.filter((p) => p.categoria === categoriaActiva);
    const cont = $("#catalogo");
    if (lista.length === 0) {
      cont.innerHTML = `<p class="empty">No hay productos en esta categoría por ahora.</p>`;
      return;
    }
    cont.innerHTML = lista.map((p) => {
      const agotado = p.estado === "agotado";
      const cant = carrito[p.id] || 0;
      let badge;
      if (agotado) badge = `<span class="badge no">Agotado</span>`;
      else if (p.cotizar) badge = `<span class="badge enc">Por encargo</span>`;
      else badge = `<span class="badge ok">Disponible</span>`;

      let abajo;
      if (p.cotizar) {
        const precio = Number(p.precio) > 0
          ? `<span class="price"><small>desde</small> ${formatoRD(p.precio)}</span>`
          : `<span class="price"><small>Precio según cantidad</small></span>`;
        abajo = `${precio}
          <button class="btn btn-whatsapp btn-sm" type="button" data-cotizar="${esc(p.id)}" ${agotado ? "disabled" : ""}>Cotizar por WhatsApp</button>`;
      } else {
        abajo = `<span class="price">${formatoRD(p.precio)}</span>
          <div class="qty" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
            <button type="button" data-menos="${esc(p.id)}" aria-label="Quitar uno" ${cant === 0 ? "disabled" : ""}>−</button>
            ${casillaCantidad(p, cant)}
            <button type="button" class="plus" data-mas="${esc(p.id)}" aria-label="Agregar uno" ${agotado ? "disabled" : ""}>+</button>
          </div>`;
      }
      return `<article class="card ${agotado ? "agotado" : ""} ${p.cotizar ? "cotizar" : ""}">
          <div class="card-top"><h3>${esc(p.nombre)}</h3>${badge}</div>
          ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}
          <div class="card-bottom">${abajo}</div>
        </article>`;
    }).join("");
  }

  function cambiarCantidad(id, delta) {
    const p = buscarProducto(id);
    if (!p || p.cotizar) return;
    if (delta > 0 && p.estado === "agotado") return;
    const nueva = Math.max(0, Math.min(CANTIDAD_MAXIMA, (carrito[id] || 0) + delta));
    if (nueva === 0) delete carrito[id]; else carrito[id] = nueva;
    guardarCarrito();
    pintarCatalogo();
    actualizarBarra(delta > 0);
    if ($("#modalPedido").open) pintarResumen();
  }

  function cotizar(id) {
    const p = buscarProducto(id);
    if (!p) return;
    const nom = cliente && cliente.nombre ? cliente.nombre : "";
    const texto = `¡Hola, ${NEGOCIO.nombre}! ${nom ? "Soy " + nom + ". " : ""}Quisiera cotizar: *${p.nombre}*.\n` +
      `• Cantidad aproximada: \n• Fecha y hora: \n• Recoger o delivery en ${NEGOCIO.ciudad}: \n¡Gracias!`;
    window.open(enlaceWhatsApp(texto), "_blank", "noopener");
  }

  $("#catalogo").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mas) cambiarCantidad(b.dataset.mas, 1);
    else if (b.dataset.menos) cambiarCantidad(b.dataset.menos, -1);
    else if (b.dataset.cotizar) cotizar(b.dataset.cotizar);
  });

  activarCasillas($("#catalogo"));

  /* ---------- Carrito y barra ---------- */
  function lineasCarrito() {
    const lineas = [];
    Object.keys(carrito).forEach((id) => {
      const p = buscarProducto(id);
      const cant = carrito[id];
      if (!p || p.cotizar || !cant) { delete carrito[id]; return; }
      lineas.push({ p, cant, sub: cant * Number(p.precio || 0) });
    });
    return lineas;
  }
  const totales = () => lineasCarrito().reduce((a, l) => ({ unidades: a.unidades + l.cant, total: a.total + l.sub }), { unidades: 0, total: 0 });

  function actualizarBarra(animar) {
    const { unidades, total } = totales();
    const c = $("#contador");
    c.textContent = unidades;
    $("#barTotal").textContent = unidades ? formatoRD(total) : "";
    if (animar) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
  }

  /* ---------- Modal "Ver mi pedido" ---------- */
  function pintarResumen() {
    const lineas = lineasCarrito();
    const res = $("#resumen");
    if (lineas.length === 0) {
      res.innerHTML = `<p class="empty">Tu pedido está vacío.<br/>Agrega productos con el botón <strong>+</strong>.</p>`;
      $("#checkout").hidden = true;
      return;
    }
    $("#checkout").hidden = false;
    const { total } = totales();
    res.innerHTML = lineas.map((l) => `
      <div class="line">
        <div>
          <div class="line-name">${esc(l.p.nombre)}</div>
          <div class="line-meta" data-meta="${esc(l.p.id)}">${l.cant} × ${formatoRD(l.p.precio)} = <strong>${formatoRD(l.sub)}</strong></div>
        </div>
        <div class="qty" role="group" aria-label="Cantidad de ${esc(l.p.nombre)}">
          <button type="button" data-menos="${esc(l.p.id)}" aria-label="Quitar uno">−</button>
          ${casillaCantidad(l.p, l.cant)}
          <button type="button" class="plus" data-mas="${esc(l.p.id)}" aria-label="Agregar uno" ${l.p.estado === "agotado" ? "disabled" : ""}>+</button>
        </div>
      </div>`).join("") +
      `<div class="total-row"><span>Total</span><span id="resumenTotal">${formatoRD(total)}</span></div>`;
    actualizarCambio();
  }
  $("#resumen").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.mas) cambiarCantidad(b.dataset.mas, 1);
    else if (b.dataset.menos) cambiarCantidad(b.dataset.menos, -1);
  });

  activarCasillas($("#resumen"), (campo) => {
    const p = buscarProducto(campo.dataset.cant);
    const cant = carrito[p.id] || 0;
    const meta = campo.closest(".line").querySelector("[data-meta]");
    meta.innerHTML = `${cant} × ${formatoRD(p.precio)} = <strong>${formatoRD(cant * Number(p.precio || 0))}</strong>`;
    $("#resumenTotal").textContent = formatoRD(totales().total);
    actualizarCambio();
    pintarCatalogo();
  }, (cant) => { if (cant === 0) pintarResumen(); });

  function valorRadio(nombre) {
    const r = document.querySelector(`input[name="${nombre}"]:checked`);
    return r ? r.value : "";
  }

  function actualizarCamposPedido() {
    const delivery = valorRadio("entrega") === "delivery";
    $("#wrapDireccion").hidden = !delivery;
    $("#notaDelivery").hidden = !delivery;
    const efectivo = valorRadio("pago") === "efectivo";
    $("#wrapPagoCon").hidden = !efectivo;
    $("#cambioTxt").hidden = !efectivo;
    $("#notaTransfer").hidden = efectivo;
    actualizarCambio();
  }
  function actualizarCambio() {
    const pagaCon = Number($("#pedPagoCon").value);
    const { total } = totales();
    const t = $("#cambioTxt");
    if (!pagaCon) { t.textContent = ""; return; }
    if (pagaCon < total) t.textContent = "El monto es menor que el total del pedido.";
    else t.textContent = "Tu cambio sería " + formatoRD(pagaCon - total) + (valorRadio("entrega") === "delivery" ? " (sin contar el delivery)." : ".");
  }
  document.querySelectorAll('input[name="entrega"], input[name="pago"]').forEach((r) => r.addEventListener("change", actualizarCamposPedido));
  $("#pedPagoCon").addEventListener("input", actualizarCambio);

  $("#btnVerPedido").addEventListener("click", () => {
    if (cliente) {
      if (!$("#pedNombre").value) $("#pedNombre").value = [cliente.nombre, cliente.apellido].filter(Boolean).join(" ");
      if (!$("#pedTelefono").value) $("#pedTelefono").value = cliente.telefono || "";
      if (!$("#pedDireccion").value && cliente.direccion) $("#pedDireccion").value = cliente.direccion;
    }
    $("#pedidoError").hidden = true;
    pintarResumen();
    actualizarCamposPedido();
    abrirModal($("#modalPedido"));
  });
  $("#btnCerrarPedido").addEventListener("click", () => cerrarModal($("#modalPedido")));
  $("#btnVaciar").addEventListener("click", () => {
    if (!confirm("¿Vaciar todo el pedido?")) return;
    carrito = {};
    guardarCarrito();
    pintarCatalogo(); pintarResumen(); actualizarBarra(false);
  });

  function mostrarErrorPedido(msg, campo) {
    const e = $("#pedidoError");
    e.textContent = msg;
    e.hidden = false;
    if (campo) campo.focus();
  }

  $("#formPedido").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const lineas = lineasCarrito();
    if (lineas.length === 0) return;
    const nombre = $("#pedNombre").value.trim();
    const telefono = $("#pedTelefono").value.trim();
    const entrega = valorRadio("entrega");
    const direccion = $("#pedDireccion").value.trim();
    const pago = valorRadio("pago");
    const pagaCon = Number($("#pedPagoCon").value);
    const notas = $("#pedNotas").value.trim();
    const { unidades, total } = totales();

    if (!nombre) return mostrarErrorPedido("Escribe tu nombre.", $("#pedNombre"));
    if (telefono.replace(/\D/g, "").length < 7) return mostrarErrorPedido("Escribe un teléfono válido.", $("#pedTelefono"));
    if (entrega === "delivery" && direccion.length < 5) return mostrarErrorPedido("Escribe la dirección o una referencia para el delivery.", $("#pedDireccion"));
    if (pago === "efectivo" && pagaCon && pagaCon < total) return mostrarErrorPedido("El monto con el que pagas es menor que el total.", $("#pedPagoCon"));
    $("#pedidoError").hidden = true;

    // Guarda datos del cliente para la próxima vez
    if (cliente) {
      const actualizado = Object.assign({}, cliente, { telefono, direccion: entrega === "delivery" ? direccion : cliente.direccion });
      guardarCuenta(actualizado);
      cliente = actualizado;
      almacen.guardar(CLAVES.cliente, cliente);
    }

    const L = [];
    L.push(`🥟 *NUEVO PEDIDO · ${NEGOCIO.nombre.toUpperCase()}*`);
    L.push("");
    L.push(`👤 *Cliente:* ${nombre}`);
    L.push(`📞 *Teléfono:* ${telefono}`);
    L.push("");
    L.push("🧾 *Detalle del pedido:*");
    lineas.forEach((l) => L.push(`• ${l.cant} × ${l.p.nombre} (${formatoRD(l.p.precio)} c/u) = ${formatoRD(l.sub)}`));
    L.push("");
    L.push(`📦 *Unidades:* ${unidades}`);
    L.push(`💰 *TOTAL:* ${formatoRD(total)}`);
    L.push("");
    if (entrega === "delivery") {
      L.push(`🛵 *Entrega:* Delivery en ${NEGOCIO.ciudad}`);
      L.push(`📍 *Dirección / referencia:* ${direccion}`);
      L.push("_(Costo del delivery por confirmar)_");
    } else {
      L.push("🏠 *Entrega:* Recoger en el local");
    }
    if (pago === "efectivo") {
      L.push("💵 *Pago:* Efectivo");
      if (pagaCon) L.push(`   Paga con ${formatoRD(pagaCon)} · cambio ${formatoRD(pagaCon - total)}${entrega === "delivery" ? " (sin delivery)" : ""}`);
    } else {
      L.push("🏦 *Pago:* Transferencia (favor enviar datos de la cuenta)");
    }
    if (notas) { L.push(""); L.push(`📝 *Notas:* ${notas}`); }
    L.push("");
    L.push("¡Gracias! Quedo atento(a) a la confirmación.");

    window.open(enlaceWhatsApp(L.join("\n")), "_blank", "noopener");
    aviso("Abriendo WhatsApp con tu pedido…");
  });

  /* ---------- Botón WhatsApp de la barra ---------- */
  const enlaceConsulta = enlaceWhatsApp(`¡Hola, ${NEGOCIO.nombre}! Quisiera hacer una consulta.`);
  $("#btnWhatsapp").href = enlaceConsulta;
  $("#btnWhatsappHead").href = enlaceConsulta;

  /* ---------- Cuentas y vistas ---------- */
  const soloDigitos = (t) => String(t || "").replace(/\D/g, "");
  const telValido = (t) => soloDigitos(t).length >= 10;
  const leerCuentas = () => almacen.leer(CLAVES.cuentas, {}) || {};
  function guardarCuenta(c) {
    const cuentas = leerCuentas();
    cuentas[soloDigitos(c.telefono)] = c;
    almacen.guardar(CLAVES.cuentas, cuentas);
  }
  function iniciarSesion(c) {
    cliente = c;
    almacen.guardar(CLAVES.cliente, c);
    if (c) {
      $("#pedNombre").value = [c.nombre, c.apellido].filter(Boolean).join(" ");
      $("#pedTelefono").value = c.telefono || "";
      if (c.direccion) $("#pedDireccion").value = c.direccion;
    }
  }

  function mostrarVista(nombre) {
    const menu = nombre === "menu";
    $("#vistaMenu").hidden = !menu;
    $("#vistaCuenta").hidden = menu;
    $("#bottomBar").hidden = !menu;
    document.body.classList.toggle("con-barra", menu);
    actualizarBotonEntrar();
    window.scrollTo(0, 0);
  }

  function actualizarBotonEntrar() {
    const enMenu = !$("#vistaMenu").hidden;
    const btn = $("#btnEntrar");
    btn.hidden = !enMenu;
    $("#entrarLabel").textContent = cliente && cliente.nombre ? "Hola, " + cliente.nombre.split(" ")[0] : "Entrar";
    const saludo = $("#saludo");
    saludo.innerHTML = cliente && cliente.nombre
      ? `<h2>¡Hola, ${esc(cliente.nombre.split(" ")[0])}! 👋</h2><p class="muted">¿Qué te provoca hoy? Agrega productos y envía tu pedido por WhatsApp.</p>`
      : `<h2>Nuestro menú</h2><p class="muted">Agrega productos y envía tu pedido por WhatsApp.</p>`;
  }

  // Pestañas Soy nuevo / Ya tengo cuenta
  function elegirTabCuenta(nuevo) {
    $("#tabNuevo").setAttribute("aria-selected", String(nuevo));
    $("#tabCuenta").setAttribute("aria-selected", String(!nuevo));
    $("#formRegistro").hidden = !nuevo;
    $("#formLogin").hidden = nuevo;
  }
  $("#tabNuevo").addEventListener("click", () => elegirTabCuenta(true));
  $("#tabCuenta").addEventListener("click", () => elegirTabCuenta(false));

  function errorEn(idError, msg, campo) {
    const e = $(idError);
    e.textContent = msg; e.hidden = !msg;
    document.querySelectorAll(".auth-form .invalido").forEach((x) => x.classList.remove("invalido"));
    if (campo) { campo.classList.add("invalido"); campo.focus(); }
  }

  $("#formRegistro").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const c = {
      nombre: $("#regNombre").value.trim(),
      apellido: $("#regApellido").value.trim(),
      telefono: $("#regTelefono").value.trim(),
      direccion: $("#regDireccion").value.trim()
    };
    if (!c.nombre) return errorEn("#regError", "Escribe tu nombre.", $("#regNombre"));
    if (!telValido(c.telefono)) return errorEn("#regError", "Escribe tu teléfono de 10 dígitos (ej.: 809-000-0000).", $("#regTelefono"));
    if (!$("#regAcepto").checked) return errorEn("#regError", "Debes aceptar los términos para continuar.", $("#regAcepto"));
    errorEn("#regError", "");
    guardarCuenta(c);
    iniciarSesion(c);
    mostrarVista("menu");
    aviso("¡Bienvenido(a), " + c.nombre + "!");
  });

  $("#formLogin").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const tel = $("#logTelefono").value.trim();
    if (!telValido(tel)) return errorEn("#logError", "Escribe tu teléfono de 10 dígitos.", $("#logTelefono"));
    const c = leerCuentas()[soloDigitos(tel)];
    if (!c) {
      return errorEn("#logError", "No encontramos ese número en este dispositivo. Crea tu cuenta en \u201cSoy nuevo\u201d: toma menos de un minuto.", $("#logTelefono"));
    }
    errorEn("#logError", "");
    iniciarSesion(c);
    mostrarVista("menu");
    aviso("¡Hola de nuevo, " + c.nombre + "!");
  });

  $("#btnSinCuenta").addEventListener("click", () => mostrarVista("menu"));

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-abrir-terminos]")) { e.preventDefault(); abrirModal($("#modalTerminos")); }
  });

  // Mi cuenta (desde el menú)
  $("#btnEntrar").addEventListener("click", () => {
    if (!cliente) { mostrarVista("cuenta"); elegirTabCuenta(true); return; }
    $("#ctaNombre").value = cliente.nombre || "";
    $("#ctaApellido").value = cliente.apellido || "";
    $("#ctaTelefono").value = cliente.telefono || "";
    $("#ctaDireccion").value = cliente.direccion || "";
    abrirModal($("#modalCuenta"));
  });
  $("#btnGuardarCuenta").addEventListener("click", () => {
    const c = {
      nombre: $("#ctaNombre").value.trim(),
      apellido: $("#ctaApellido").value.trim(),
      telefono: $("#ctaTelefono").value.trim(),
      direccion: $("#ctaDireccion").value.trim()
    };
    if (!c.nombre) { $("#ctaNombre").focus(); return; }
    if (!telValido(c.telefono)) { $("#ctaTelefono").focus(); return; }
    if (cliente && soloDigitos(cliente.telefono) !== soloDigitos(c.telefono)) {
      const cuentas = leerCuentas(); delete cuentas[soloDigitos(cliente.telefono)]; almacen.guardar(CLAVES.cuentas, cuentas);
    }
    guardarCuenta(c);
    iniciarSesion(c);
    actualizarBotonEntrar();
    cerrarModal($("#modalCuenta"));
    aviso("Datos actualizados.");
  });
  $("#btnSalir").addEventListener("click", () => {
    cerrarModal($("#modalCuenta"));
    cliente = null;
    almacen.borrar(CLAVES.cliente);
    ["#pedNombre", "#pedTelefono", "#pedDireccion"].forEach((id) => { $(id).value = ""; });
    $("#formRegistro").reset(); $("#formLogin").reset();
    elegirTabCuenta(false);
    mostrarVista("cuenta");
    aviso("Sesión cerrada.");
  });

  /* ---------- Modo administrador ---------- */
  const menuBtn = $("#btnAdminMenu");
  const dropdown = $("#adminDropdown");
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const abierto = dropdown.hidden;
    dropdown.hidden = !abierto;
    menuBtn.setAttribute("aria-expanded", String(abierto));
  });
  document.addEventListener("click", (e) => {
    if (!dropdown.hidden && !e.target.closest(".admin-menu")) {
      dropdown.hidden = true; menuBtn.setAttribute("aria-expanded", "false");
    }
  });
  $("#btnAbrirPanel").addEventListener("click", () => {
    dropdown.hidden = true; menuBtn.setAttribute("aria-expanded", "false");
    if (adminDesbloqueado) { abrirPanel(); return; }
    $("#pinInput").value = "";
    $("#pinError").hidden = true;
    abrirModal($("#modalPin"));
    setTimeout(() => $("#pinInput").focus(), 50);
  });
  function validarPin() {
    if ($("#pinInput").value === obtenerPin()) {
      adminDesbloqueado = true; // solo durante esta visita
      cerrarModal($("#modalPin"));
      abrirPanel();
    } else {
      $("#pinError").hidden = false;
      $("#pinInput").select();
    }
  }
  $("#btnValidarPin").addEventListener("click", validarPin);
  $("#pinInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); validarPin(); } });

  const opcionesCategoria = (sel) => CATEGORIAS.map((c) => `<option value="${esc(c.id)}" ${c.id === sel ? "selected" : ""}>${esc(c.nombre)}</option>`).join("");

  function abrirPanel() {
    $("#adminFiltro").innerHTML = `<option value="todas">Todas</option>` + opcionesCategoria("");
    $("#adminFiltro").value = "todas";
    $("#nuevoCategoria").innerHTML = opcionesCategoria(categoriaActiva);
    pintarAdmin();
    abrirModal($("#modalAdmin"));
  }
  $("#btnCerrarAdmin").addEventListener("click", () => cerrarModal($("#modalAdmin")));
  $("#adminFiltro").addEventListener("change", pintarAdmin);

  function pintarAdmin() {
    const filtro = $("#adminFiltro").value;
    const lista = productos.filter((p) => filtro === "todas" || p.categoria === filtro);
    $("#adminLista").innerHTML = lista.length === 0 ? `<p class="muted">Sin productos.</p>` : lista.map((p) => `
      <div class="admin-item" data-id="${esc(p.id)}">
        <label>Nombre <input type="text" data-campo="nombre" value="${esc(p.nombre)}" /></label>
        <label>Descripción <input type="text" data-campo="desc" value="${esc(p.desc)}" /></label>
        <label>Precio RD$ <input type="number" min="0" step="1" data-campo="precio" value="${Number(p.precio) || 0}" /></label>
        <label>Categoría <select data-campo="categoria">${opcionesCategoria(p.categoria)}</select></label>
        <label>Estado
          <select data-campo="estado">
            <option value="disponible" ${p.estado === "disponible" ? "selected" : ""}>Disponible</option>
            <option value="agotado" ${p.estado === "agotado" ? "selected" : ""}>Agotado</option>
          </select>
        </label>
        <div class="row-actions">
          <label class="check" style="padding-top:0"><input type="checkbox" data-campo="cotizar" ${p.cotizar ? "checked" : ""} /> Solo cotizar por WhatsApp</label>
          <button type="button" class="btn-link-danger" data-eliminar="${esc(p.id)}">Eliminar</button>
        </div>
      </div>`).join("");
  }

  // Edición en vivo: cada cambio se guarda al instante
  $("#adminLista").addEventListener("input", manejarEdicion);
  $("#adminLista").addEventListener("change", manejarEdicion);
  function manejarEdicion(e) {
    const campoEl = e.target.closest("[data-campo]");
    if (!campoEl) return;
    const item = e.target.closest(".admin-item");
    const p = buscarProducto(item.dataset.id);
    if (!p) return;
    const campo = campoEl.dataset.campo;
    if (campo === "precio") p.precio = Math.max(0, Number(campoEl.value) || 0);
    else if (campo === "cotizar") p.cotizar = campoEl.checked;
    else p[campo] = campoEl.value;
    if (campo === "nombre" && !p.nombre.trim()) return; // espera a que haya nombre
    if ((campo === "cotizar" && p.cotizar) || (campo === "estado" && p.estado === "agotado")) {
      // un producto agotado o de cotización no puede quedar en el carrito con cantidad nueva
      if (p.cotizar) delete carrito[p.id];
      guardarCarrito();
    }
    guardarProductos();
    pintarCatalogo();
    actualizarBarra(false);
    // Si cambió la categoría y hay filtro, refresca la lista al soltar
    if (e.type === "change" && campo === "categoria" && $("#adminFiltro").value !== "todas") pintarAdmin();
  }

  $("#adminLista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-eliminar]");
    if (!b) return;
    const p = buscarProducto(b.dataset.eliminar);
    if (!p || !confirm(`¿Eliminar "${p.nombre}"?`)) return;
    productos = productos.filter((x) => x.id !== p.id);
    delete carrito[p.id];
    guardarProductos(); guardarCarrito();
    pintarAdmin(); pintarCatalogo(); actualizarBarra(false);
    aviso("Producto eliminado.");
  });

  $("#formNuevo").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = $("#nuevoNombre").value.trim();
    if (!nombre) { $("#nuevoNombre").focus(); return; }
    const p = {
      id: nuevoId(),
      nombre,
      desc: $("#nuevoDesc").value.trim(),
      precio: Math.max(0, Number($("#nuevoPrecio").value) || 0),
      categoria: $("#nuevoCategoria").value,
      estado: $("#nuevoEstado").value,
      cotizar: $("#nuevoCotizar").checked
    };
    productos.push(p);
    guardarProductos();
    e.target.reset();
    $("#nuevoCategoria").value = p.categoria;
    categoriaActiva = p.categoria;
    pintarPestanas(); pintarCatalogo(); pintarAdmin();
    aviso(`"${p.nombre}" agregado a ${nombreCategoria(p.categoria)}.`);
  });

  $("#formPinNuevo").addEventListener("submit", (e) => {
    e.preventDefault();
    const pin = $("#pinNuevo").value.trim();
    if (!/^\d{4,12}$/.test(pin)) { aviso("El PIN debe tener de 4 a 12 dígitos."); return; }
    almacen.guardar(CLAVES.pin, pin);
    $("#pinNuevo").value = "";
    aviso("PIN actualizado.");
  });

  $("#btnRestaurar").addEventListener("click", () => {
    if (!confirm("¿Restaurar todos los productos y precios por defecto? Se perderán los cambios y productos agregados.")) return;
    productos = clonar(PRODUCTOS_POR_DEFECTO);
    guardarProductos();
    lineasCarrito(); // limpia productos que ya no existen
    guardarCarrito();
    pintarAdmin(); pintarCatalogo(); actualizarBarra(false);
    aviso("Valores por defecto restaurados.");
  });

  /* ---------- Sincroniza entre pestañas abiertas ---------- */
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVES.productos) { productos = almacen.leer(CLAVES.productos, clonar(PRODUCTOS_POR_DEFECTO)); pintarCatalogo(); actualizarBarra(false); }
    if (e.key === CLAVES.carrito) { carrito = almacen.leer(CLAVES.carrito, {}) || {}; pintarCatalogo(); actualizarBarra(false); }
  });

  /* ---------- Inicio ---------- */
  lineasCarrito(); guardarCarrito();
  pintarPestanas();
  pintarCatalogo();
  actualizarBarra(false);
  if (cliente) iniciarSesion(cliente);
  mostrarVista(cliente ? "menu" : "cuenta");
  actualizarHorario();
  setInterval(actualizarHorario, 60 * 1000);
})();
