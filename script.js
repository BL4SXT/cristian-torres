(function () {
  "use strict";
  var raiz = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- idioma ---------- */
  var selector = $("#lang");
  function leer() { try { return localStorage.getItem("ct-lang"); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem("ct-lang", v); } catch (e) { /* sin almacenamiento */ } }
  function meta(sel, v) { var el = $(sel); if (el) el.setAttribute("content", v); }

  function fijarIdioma(lang, persistir) {
    if (lang !== "en" && lang !== "es") lang = "en";
    raiz.setAttribute("lang", lang);
    raiz.setAttribute("data-lang", lang);
    var i18n = window.__I18N || {};
    if (i18n.title) {
      document.title = i18n.title[lang];
      meta('meta[property="og:title"]', i18n.title[lang]);
      meta('meta[name="twitter:title"]', i18n.title[lang]);
    }
    if (i18n.desc) {
      meta('meta[name="description"]', i18n.desc[lang]);
      meta('meta[property="og:description"]', i18n.desc[lang]);
      meta('meta[name="twitter:description"]', i18n.desc[lang]);
    }
    meta('meta[property="og:locale"]', lang === "es" ? "es_CO" : "en_US");
    $$("a[data-cv]").forEach(function (e) { e.setAttribute("href", lang === "es" ? "Cristian_Torres_CV.pdf" : "Cristian_Torres_CV_English_Web_Automation.pdf"); });
    $$("[data-aria-en]").forEach(function (e) { e.setAttribute("aria-label", e.getAttribute("data-aria-" + lang)); });
    if (selector) {
      $$("[data-set]", selector).forEach(function (b) {
        var on = b.getAttribute("data-set") === lang;
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
      });
    }
    if (persistir) guardar(lang);
    pintarMaquina();
  }

  function cambiar(lang, enfocar) {
    if (raiz.getAttribute("data-lang") === lang) return;
    if (reducido || typeof document.startViewTransition !== "function") {
      fijarIdioma(lang, true);
    } else {
      document.startViewTransition(function () { fijarIdioma(lang, true); });
    }
    if (enfocar && selector) { var d = $('[data-set="' + lang + '"]', selector); if (d) d.focus(); }
  }
  if (selector) {
    selector.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-set]") : null;
      if (b) cambiar(b.getAttribute("data-set"), false);
    });
    selector.addEventListener("keydown", function (e) {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].indexOf(e.key) > -1) {
        e.preventDefault();
        cambiar(raiz.getAttribute("data-lang") === "en" ? "es" : "en", true);
      }
    });
  }

  /* ---------- necesidades (tabs) ---------- */
  var tocado = false;
  var tabs = $$(".tab");
  var paneles = $$(".panel");
  function elegir(i, enfocar) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.setAttribute("tabindex", on ? "0" : "-1");
      if (paneles[k]) paneles[k].hidden = !on;
    });
    if (enfocar) tabs[i].focus();
    var foco = tabs[i].getAttribute("data-focus") || "";
    document.body.setAttribute("data-focus", foco);
    var nota = $("#focusnote"); if (nota) nota.hidden = !(foco && tocado);
  }
  if (tabs.length) {
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { tocado = true; elegir(k, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, nuevo = -1;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") nuevo = (k + 1) % n;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") nuevo = (k - 1 + n) % n;
        else if (e.key === "Home") nuevo = 0;
        else if (e.key === "End") nuevo = n - 1;
        if (nuevo > -1) { e.preventDefault(); tocado = true; elegir(nuevo, true); }
      });
    });
    elegir(0, false);
    document.body.removeAttribute("data-focus");
  }

  /* el botón "Ver el caso" abre el caso correspondiente */
  $$("[data-case]").forEach(function (a) {
    a.addEventListener("click", function () {
      var d = document.getElementById("case" + a.getAttribute("data-case"));
      if (d) d.open = true;
    });
  });

  /* ---------- barra de progreso, nav y línea de tiempo ---------- */
  var barra = $("#prog"), nav = $("nav.top"), linea = $("#pathline");
  var pendiente = false;
  function alScroll() {
    pendiente = false;
    var h = raiz.scrollHeight - window.innerHeight;
    var y = window.pageYOffset || raiz.scrollTop;
    if (barra) barra.style.setProperty("--sp", h > 0 ? Math.min(1, y / h).toFixed(4) : 0);
    if (nav) nav.classList.toggle("scrolled", y > 8);
    if (linea && !reducido) {
      var r = linea.getBoundingClientRect();
      var p = (window.innerHeight * 0.75 - r.top) / r.height;
      linea.style.setProperty("--p", Math.max(0.04, Math.min(1, p)).toFixed(4));
    }
  }
  window.addEventListener("scroll", function () { if (!pendiente) { pendiente = true; requestAnimationFrame(alScroll); } }, { passive: true });
  window.addEventListener("resize", alScroll);

  /* ---------- máquina de facturas ---------- */
  var CL = ["Papelería El Sol", "Ferretería Los Andes", "Colegio San Jorge", "Distribuciones Mar", "Tienda La Esquina", "Droguería Central"];
  var IT = [["Cuadernos x120", 14500], ["Resmas carta x40", 16800], ["Marcadores x200", 3900], ["Carpetas x150", 5200], ["Cinta x60", 4300], ["Tijeras x80", 6100]];
  var estado = null, ficha = 0;
  var cop = function (n) { return new Intl.NumberFormat("es-CO").format(Math.round(n)); };
  var elegirAl = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  function nuevoPedido() {
    var its = IT.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3).map(function (p) {
      var q = parseInt(p[0].split("x")[1], 10); return { n: p[0], t: p[1] * q };
    });
    var st = its.reduce(function (a, i) { return a + i.t; }, 0);
    return { client: elegirAl(CL), its: its, st: st, iv: st * 0.19, tt: st * 1.19,
      no: "FE-" + (1000 + Math.floor(Math.random() * 900)), entry: "#" + (40000 + Math.floor(Math.random() * 9999)),
      due: new Date(Date.now() + 30 * 864e5), lvl: 0, shown: 0, ck: 0 };
  }
  function fecha(d, loc) { try { return d.toLocaleDateString(loc, { day: "numeric", month: "short" }); } catch (e) { return d.toDateString(); } }
  function pintarMaquina() {
    if (!estado || !$("#paper")) return;
    var o = estado, l = o.lvl;
    $("#invno").textContent = l >= 2 ? o.no : "FE-----";
    $("#client").innerHTML = l >= 1 ? o.client : "&nbsp;";
    $("#lines").innerHTML = o.its.map(function (i, ix) {
      return '<div class="' + (l >= 1 && ix < o.shown ? "on" : "") + '"><span>' + i.n + "</span><span>" + cop(i.t) + "</span></div>";
    }).join("");
    $("#sum").classList.toggle("on", l >= 2);
    $("#st").textContent = cop(o.st); $("#iv").textContent = cop(o.iv); $("#tt").textContent = cop(o.tt);
    $$("#checks div").forEach(function (d, i) { d.classList.toggle("on", l >= 3 || (l === 2.5 && i < o.ck)); });
    $("#stamp").classList.toggle("on", l >= 3);
    $("#posted").innerHTML = l >= 4
      ? '<span class="en">Posted to Siigo as entry <b>' + o.entry + "</b>. Payment reminder set for <b>" + fecha(o.due, "en-GB") + "</b>.</span>" +
        '<span class="es" lang="es">Registrada en Siigo como asiento <b>' + o.entry + "</b>. Recordatorio de pago programado para <b>" + fecha(o.due, "es-CO") + "</b>.</span>"
      : "";
    $$("#steps li").forEach(function (li, i) { li.className = i < Math.floor(l) ? "done" : (i === Math.floor(l) && l < 5 ? "act" : ""); });
    if (reducido || l >= 5) $$("#steps li").forEach(function (li) { li.className = "done"; });
  }
  var dormir = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  async function correr() {
    var mi = ++ficha; estado = nuevoPedido();
    if (reducido) { estado.lvl = 5; estado.shown = 3; pintarMaquina(); return; }
    pintarMaquina(); await dormir(350); if (mi !== ficha) return;
    estado.lvl = 1; for (var i = 1; i <= 3; i++) { estado.shown = i; pintarMaquina(); await dormir(420); if (mi !== ficha) return; }
    estado.lvl = 2; pintarMaquina(); await dormir(700); if (mi !== ficha) return;
    estado.lvl = 2.5; for (var j = 1; j <= 3; j++) { estado.ck = j; pintarMaquina(); await dormir(420); if (mi !== ficha) return; }
    estado.lvl = 3; pintarMaquina(); await dormir(800); if (mi !== ficha) return;
    estado.lvl = 4; pintarMaquina(); await dormir(900); if (mi !== ficha) return;
    estado.lvl = 5; pintarMaquina();
  }
  var run = $("#run"); if (run) run.addEventListener("click", correr);

  /* ---------- copiar correo ---------- */
  var copiar = $("#copy");
  if (copiar) copiar.addEventListener("click", function () {
    var m = "cristiancamilotorresmorales@hotmail.com";
    var ok = function () {
      var original = copiar.innerHTML;
      var lang = raiz.getAttribute("data-lang");
      copiar.textContent = lang === "es" ? copiar.getAttribute("data-done-es") : copiar.getAttribute("data-done-en");
      setTimeout(function () { copiar.innerHTML = original; }, 1400);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(m).then(ok, ok);
    else {
      var x = document.createElement("textarea"); x.value = m; document.body.appendChild(x); x.select();
      try { document.execCommand("copy"); } catch (e) { /* sin portapapeles */ }
      x.remove(); ok();
    }
  });

  /* ---------- inicio ---------- */
  var p = ""; try { p = new URLSearchParams(location.search).get("lang") || ""; } catch (e) { p = ""; }
  var inicial = (p === "es" || p === "en") ? p : leer();
  if (inicial !== "es" && inicial !== "en") inicial = "en";
  estado = nuevoPedido();
  fijarIdioma(inicial, false);
  (function () {
    var pr = document.querySelector(".proof");
    function medir() { if (pr) document.documentElement.style.setProperty("--proofh", pr.offsetHeight + "px"); }
    medir(); window.addEventListener("resize", medir);
  })();
  alScroll();
  if (location.hash === "#final") { ficha++; estado.lvl = 5; estado.shown = 3; pintarMaquina(); } else { setTimeout(correr, 700); }
})();
