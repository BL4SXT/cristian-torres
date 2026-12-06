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
    botonPausa.setAttribute("aria-label", "Pausar todas las animaciones de la página");
    botonPausa.addEventListener("click", function () {
      pausadaPorPersona = !pausadaPorPersona; aplicarPausa();
      document.documentElement.classList.toggle("pausa-usuario", pausadaPorPersona);
      botonPausa.setAttribute("aria-label", pausadaPorPersona ? "Reanudar las animaciones de la página" : "Pausar todas las animaciones de la página");
    });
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
  var secciones = Array.prototype.slice.call(document.querySelectorAll(".perfil, .caso, .flujo, .anuncios, .tecnico, .herramientas, .porque, .logros, .cierre"));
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
    var tops = secciones.map(superiorDe); tops[0] = 0;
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

  /* 4b2. Los enlaces internos bajan con una animación continua, como si se desplazara la página */
  var animacion = null;
  var cancelar = function () { if (animacion) { cancelAnimationFrame(animacion); animacion = null; bloqueado = false; document.documentElement.classList.remove("en-viaje"); } };
  document.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
    enlace.addEventListener("click", function (e) {
      var id = enlace.getAttribute("href").slice(1);
      var destino = id ? document.getElementById(id) : null;
      if (!destino || sinMovimiento.matches || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      e.preventDefault();
      cancelar();
      var inicio = window.scrollY;
      var meta = Math.max(0, Math.min(Math.round(destino.getBoundingClientRect().top + inicio) - (paginas.matches ? 0 : parseInt(getComputedStyle(document.documentElement).scrollPaddingTop, 10) || 0), document.documentElement.scrollHeight - window.innerHeight));
      var distancia = meta - inicio;
      var duracion = Math.min(2200, 600 + Math.abs(distancia) * 0.22);
      var t0 = null;
      bloqueado = true;
      document.documentElement.classList.add("en-viaje");
      var paso = function (t) {
        if (t0 === null) { t0 = t; }
        var p = Math.min(1, (t - t0) / duracion);
        var suave = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        window.scrollTo(0, inicio + distancia * suave);
        if (p < 1) { animacion = requestAnimationFrame(paso); }
        else { animacion = null; bloqueado = false; document.documentElement.classList.remove("en-viaje"); if (history.replaceState) { history.replaceState(null, "", "#" + id); } }
      };
      animacion = requestAnimationFrame(paso);
    });
  });
  ["touchstart", "keydown"].forEach(function (n) { window.addEventListener(n, cancelar, { passive: true }); });

  /* 4b3. Lluvia de código de colores en "Lo que uso" (solo decoración, solo con movimiento permitido) */
  var herr = document.querySelector(".herramientas");
  if (herr && !sinMovimiento.matches) {
    var lluvia = document.createElement("div");
    lluvia.className = "lluvia";
    lluvia.setAttribute("aria-hidden", "true");
    var piezas = ["</>", "{ }", "01", "=>", "( )", "//", "[ ]", "&&", "#", "10", "<p>", "fn", "++", "$"];
    var colores = ["#ffc82e", "#19c3a6", "#ff5a47", "#7f95ff", "#ffffff"];
    var n = window.innerWidth < 700 ? 8 : 14;
    for (var k = 0; k < n; k++) {
      var s1 = document.createElement("span");
      s1.setAttribute("data-t", piezas[(k * 7 + 3) % piezas.length]);
      s1.style.left = ((k * 100 / n) + (k % 3) * 1.1) + "%";
      s1.style.color = colores[k % colores.length];
      s1.style.fontSize = (12 + (k % 4) * 3) + "px";
      s1.style.animationDuration = (9 + (k * 37) % 8) + "s";
      s1.style.animationDelay = "-" + ((k * 53) % 13) + "s";
      lluvia.appendChild(s1);
    }
    herr.insertBefore(lluvia, herr.firstChild);
  }

  /* 4b4. Pausar las animaciones solo cuando la pestaña del navegador no está visible */
  document.addEventListener("visibilitychange", function () {
    document.documentElement.classList.toggle("pausa", document.hidden);
  });

  /* 4b5. La burbuja de la portada se escribe sola, letra por letra, cada vez que entra en pantalla */
  var lineas = Array.prototype.slice.call(document.querySelectorAll("[data-teclea]"));
  var portada = document.querySelector(".perfil");
  if (lineas.length && portada && "IntersectionObserver" in window) {
    var textos = lineas.map(function (l) { return l.textContent; });
    var temporizador = null;
    var restaurar = function () {
      clearTimeout(temporizador);
      lineas.forEach(function (l, i) { l.textContent = textos[i]; });
    };
    var escribir = function () {
      clearTimeout(temporizador);
      lineas.forEach(function (l) { l.textContent = ""; });
      var li = 0, ci = 0;
      var paso = function () {
        if (li >= lineas.length) { temporizador = setTimeout(function () { lineas.forEach(function (l, i) { l.textContent = textos[i]; }); }, 1400); return; }
        var t = textos[li];
        ci += 1;
        lineas[li].textContent = t.slice(0, ci) + (ci < t.length || li === lineas.length - 1 ? "|" : "");
        if (ci >= t.length) { lineas[li].textContent = t; li += 1; ci = 0; temporizador = setTimeout(paso, 260); }
        else { temporizador = setTimeout(paso, 60); }
      };
      temporizador = setTimeout(paso, 500);
    };
    if (!sinMovimiento.matches) { lineas.forEach(function (l) { l.textContent = ""; }); }
    new IntersectionObserver(function (e) {
      if (sinMovimiento.matches) { restaurar(); return; }
      if (e[0].intersectionRatio >= 0.4) { escribir(); } else { restaurar(); }
    }, { threshold: [0, 0.4, 1] }).observe(portada);
  }

  /* 4c. El saludo del cierre se activa al llegar */
  if ("IntersectionObserver" in window) {
    var fl = document.querySelector(".flujo"); if (fl && !sinMovimiento.matches) { fl.classList.add("flujo--anim"); }
    [[".cierre", "cierre--hola"], [".herramientas", "herramientas--vivo"], [".porque", "porque--vivo"], [".flujo", "flujo--vivo"], [".perfil", "perfil--hola"]].forEach(function (par) {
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

  /* 5. Versión para celular: la página se recorre por partes, una por pantalla */
  var celular = window.matchMedia("(max-width: 59.99rem)");
  var figura = document.querySelector(".perfil__figura");
  var textoPerfil = document.querySelector(".perfil__texto");
  var titulo = textoPerfil && textoPerfil.querySelector("h1");
  var lema = textoPerfil && textoPerfil.querySelector(".perfil__lead");
  var acomodarPortada = function () {
    if (!figura || !textoPerfil || !titulo || !lema) { return; }
    if (celular.matches) { figura.appendChild(titulo); figura.appendChild(lema); }
    else { textoPerfil.insertBefore(lema, textoPerfil.firstChild); textoPerfil.insertBefore(titulo, textoPerfil.firstChild); }
  };
  acomodarPortada();

  var partes = Array.prototype.slice.call(document.querySelectorAll("[data-diap]"));
  var dock = document.createElement("nav");
  dock.className = "dock";
  dock.setAttribute("aria-label", "Moverse por las partes de la página");
  var chevron = function (giro) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(' + giro + ' 12 12)"/></svg>'; };
  var html = '<button type="button" class="dock__flecha" data-dir="-1" aria-label="Parte anterior">' + chevron(0) + '</button><ol class="dock__pasos">';
  var secs = [], primera = [];
  partes.forEach(function (p, i) {
    var sec = p.matches("section") ? p : p.closest("section");
    var k = secs.indexOf(sec);
    if (k < 0) { secs.push(sec); primera.push(i); }
    p._sec = secs.indexOf(sec);
  });
  var nombreDe = function (sec) {
    var id = sec.getAttribute("aria-labelledby"), t = id && document.getElementById(id);
    return t ? t.textContent.replace(/\s+/g, " ").trim() : "esta parte";
  };
  secs.forEach(function (sec, k) { html += '<li><button type="button" class="dock__paso" data-ir="' + primera[k] + '" aria-label="Ir a: ' + nombreDe(sec) + '"><span></span></button></li>'; });
  html += '</ol><button type="button" class="dock__flecha" data-dir="1" aria-label="Parte siguiente">' + chevron(180) + '</button>';
  dock.innerHTML = html;
  document.body.appendChild(dock);
  var pasos = dock.querySelectorAll(".dock__paso");

  var topesPartes = function () {
    return partes.map(function (el, i) { return i === 0 ? 0 : Math.round(el.getBoundingClientRect().top + window.scrollY); });
  };
  var actual = function () {
    var y = window.scrollY, t = topesPartes(), k = 0;
    t.forEach(function (v, i) { if (v <= y + window.innerHeight * 0.35) { k = i; } });
    return k;
  };
  var marcar = function () {
    var k = actual();
    var sk = partes[k]._sec;
    pasos.forEach(function (b, i) { if (i === sk) { b.setAttribute("aria-current", "step"); } else { b.removeAttribute("aria-current"); } });
    dock.setAttribute("data-fin", k === partes.length - 1 ? "si" : "no");
    dock.setAttribute("data-inicio", k === 0 ? "si" : "no");
  };
  var esperando = false;
  window.addEventListener("scroll", function () {
    if (esperando) { return; }
    esperando = true;
    requestAnimationFrame(function () { esperando = false; marcar(); });
  }, { passive: true });
  window.addEventListener("resize", marcar);
  marcar();

  var viaje = null;
  var viajarA = function (y) {
    var raiz = document.documentElement;
    if (viaje) { cancelAnimationFrame(viaje); viaje = null; }
    var maximo = raiz.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(y, maximo));
    if (sinMovimiento.matches) { window.scrollTo(0, y); return; }
    var inicio = window.scrollY, dist = y - inicio, dur = Math.min(1100, 420 + Math.abs(dist) * 0.25), t0 = null;
    raiz.classList.add("en-viaje");
    var paso = function (t) {
      if (t0 === null) { t0 = t; }
      var p = Math.min(1, (t - t0) / dur);
      var s = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo(0, inicio + dist * s);
      if (p < 1) { viaje = requestAnimationFrame(paso); } else { viaje = null; raiz.classList.remove("en-viaje"); }
    };
    viaje = requestAnimationFrame(paso);
  };
  ["touchstart", "wheel"].forEach(function (n) {
    window.addEventListener(n, function () { if (viaje) { cancelAnimationFrame(viaje); viaje = null; document.documentElement.classList.remove("en-viaje"); } }, { passive: true });
  });
  dock.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) { return; }
    var t = topesPartes(), k = actual();
    if (b.hasAttribute("data-ir")) { viajarA(t[Number(b.getAttribute("data-ir"))]); return; }
    var dir = Number(b.getAttribute("data-dir"));
    /* Si la parte actual es más alta que la pantalla, primero se recorre */
    var fin = k + 1 < t.length ? t[k + 1] : document.documentElement.scrollHeight;
    if (dir > 0 && fin - window.scrollY > window.innerHeight + 24 && window.scrollY >= t[k] - 4) {
      viajarA(Math.min(window.scrollY + window.innerHeight * 0.85, fin - window.innerHeight)); return;
    }
    var destino = dir > 0 ? k + 1 : (window.scrollY > t[k] + 24 ? k : k - 1);
    if (destino >= t.length) { destino = 0; }
    if (destino < 0) { destino = 0; }
    viajarA(t[destino]);
  });
  var alCambiar = function () { acomodarPortada(); marcar(); };
  if (celular.addEventListener) { celular.addEventListener("change", alCambiar); } else if (celular.addListener) { celular.addListener(alCambiar); }

  /* Con el teclado abierto (escribir en las demos) la barra de abajo se esconde */
  document.addEventListener("focusin", function (e) { if (e.target.matches("input, textarea")) { dock.classList.add("dock--oculta"); } });
  document.addEventListener("focusout", function () { dock.classList.remove("dock--oculta"); });
  /* La altura del pie se mide para que "Escríbeme" y el pie quepan juntos en la última pantalla */
  var pie = document.querySelector(".pie");
  var medirPie = function () {
    if (pie) { document.documentElement.style.setProperty("--pie", pie.offsetHeight + "px"); }
    var barra = document.querySelector(".nav");
    if (barra) { document.documentElement.style.setProperty("--nav-celu", barra.offsetHeight + "px"); }
  };
  medirPie(); window.addEventListener("resize", medirPie); window.addEventListener("load", medirPie);
})();
