/* Viajero · capa de publicación (clave de acceso, app instalable, envío de resultados).
   No modifica la lógica del juego. La clave vive en config.js. */
(function () {
  "use strict";
  var CFG = window.VJR_CONFIG || {};
  var KEY = "vjr_hk_acceso";
  var norm = function (s) { return String(s || "").toUpperCase().replace(/\s+/g, ""); };
  var CLAVE = norm(CFG.CLAVE);

  // ---------- 1. Clave de acceso (filtro simple, NO es seguridad real) ----------
  function guardada() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  var bloqueado = CLAVE && guardada() !== CLAVE;
  if (bloqueado) {
    document.documentElement.classList.add("vjr-lock");
    var st = document.createElement("style");
    st.textContent =
      "html.vjr-lock body>*:not(#vjrGate){display:none!important}" +
      "#vjrGate{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px 16px;background:#FFF6ED;font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#1F1A15}" +
      "#vjrGate .c{width:100%;max-width:380px;background:#fff;border:1px solid #E4DACB;border-radius:18px;padding:28px 22px;box-shadow:0 10px 30px rgba(31,26,21,.08);text-align:center}" +
      "#vjrGate img{width:190px;max-width:70%;height:auto;margin:0 auto 14px;display:block}" +
      "#vjrGate h1{font:700 22px/1.2 Oswald,Inter,sans-serif;margin:0 0 6px;letter-spacing:.3px}" +
      "#vjrGate p{margin:0 0 18px;font-size:14px;color:#6b6058;line-height:1.45}" +
      "#vjrGate input{width:100%;box-sizing:border-box;font-size:18px;padding:13px 14px;border:2px solid #E4DACB;border-radius:12px;text-align:center;letter-spacing:2px;text-transform:uppercase;outline:none;background:#FFFCF8;color:#1F1A15}" +
      "#vjrGate input:focus{border-color:#FF5317}" +
      "#vjrGate button{margin-top:12px;width:100%;font:600 17px Inter,sans-serif;padding:13px;border:0;border-radius:12px;background:#FF5317;color:#fff;cursor:pointer}" +
      "#vjrGate .e{min-height:20px;margin-top:10px;font-size:13px;color:#c0392b}" +
      "#vjrGate .s{margin-top:16px;font-size:12px;color:#9a8f86}";
    (document.head || document.documentElement).appendChild(st);
    var montar = function () {
      var g = document.createElement("div");
      g.id = "vjrGate";
      g.innerHTML =
        '<form class="c" autocomplete="off">' +
        '<img src="logo.png" alt="Viajero Hostels">' +
        "<h1>Housekeeping por un día</h1>" +
        "<p>Entrenamiento del equipo Viajero.<br>Escribe la clave que te dio tu líder.</p>" +
        '<input id="vjrClave" type="text" inputmode="text" autocapitalize="characters" spellcheck="false" placeholder="Clave" aria-label="Clave de acceso">' +
        '<button type="submit">Entrar</button><div class="e" id="vjrErr" role="alert"></div>' +
        '<div class="s">Solo se pide una vez en este celular.</div></form>';
      document.body.appendChild(g);
      var inp = g.querySelector("#vjrClave");
      setTimeout(function () { inp.focus(); }, 50);
      g.querySelector("form").addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (norm(inp.value) === CLAVE) {
          try { localStorage.setItem(KEY, CLAVE); } catch (e) {}
          g.remove(); document.documentElement.classList.remove("vjr-lock");
          window.dispatchEvent(new Event("resize"));
        } else {
          g.querySelector("#vjrErr").textContent = "Clave incorrecta. Pídela a tu líder o a Entrenamiento.";
          inp.select();
        }
      });
    };
    if (document.body) montar(); else document.addEventListener("DOMContentLoaded", montar);
  }

  // ---------- 2. App instalable y uso sin señal (service worker) ----------
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }

  // ---------- 3. Envío de resultados al Sheet (etapa siguiente) ----------
  // Se llama al terminar cada partida. Mientras URL_SHEET esté vacía no hace nada.
  window.VJR = {
    enviarResultado: function (fila, origen) {
      var url = (window.VJR_CONFIG || {}).URL_SHEET;
      if (!url || !fila) return;
      var datos = {
        origen: origen, fecha: fila.fecha, hora: fila.hora, nombre: fila.nombre, sede: fila.sede, cargo: fila.cargo,
        mision: fila.mision, sop: fila.sop, modo: fila.modo, puntaje: fila.puntaje, resultado: fila.resultado,
        errores: fila.errores, pistas: fila.pistas, minutos: fila.minutos, detalle: fila.detalle
      };
      try {
        // text/plain evita el pre-chequeo CORS; Apps Script lo lee con JSON.parse(e.postData.contents)
        fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(datos) });
      } catch (e) {}
    }
  };
})();
