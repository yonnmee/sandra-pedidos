/* Sandra Empanadas · "Descargar app" para Android e iOS.
   Muestra el botón de instalar y los pasos de cada teléfono.
   Va aparte de app.js para no tocar la lógica del pedido. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const btn = $("#btnInstalar");
  const tarjeta = $("#cardInstalar");
  const modal = $("#modalInstalar");
  if (!btn || !modal) return;

  const ua = navigator.userAgent || "";
  const esIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const esAndroid = /android/i.test(ua);
  const enNavegadorDeApp = /FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(ua);
  const yaInstalada = () =>
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  let avisoInstalar = null; // evento de Chrome para instalar con un toque

  const abrir = (d) => (typeof d.showModal === "function" ? (!d.open && d.showModal()) : d.setAttribute("open", ""));
  const cerrar = (d) => (typeof d.close === "function" ? d.close() : d.removeAttribute("open"));

  function mostrarOpcion() {
    const visible = !yaInstalada() && (esIOS || esAndroid || !!avisoInstalar);
    btn.hidden = !visible;
    if (tarjeta) tarjeta.hidden = !visible;
  }

  function abrirInstalar() {
    const directo = !!avisoInstalar;
    $("#btnInstalarAhora").hidden = !directo;
    $("#pasosIOS").hidden = directo || !esIOS;
    $("#pasosAndroid").hidden = directo || esIOS;
    $("#avisoSafari").hidden = !(esIOS && enNavegadorDeApp);
    $("#btnInstalarListo").textContent = directo ? "Ahora no" : "Entendido";
    abrir(modal);
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    avisoInstalar = e;
    mostrarOpcion();
  });
  window.addEventListener("appinstalled", () => {
    avisoInstalar = null;
    cerrar(modal);
    mostrarOpcion();
  });
  btn.addEventListener("click", abrirInstalar);
  if (tarjeta) tarjeta.addEventListener("click", abrirInstalar);
  modal.addEventListener("click", (e) => { if (e.target === modal) cerrar(modal); });
  $("#btnInstalarAhora").addEventListener("click", async () => {
    if (!avisoInstalar) return;
    const ev = avisoInstalar;
    avisoInstalar = null;
    ev.prompt();
    try { await ev.userChoice; } catch (_) { /* nada */ }
    cerrar(modal);
    mostrarOpcion();
  });
  mostrarOpcion();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => { /* la página funciona igual */ });
    });
  }
})();
