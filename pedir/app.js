/* =========================================================
   Sandra Empanadas · Pedidos
   JavaScript puro, sin dependencias. El menú se lee de /api/catalogo;
   carrito y cuenta se guardan en localStorage.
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

  const CATEGORIAS = [
    { id: "hojuelas", nombre: "Hojuelas y cativías", nota: "Hojuelas en varios tamaños y cativías de yuca rellenas." },
    { id: "empanadas", nombre: "Empanadas", nota: "Empanadas de yuca, doraditas y hechas al momento." },
    { id: "quipes", nombre: "Quipes y bocadillos", nota: "Quipes, bollitos de yuca, croquetas y pastelitos con cubierta de harina y relleno." },
    { id: "picaderas", nombre: "Picaderas por encargo", nota: "Crudas para freír o fritas listas para servir. Precio por unidad. Escribe la fecha del encargo en las notas del pedido." }
  ];

  // Menú de respaldo: se usa si aún no se ha guardado ninguno desde el panel o si falla la conexión.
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
    catalogo: "se_catalogo_v1", // última copia del menú publicado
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
  const copiaCatalogo = () => {
    const c = almacen.leer(CLAVES.catalogo, null);
    return Array.isArray(c) ? c : [];
  };
  let productos = copiaCatalogo();
  let catalogoListo = false; // true cuando el servidor ya confirmó el menú vigente
  let cargandoCatalogo = true;
  let carrito = almacen.leer(CLAVES.carrito, {}) || {};
  let cliente = almacen.leer(CLAVES.cliente, null);
  let categoriaActiva = CATEGORIAS[0].id;

  const guardarCarrito = () => almacen.guardar(CLAVES.carrito, carrito);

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
    dlg.addEventListener("click", (e) => {
      if (e.target !== dlg) return;
      if (dlg.id === "modalAdmin") cerrarPanel(); else cerrarModal(dlg);
    });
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

  /* ---------- Menú publicado ---------- */
  let ultimaCarga = 0;
  // Categorías nuevas que vienen de Ordina (además de las de siempre)
  function asegurarCategorias(lista) {
    lista.forEach((p) => {
      if (p && p.categoria && !CATEGORIAS.some((c) => c.id === p.categoria)) {
        CATEGORIAS.push({ id: p.categoria, nombre: p.categoria_nombre || p.categoria, nota: "" });
      }
    });
  }
  // Solo se muestran las pestañas que tienen productos
  function categoriasVisibles() {
    if (!productos.length) return CATEGORIAS;
    const usadas = CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.id));
    return usadas.length ? usadas : CATEGORIAS;
  }
  function mostrarProductos(lista) {
    asegurarCategorias(lista);
    productos = lista;
    const visibles = categoriasVisibles();
    if (!visibles.some((c) => c.id === categoriaActiva)) categoriaActiva = visibles[0].id;
    pintarPestanas();
    lineasCarrito(); guardarCarrito();
    pintarCatalogo();
    actualizarBarra(false);
    if ($("#modalPedido").open) pintarResumen();
  }
  async function cargarCatalogo() {
    const corte = new AbortController();
    const reloj = setTimeout(() => corte.abort(), 8000);
    try {
      const r = await fetch("api/catalogo", { signal: corte.signal });
      if (!r.ok) throw new Error("catálogo " + r.status);
      const datos = await r.json();
      const lista = Array.isArray(datos.productos) ? datos.productos : clonar(PRODUCTOS_POR_DEFECTO);
      ultimaCarga = Date.now();
      catalogoListo = true; cargandoCatalogo = false;
      almacen.guardar(CLAVES.catalogo, lista);
      mostrarProductos(lista);
    } catch (e) {
      // Sin conexión con el servidor: última copia conocida o menú de respaldo
      cargandoCatalogo = false;
      mostrarProductos(productos.length ? productos : clonar(PRODUCTOS_POR_DEFECTO));
    } finally { clearTimeout(reloj); }
  }
  // Una pestaña que quedó abierta vuelve a pedir los precios al regresar a ella
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - ultimaCarga > 5 * 60 * 1000) cargarCatalogo();
  });

  /* ---------- Pestañas ---------- */
  function pintarPestanas() {
    const cont = $("#tabs");
    cont.innerHTML = categoriasVisibles().map((c) =>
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
      cont.innerHTML = `<p class="empty">${cargandoCatalogo && !productos.length ? "Cargando el menú…" : "No hay productos en esta categoría por ahora."}</p>`;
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
      // Un producto desconocido solo se quita cuando ya se sabe cuál es el menú vigente
      if (!p && !catalogoListo) return;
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
    prepararFecha();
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

  /* ---------- Fecha y hora de entrega (hora de República Dominicana) ---------- */
  const DIAS_MAXIMOS_ENCARGO = 60;
  function fechaDominicana(d) {
    const partes = new Intl.DateTimeFormat("en-CA", {
      timeZone: NEGOCIO.zonaHoraria, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false
    }).formatToParts(d);
    const get = (t) => (partes.find((p) => p.type === t) || {}).value;
    return { fecha: `${get("year")}-${get("month")}-${get("day")}`, hora: `${String(Number(get("hour")) % 24).padStart(2, "0")}:${get("minute")}` };
  }
  const sumarDias = (fecha, n) => { const d = new Date(fecha + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  function prepararFecha() {
    const hoy = fechaDominicana(new Date()).fecha;
    $("#pedFecha").min = hoy;
    $("#pedFecha").max = sumarDias(hoy, DIAS_MAXIMOS_ENCARGO);
  }
  // Devuelve "AAAA-MM-DDTHH:MM", "" si se deja en blanco, o un error con el campo a revisar
  function leerFechaEntrega() {
    const fecha = $("#pedFecha").value, hora = $("#pedHora").value;
    if (!fecha && !hora) return { valor: "" };
    if (!fecha) return { error: "Elige la fecha de entrega.", campo: $("#pedFecha") };
    if (!hora) return { error: "Elige la hora de entrega.", campo: $("#pedHora") };
    const ahora = fechaDominicana(new Date());
    if (fecha < ahora.fecha || (fecha === ahora.fecha && hora < ahora.hora)) return { error: "La fecha y hora de entrega ya pasaron.", campo: $("#pedHora") };
    if (fecha > sumarDias(ahora.fecha, DIAS_MAXIMOS_ENCARGO)) return { error: `Elige una fecha dentro de los próximos ${DIAS_MAXIMOS_ENCARGO} días.`, campo: $("#pedFecha") };
    const h = NEGOCIO.horario[new Date(fecha + "T12:00:00Z").getUTCDay()];
    const [hh, mm] = hora.split(":").map(Number);
    const decimal = hh + mm / 60;
    if (!h || decimal < h.abre || decimal > h.cierra) {
      return { error: h ? `Ese día entregamos de ${fmtHora(h.abre)} a ${fmtHora(h.cierra)}` : "Ese día no abrimos.", campo: $("#pedHora") };
    }
    return { valor: `${fecha}T${hora}` };
  }
  function textoFechaEntrega(valor) {
    const [fecha, hora] = valor.split("T");
    const dia = new Intl.DateTimeFormat("es-DO", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(fecha + "T12:00:00Z"));
    const [hh, mm] = hora.split(":").map(Number);
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${dia}, ${h12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "a. m." : "p. m."}`;
  }

  function mostrarErrorPedido(msg, campo) {
    const e = $("#pedidoError");
    e.textContent = msg;
    e.hidden = false;
    if (campo) campo.focus();
  }

  /* ---------- Envío del pedido a Ordina (sistema de la tienda) ---------- */
  const ESPERA_ORDINA_MS = 3000;
  // Mismo pedido = mismo identificador: un doble toque no lo duplica en Ordina
  let pedidoEnviado = { firma: "", id: "" };
  function idPedido(datos) {
    const firma = JSON.stringify(datos);
    if (pedidoEnviado.firma !== firma) {
      const azar = window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
      pedidoEnviado = { firma, id: "web-" + azar };
    }
    return pedidoEnviado.id;
  }
  // Devuelve la referencia corta de Ordina, o null si falla o tarda más de 3 segundos
  async function enviarAOrdina(datos) {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), ESPERA_ORDINA_MS);
    try {
      const r = await fetch("/api/orders/forward", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ external_order_id: idPedido(datos) }, datos)),
        signal: control.signal
      });
      const res = await r.json().catch(() => ({}));
      return r.ok && res.ok && typeof res.reference === "string" ? res.reference : null;
    } catch (e) {
      return null;
    } finally { clearTimeout(reloj); }
  }

  let enviandoPedido = false;
  $("#formPedido").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (enviandoPedido) return;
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
    const fechaEntrega = leerFechaEntrega();
    if (fechaEntrega.error) return mostrarErrorPedido(fechaEntrega.error, fechaEntrega.campo);
    $("#pedidoError").hidden = true;

    // Guarda datos del cliente para la próxima vez
    if (cliente) {
      const actualizado = Object.assign({}, cliente, { telefono, direccion: entrega === "delivery" ? direccion : cliente.direccion });
      guardarCuenta(actualizado);
      cliente = actualizado;
      almacen.guardar(CLAVES.cliente, cliente);
    }

    // WhatsApp se abre ya (en blanco) para que el navegador no lo bloquee mientras se espera a Ordina
    const ventana = window.open("", "_blank");
    if (ventana) { try { ventana.opener = null; ventana.document.title = "Abriendo WhatsApp…"; } catch (e) { /* sin acceso */ } }
    const boton = $("#btnEnviar");
    const textoBoton = boton.textContent;
    enviandoPedido = true;
    boton.disabled = true;
    boton.textContent = "Enviando…";
    const referencia = await enviarAOrdina({
      nombre, telefono, entrega,
      direccion: entrega === "delivery" ? direccion : "",
      pago, paga_con: pago === "efectivo" && pagaCon ? pagaCon : null,
      fecha_entrega: fechaEntrega.valor || null,
      notas,
      items: lineas.map((l) => ({ id: l.p.id, nombre: l.p.nombre, precio: Number(l.p.precio || 0), cantidad: l.cant }))
    });
    enviandoPedido = false;
    boton.disabled = false;
    boton.textContent = textoBoton;

    const L = [];
    L.push(`🥟 *NUEVO PEDIDO · ${NEGOCIO.nombre.toUpperCase()}*`);
    if (referencia) L.push(`🔖 *Referencia:* ${referencia}`);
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
    if (fechaEntrega.valor) L.push(`🗓️ *Fecha y hora de entrega:* ${textoFechaEntrega(fechaEntrega.valor)}`);
    if (pago === "efectivo") {
      L.push("💵 *Pago:* Efectivo");
      if (pagaCon) L.push(`   Paga con ${formatoRD(pagaCon)} · cambio ${formatoRD(pagaCon - total)}${entrega === "delivery" ? " (sin delivery)" : ""}`);
    } else {
      L.push("🏦 *Pago:* Transferencia (favor enviar datos de la cuenta)");
    }
    if (notas) { L.push(""); L.push(`📝 *Notas:* ${notas}`); }
    L.push("");
    L.push("¡Gracias! Quedo atento(a) a la confirmación.");

    const enlace = enlaceWhatsApp(L.join("\n"));
    if (ventana && !ventana.closed) ventana.location.href = enlace;
    else location.href = enlace;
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
  // La sesión la valida siempre el servidor con una cookie que esta página no puede leer
  async function api(ruta, opciones = {}) {
    let r;
    try {
      r = await fetch("api/admin/" + ruta, {
        method: opciones.method || "GET",
        headers: opciones.datos ? { "Content-Type": "application/json" } : {},
        body: opciones.datos ? JSON.stringify(opciones.datos) : undefined
      });
    } catch (e) { return { ok: false, status: 0, datos: { error: "Sin conexión. Revisa tu internet e intenta de nuevo." } }; }
    const datos = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, datos };
  }

  function pedirClave(mensaje) {
    $("#claveInput").value = "";
    $("#claveError").textContent = mensaje || "";
    $("#claveError").hidden = !mensaje;
    abrirModal($("#modalClave"));
    setTimeout(() => $("#claveInput").focus(), 50);
  }
  $("#btnAbrirPanel").addEventListener("click", async () => {
    dropdown.hidden = true; menuBtn.setAttribute("aria-expanded", "false");
    const r = await api("session");
    if (r.ok && r.datos.authenticated) abrirPanel(); else pedirClave(r.ok ? "" : r.datos.error);
  });
  async function validarClave() {
    const btn = $("#btnValidarClave");
    if (btn.disabled) return;
    btn.disabled = true;
    const r = await api("login", { method: "POST", datos: { password: $("#claveInput").value } });
    btn.disabled = false;
    if (!r.ok) {
      $("#claveError").textContent = r.status === 401 ? "Contraseña incorrecta. Intenta de nuevo." : r.datos.error || "No se pudo entrar. Intenta de nuevo.";
      $("#claveError").hidden = false;
      $("#claveInput").select();
      return;
    }
    $("#claveInput").value = "";
    cerrarModal($("#modalClave"));
    // Si la sesión venció con el panel abierto, se conserva lo que se estaba editando
    if ($("#modalAdmin").open) estadoAdmin("Sesión renovada. Pulsa Guardar otra vez."); else abrirPanel();
  }
  $("#btnValidarClave").addEventListener("click", validarClave);
  $("#claveInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); validarClave(); } });

  // El panel solo usa las categorías de siempre (las "o-…" vienen de Ordina)
  const opcionesCategoria = (sel) => CATEGORIAS.filter((c) => !c.id.startsWith("o-")).map((c) => `<option value="${esc(c.id)}" ${c.id === sel ? "selected" : ""}>${esc(c.nombre)}</option>`).join("");

  // El panel trabaja sobre un borrador: nada llega a los clientes hasta pulsar Guardar
  let borrador = [];
  let versionMenu = null;
  let hayCambios = false;
  let guardando = false;

  function estadoAdmin(texto, esError) {
    const e = $("#adminEstado");
    e.textContent = texto;
    e.className = esError ? "error" : "muted";
  }
  function marcarCambios() {
    hayCambios = true;
    $("#btnGuardarMenu").disabled = guardando;
    if (!guardando) estadoAdmin("Tienes cambios sin guardar.");
  }
  async function abrirPanel() {
    $("#adminFiltro").innerHTML = `<option value="todas">Todas</option>` + opcionesCategoria("");
    $("#adminFiltro").value = "todas";
    $("#nuevoCategoria").innerHTML = opcionesCategoria(categoriaActiva);
    borrador = []; versionMenu = null; hayCambios = false;
    $("#adminLista").innerHTML = "";
    $("#adminContenido").hidden = true;
    $("#btnGuardarMenu").disabled = true;
    estadoAdmin("Cargando el menú…");
    abrirModal($("#modalAdmin"));
    const r = await api("catalogo");
    if (r.status === 401) { cerrarModal($("#modalAdmin")); pedirClave("Tu sesión venció. Entra de nuevo."); return; }
    if (!r.ok) { estadoAdmin(r.datos.error || "No se pudo cargar el menú.", true); return; }
    borrador = r.datos.productos || clonar(PRODUCTOS_POR_DEFECTO);
    versionMenu = r.datos.version;
    $("#adminContenido").hidden = false;
    estadoAdmin("Sin cambios.");
    pintarAdmin();
  }
  function cerrarPanel() {
    if (guardando) return;
    if (hayCambios && !confirm("Tienes cambios sin guardar. ¿Cerrar y perderlos?")) return;
    hayCambios = false;
    cerrarModal($("#modalAdmin"));
  }
  $("#btnCerrarAdmin").addEventListener("click", cerrarPanel);
  $("#modalAdmin").addEventListener("cancel", (e) => { e.preventDefault(); cerrarPanel(); });
  window.addEventListener("beforeunload", (e) => { if (hayCambios) e.preventDefault(); });

  $("#btnGuardarMenu").addEventListener("click", async () => {
    if (guardando) return;
    const malo = borrador.find((p) => !p.nombre.trim() || (!p.cotizar && !(p.precio > 0)));
    if (malo) {
      estadoAdmin(malo.nombre.trim() ? `Escribe un precio mayor que 0 en "${malo.nombre}".` : "Hay un producto sin nombre.", true);
      return;
    }
    guardando = true; hayCambios = false;
    $("#btnGuardarMenu").disabled = true;
    estadoAdmin("Guardando…");
    const r = await api("catalogo", { method: "PUT", datos: { productos: borrador, version: versionMenu } });
    guardando = false;
    if (!r.ok) {
      hayCambios = true;
      $("#btnGuardarMenu").disabled = false;
      if (r.status === 409) estadoAdmin("El menú se cambió desde otro dispositivo. Cierra el panel y ábrelo de nuevo para ver la última versión.", true);
      else estadoAdmin(r.datos.error || "No se pudo guardar. Intenta de nuevo.", true);
      if (r.status === 401) pedirClave("Tu sesión venció. Entra de nuevo; tus cambios siguen aquí.");
      return;
    }
    versionMenu = r.datos.version;
    catalogoListo = true; ultimaCarga = Date.now();
    almacen.guardar(CLAVES.catalogo, r.datos.productos);
    mostrarProductos(r.datos.productos);
    // Lo que se haya editado mientras se guardaba sigue pendiente
    $("#btnGuardarMenu").disabled = !hayCambios;
    estadoAdmin(hayCambios ? "Tienes cambios sin guardar." : "Guardado. Los clientes lo verán en unos 5 minutos.");
  });

  $("#btnSalirAdmin").addEventListener("click", async () => {
    if (hayCambios && !confirm("Tienes cambios sin guardar. ¿Salir y perderlos?")) return;
    const r = await api("logout", { method: "POST" });
    if (!r.ok) { estadoAdmin(r.datos.error || "No se pudo cerrar la sesión.", true); return; }
    hayCambios = false;
    cerrarModal($("#modalAdmin"));
    aviso("Sesión de administrador cerrada.");
  });
  $("#adminFiltro").addEventListener("change", pintarAdmin);

  function pintarAdmin() {
    const filtro = $("#adminFiltro").value;
    const lista = borrador.filter((p) => filtro === "todas" || p.categoria === filtro);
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

  $("#adminLista").addEventListener("input", manejarEdicion);
  $("#adminLista").addEventListener("change", manejarEdicion);
  function manejarEdicion(e) {
    const campoEl = e.target.closest("[data-campo]");
    if (!campoEl) return;
    const item = e.target.closest(".admin-item");
    const p = borrador.find((x) => x.id === item.dataset.id);
    if (!p) return;
    const campo = campoEl.dataset.campo;
    if (campo === "precio") p.precio = Math.max(0, Number(campoEl.value) || 0);
    else if (campo === "cotizar") p.cotizar = campoEl.checked;
    else p[campo] = campoEl.value;
    marcarCambios();
    // Si cambió la categoría y hay filtro, refresca la lista al soltar
    if (e.type === "change" && campo === "categoria" && $("#adminFiltro").value !== "todas") pintarAdmin();
  }

  $("#adminLista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-eliminar]");
    if (!b) return;
    const p = borrador.find((x) => x.id === b.dataset.eliminar);
    if (!p || !confirm(`¿Eliminar "${p.nombre}"?`)) return;
    borrador = borrador.filter((x) => x.id !== p.id);
    marcarCambios();
    pintarAdmin();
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
    if (!p.cotizar && !p.precio) { estadoAdmin(`Escribe un precio mayor que 0 en "${nombre}".`, true); $("#nuevoPrecio").focus(); return; }
    borrador.push(p);
    e.target.reset();
    $("#nuevoCategoria").value = p.categoria;
    marcarCambios();
    estadoAdmin(`"${p.nombre}" agregado a ${nombreCategoria(p.categoria)}. Pulsa Guardar para publicarlo.`);
    pintarAdmin();
  });

  $("#btnRestaurar").addEventListener("click", () => {
    if (!confirm("¿Volver al menú original? Se quitarán los cambios y productos agregados. No se publica hasta que pulses Guardar.")) return;
    borrador = clonar(PRODUCTOS_POR_DEFECTO);
    marcarCambios();
    pintarAdmin();
  });

  /* ---------- Sincroniza entre pestañas abiertas ---------- */
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVES.catalogo) { const c = copiaCatalogo(); if (c.length) mostrarProductos(c); }
    if (e.key === CLAVES.carrito) { carrito = almacen.leer(CLAVES.carrito, {}) || {}; pintarCatalogo(); actualizarBarra(false); }
  });

  /* ---------- Inicio ---------- */
  asegurarCategorias(productos);
  pintarPestanas();
  pintarCatalogo();
  actualizarBarra(false);
  if (cliente) iniciarSesion(cliente);
  mostrarVista(cliente ? "menu" : "cuenta");
  cargarCatalogo();
  actualizarHorario();
  setInterval(actualizarHorario, 60 * 1000);
})();
