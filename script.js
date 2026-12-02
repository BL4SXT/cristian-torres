(function () {
  "use strict";

  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Mostrar las ayudas que solo tienen sentido con JavaScript */
  document.querySelectorAll("[data-necesita-js]").forEach(function (el) { el.hidden = false; });

  /* 1. Factura de ejemplo */
  var factura = document.querySelector(".factura");
  if (factura) {
    var pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
    var miles = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
    var salidaLineas = factura.querySelectorAll("[data-linea]");
    var salidaSubtotal = factura.querySelector("[data-subtotal]");
    var salidaIva = factura.querySelector("[data-iva]");
    var salidaTotal = factura.querySelector("[data-total]");
    var estado = factura.querySelector("[data-estado]");
    var filas = factura.querySelectorAll(".fila");
    var temporizador;
    var ultimoTotal = null;

    var leer = function (input, tope) {
      var n = Number(input.value.replace(/\D/g, ""));
      if (!isFinite(n)) { return 0; }
      return Math.min(n, tope);
    };
    var mostrar = function (input) {
      var digitos = input.value.replace(/\D/g, "");
      input.value = digitos === "" ? "" : miles.format(Number(digitos));
    };
    var formato = function (n) { return pesos.format(n).replace(/\s/g, " "); };

    var recalcular = function () {
      var subtotal = 0;
      filas.forEach(function (fila, i) {
        var cant = leer(fila.querySelector("[data-cant]"), 999999);
        var valor = leer(fila.querySelector("[data-valor]"), 999999999);
        var linea = cant * valor;
        subtotal += linea;
        salidaLineas[i].textContent = formato(linea);
      });
      var iva = Math.round(subtotal * 0.19);
      var total = subtotal + iva;
      salidaSubtotal.textContent = formato(subtotal);
      salidaIva.textContent = formato(iva);
      salidaTotal.textContent = formato(total);
      if (ultimoTotal !== null && ultimoTotal !== total && !sinMovimiento.matches && salidaTotal.animate) {
        /* Respuesta a lo que hizo la persona: el total da un pequeño golpe */
        salidaTotal.animate(
          [{ transform: "scale(1.05)" }, { transform: "scale(1)" }],
          { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
      ultimoTotal = total;
      clearTimeout(temporizador);
      temporizador = setTimeout(function () {
        estado.textContent = "Total: " + formato(total);
      }, 700);
    };

    factura.addEventListener("input", recalcular);
    factura.addEventListener("focusout", function (e) {
      if (e.target.matches("input")) { mostrar(e.target); }
    });
    factura.querySelectorAll("input").forEach(mostrar);
    recalcular();
    estado.textContent = "";
  }

  /* 2. Enlaces con el código del anuncio */
  var codigo = document.querySelector("[data-codigo]");
  if (codigo) {
    var salidas = document.querySelectorAll("[data-codigo-salida]");
    var actualizar = function () {
      var texto = codigo.value.trim() || "tu-codigo";
      var seguro = encodeURIComponent(texto);
      salidas.forEach(function (s) { s.textContent = seguro; });
    };
    codigo.addEventListener("input", actualizar);
    actualizar();
  }

  /* 3. Cinta de herramientas: corre sola, se puede pausar */
  var cinta = document.querySelector(".cinta");
  var pista = document.querySelector("[data-pista]");
  var botonPausa = document.querySelector("[data-pausa]");
  if (cinta && pista && botonPausa) {
    var preparar = function () {
      var copias = pista.querySelectorAll("[data-copia]");
      if (sinMovimiento.matches) {
        copias.forEach(function (c) { c.remove(); });
        cinta.classList.remove("cinta--mueve");
        botonPausa.hidden = true;
        return;
      }
      if (!copias.length) {
        Array.prototype.slice.call(pista.children).forEach(function (li) {
          var c = li.cloneNode(true);
          c.setAttribute("aria-hidden", "true");
          c.setAttribute("data-copia", "");
          pista.appendChild(c);
        });
      }
      cinta.classList.add("cinta--mueve");
      botonPausa.hidden = false;
    };
    var pausadaPorPersona = false;
    var pausaTemporal = false;
    var aplicarPausa = function () {
      var pausar = pausadaPorPersona || pausaTemporal;
      cinta.classList.toggle("cinta--pausa", pausar);
      botonPausa.setAttribute("aria-pressed", pausadaPorPersona ? "true" : "false");
      botonPausa.textContent = pausadaPorPersona ? "Seguir" : "Pausar";
    };
    botonPausa.addEventListener("click", function () { pausadaPorPersona = !pausadaPorPersona; aplicarPausa(); });
    cinta.addEventListener("pointerenter", function () { pausaTemporal = true; aplicarPausa(); });
    cinta.addEventListener("pointerleave", function () { pausaTemporal = false; aplicarPausa(); });
    cinta.addEventListener("focusin", function () { pausaTemporal = true; aplicarPausa(); });
    cinta.addEventListener("focusout", function () { pausaTemporal = false; aplicarPausa(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entradas) {
        pausaTemporal = !entradas[0].isIntersecting;
        aplicarPausa();
      }).observe(cinta);
    }
    sinMovimiento.addEventListener("change", preparar);
    preparar();
  }

  /* 4. El caso: al llegar a la sección, meses se tacha y semanas entra */
  var caso = document.querySelector("[data-caso]");
  if (caso && "IntersectionObserver" in window) {
    var armar = function () {
      if (sinMovimiento.matches) { caso.classList.remove("caso--anim", "caso--on"); }
      else { caso.classList.add("caso--anim"); }
    };
    new IntersectionObserver(function (entradas) {
      caso.classList.toggle("caso--on", entradas[0].intersectionRatio >= 0.5);
    }, { threshold: [0, 0.5, 1] }).observe(caso);
    sinMovimiento.addEventListener("change", armar);
    armar();
  }

  /* 4b. Una sección por giro de rueda (solo escritorio, sin "reducir movimiento") */
  var paginas = window.matchMedia("(min-width: 60rem) and (min-height: 46rem)");
  var secciones = Array.prototype.slice.call(document.querySelectorAll(".nav, .caso, .flujo, .anuncios, .tecnico, .herramientas, .perfil, .cierre"));
  var bloqueado = false;
  var superiorDe = function (el) { return Math.round(el.getBoundingClientRect().top + window.scrollY); };
  var irA = function (y) {
    bloqueado = true;
    window.scrollTo({ top: y, behavior: "smooth" });
    setTimeout(function () { bloqueado = false; }, 850);
  };
  window.addEventListener("wheel", function (e) {
    if (!paginas.matches || sinMovimiento.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || e.deltaY === 0) { return; }
    var y = window.scrollY;
    var alto = window.innerHeight;
    var maximo = document.documentElement.scrollHeight - alto;
    var tops = secciones.map(superiorDe);
    var i = 0;
    tops.forEach(function (t, k) { if (t <= y + 12) { i = k; } });
    var fin = i + 1 < tops.length ? tops[i + 1] : maximo + alto;
    var abajo = e.deltaY > 0;
    if (bloqueado) { e.preventDefault(); return; }
    if (abajo) {
      if (y >= maximo - 4) { return; }
      /* Si queda contenido de esta sección bajo el borde, se lee con scroll normal */
      if (fin > y + alto + 12 && i + 1 < tops.length) { return; }
      e.preventDefault();
      irA(Math.min(i + 1 < tops.length ? tops[i + 1] : maximo, maximo));
    } else {
      if (y <= 4) { return; }
      if (y > tops[i] + 12 && fin - tops[i] > alto + 12) { return; }
      e.preventDefault();
      irA(y > tops[i] + 12 ? tops[i] : tops[Math.max(0, i - 1)]);
    }
  }, { passive: false });

  /* 4c. El saludo del cierre se activa al llegar */
  if ("IntersectionObserver" in window) {
    var fl = document.querySelector(".flujo"); if (fl && !sinMovimiento.matches) { fl.classList.add("flujo--anim"); }
    [[".cierre", "cierre--hola"], [".herramientas", "herramientas--vivo"], [".flujo", "flujo--vivo"], [".perfil", "perfil--hola"]].forEach(function (par) {
      var sec = document.querySelector(par[0]);
      if (!sec) { return; }
      new IntersectionObserver(function (e) {
        sec.classList.toggle(par[1], e[0].intersectionRatio >= 0.4);
      }, { threshold: [0, 0.4, 1] }).observe(sec);
    });
  }

  /* 5. Copiar el correo */
  var boton = document.querySelector("[data-copiar]");
  var aviso = document.getElementById("estado-copia");
  if (boton && aviso) {
    boton.hidden = false;
    var limpiar;
    var decir = function (mensaje) {
      aviso.textContent = mensaje;
      clearTimeout(limpiar);
      limpiar = setTimeout(function () { aviso.textContent = ""; }, 3000);
    };
    var respaldo = function (texto) {
      var campo = document.createElement("textarea");
      campo.value = texto;
      campo.setAttribute("readonly", "");
      campo.style.position = "fixed";
      campo.style.opacity = "0";
      document.body.appendChild(campo);
      campo.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(campo);
      return ok;
    };
    boton.addEventListener("click", function () {
      var texto = boton.getAttribute("data-copiar");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(
          function () { decir("Correo copiado"); },
          function () { decir(respaldo(texto) ? "Correo copiado" : "No se pudo copiar. Selecciónalo y cópialo a mano."); }
        );
      } else {
        decir(respaldo(texto) ? "Correo copiado" : "No se pudo copiar. Selecciónalo y cópialo a mano.");
      }
    });
  }
})();
