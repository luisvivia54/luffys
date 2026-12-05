/* =====================================================================
   LUFFY'S WORKSHOP — LÓGICA DEL SITIO
   ---------------------------------------------------------------------
   1. Datos y utilidades
   2. Reglas de negocio: stock, precios, kits y mensajes de WhatsApp
   3. Componentes (funciones que devuelven HTML)
   4. Render de secciones
   5. Catálogo: búsqueda, filtros y orden
   6. Ficha de producto (modal)
   7. Interacciones: copiar, menú, squish, nieve, cuenta regresiva
   8. Arranque
   No usa librerías. Todo sale de js/config.js y js/productos.js.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- 1. Datos y utilidades ---------- */
  var CFG = window.LW_CONFIG;
  var PRODUCTOS = []; // se llena en cargarCatalogo() desde Google Sheets o la copia de respaldo
  var CATEGORIAS = window.LW_CATEGORIAS || [];
  var CAT_KITS = window.LW_CATEGORIA_KITS || { id: "kits", nombre: "Kits y combos" };
  var PARA = window.LW_PARA_QUIEN || {};
  var porId = new Map();

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMov = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Escapa texto antes de meterlo en HTML. */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var fmtPrecio = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  var precio = function (n) { return fmtPrecio.format(n); };
  var normalizar = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var num = function (b) { return b ? 1 : 0; };
  var plural = function (n, uno, varios) { return n + " " + (n === 1 ? uno : varios); };

  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

  function nombreCategoria(id) {
    if (id === CAT_KITS.id) return CAT_KITS.nombre;
    var c = CATEGORIAS.find(function (x) { return x.id === id; });
    return c ? c.nombre : id;
  }

  /* ---------- 1b. Catálogo desde Google Sheets ---------- */

  /** Convierte texto CSV en filas (respeta comillas y saltos de línea dentro de celdas). */
  function parseCSV(texto) {
    var filas = [], fila = [], celda = "", comillas = false;
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (comillas) {
        if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
        else if (c === '"') comillas = false;
        else celda += c;
      } else if (c === '"') comillas = true;
      else if (c === ",") { fila.push(celda); celda = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        fila.push(celda); filas.push(fila); fila = []; celda = "";
      } else celda += c;
    }
    if (celda || fila.length) { fila.push(celda); filas.push(fila); }
    return filas;
  }

  var esSi = function (v) { return /^(true|verdadero|si|sí|1|x)$/i.test(String(v || "").trim()); };
  var lista = function (v) { return String(v || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean); };

  /* Fotos desde Google Drive: el enlace de "Compartir" (drive.google.com/file/d/ID/view) no es una imagen,
     así que se convierte en la dirección directa de la foto. El archivo debe estar compartido
     como "Cualquier persona con el enlace". Otros enlaces (o rutas como img/foto.jpg) se usan tal cual. */
  var idDeDrive = function (u) {
    var m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([\w-]{20,})/.exec(u) ||
      /docs\.google\.com\/uc\?(?:[^#]*&)?id=([\w-]{20,})/.exec(u);
    return m ? m[1] : "";
  };
  var fotoUrl = function (u) {
    var id = idDeDrive(u);
    return id ? "https://lh3.googleusercontent.com/d/" + id + "=w1000" : u;
  };
  // Si la dirección directa falla, se intenta la miniatura de Drive antes de rendirse.
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG" || img.dataset.reintento) return;
    var m = /lh3\.googleusercontent\.com\/d\/([\w-]{20,})/.exec(img.src);
    if (!m) return;
    img.dataset.reintento = "1";
    img.src = "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w1000";
  }, true);
  // Acepta "1100", "$1,100" o "1.100,00" (formato de España/México en la hoja)
  var numero = function (v) {
    var s = String(v || "").replace(/[^0-9.,\-]/g, "");
    if (s.indexOf(",") > -1 && s.indexOf(".") > -1) s = s.indexOf(",") > s.indexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else if (/,\d{1,2}$/.test(s)) s = s.replace(",", ".");
    else s = s.replace(/,/g, "");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  };
  var clave = function (s) { return normalizar(s).replace(/[^a-z0-9]/g, ""); };

  function imagenDeCategoria(cat) {
    var c = CATEGORIAS.find(function (x) { return x.id === cat; });
    return c ? c.imagen : "img/envoltura.svg";
  }

  /**
   * Convierte las filas de la pestaña "Catálogo web" en productos.
   * Busca la fila de encabezados (la que empieza con "id"), así que las
   * filas de título de la hoja no estorban.
   */
  function filasAProductos(filas) {
    var i = filas.findIndex(function (f) { return clave(f[0]) === "id"; });
    if (i < 0) return [];
    var cab = filas[i].map(clave);
    return filas.slice(i + 1).map(function (f) {
      var r = {};
      cab.forEach(function (k, n) { r[k] = (f[n] || "").trim(); });
      return r;
    }).filter(function (r) { return r.id && r.nombre; }).map(function (r) {
      var imgs = lista(r.imagenes).map(fotoUrl);
      return {
        id: r.id,
        nombre: r.nombre,
        nombreCorto: r.nombrecorto,
        categoria: r.categoria || "regalitos",
        precio: numero(r.precio),
        stock: Math.max(0, Math.floor(numero(r.stock))),
        imagenes: imgs.length ? imgs : [imagenDeCategoria(r.categoria)],
        sinFoto: !imgs.length,
        descripcion: r.descripcion,
        medidas: r.medidas,
        variantes: lista(r.variantes),
        paraQuien: lista(r.paraquien).map(function (s) { return clave(s).replace(/^para(tu|la)?/, ""); }),
        destacado: esSi(r.destacado),
        nuevo: esSi(r.nuevo),
        masVendido: esSi(r.masvendido),
        esKit: esSi(r.eskit),
        incluye: lista(r.incluye),
        publicar: esSi(r.publicar),
        enCarta: esSi(r.encarta),
      };
    });
  }

  /** Lee el CSV publicado de Google Sheets; si falla, usa la copia de productos.js. */
  function cargarCatalogo() {
    var url = CFG.catalogo && CFG.catalogo.csvUrl;
    var respaldo = function () { return filasAProductos(window.LW_CATALOGO_RESPALDO || []); };
    var listo = function (todos, origen) {
      window.LW_CATALOGO = todos; // todo, para la Carta a Santa
      PRODUCTOS = todos.filter(function (p) { return p.publicar && p.precio > 0; });
      window.LW_PRODUCTOS = PRODUCTOS;
      porId = new Map(todos.map(function (p) { return [p.id, p]; }));
      window.LW_ORIGEN_CATALOGO = origen;
    };
    if (!url || !window.fetch) { listo(respaldo(), "respaldo"); return Promise.resolve(); }
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
    return fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (txt) {
        var todos = filasAProductos(parseCSV(txt));
        if (!todos.length) throw new Error("CSV sin productos");
        listo(todos, "sheets");
      })
      .catch(function (err) {
        console.warn("[Luffy's Workshop] No se pudo leer el catálogo de Google Sheets, uso la copia de respaldo.", err);
        listo(respaldo(), "respaldo");
      })
      .then(function () { clearTimeout(t); });
  }

  /* ---------- 2. Reglas de negocio ---------- */

  /** Estado de stock calculado solo a partir del número. */
  function estadoStock(p) {
    if (p.stock <= 0) return { clave: "agotado", texto: "Agotado" };
    if (p.stock <= CFG.inventario.umbralPocas) return { clave: "pocas", texto: p.stock === 1 ? "Queda 1" : "Quedan " + p.stock };
    return { clave: "disponible", texto: "Disponible" };
  }
  var disponible = function (p) { return p.stock > 0; };
  var tieneVariantes = function (p) { return (p.variantes || []).length > 1; };
  var varianteUnica = function (p) { return (p.variantes || []).length === 1 ? p.variantes[0] : ""; };
  var admiteEnvoltura = function (p) { return CFG.envoltura.disponible && !p.esKit && p.envoltura !== false; };

  /** Kits: suma de los productos incluidos y ahorro. */
  // Solo se compara contra "por separado" si TODAS las piezas se venden sueltas en la página
  // (publicadas y con precio). Así el "Ahorras" siempre es un precio real.
  function precioSeparado(p) {
    var piezas = (p.incluye || []).map(function (id) { return porId.get(id); });
    if (!piezas.length || piezas.some(function (x) { return !x || !x.publicar || !(x.precio > 0); })) return 0;
    return piezas.reduce(function (s, x) { return s + x.precio; }, 0);
  }
  var ahorro = function (p) { return Math.max(0, precioSeparado(p) - p.precio); };

  function rangoDe(p) {
    var r = CFG.rangosPrecio;
    return p.precio < r.bajo ? "bajo" : p.precio <= r.alto ? "medio" : "alto";
  }
  function rangos() {
    var r = CFG.rangosPrecio;
    return [
      { id: "bajo", texto: "Menos de " + precio(r.bajo) },
      { id: "medio", texto: "De " + precio(r.bajo) + " a " + precio(r.alto) },
      { id: "alto", texto: "Más de " + precio(r.alto) },
    ];
  }

  // WhatsApp: todos los enlaces se construyen aquí
  var SALUDO = "¡Hola " + CFG.negocio.nombre + "! 🎄";
  function waLink(texto) { return "https://wa.me/" + CFG.contacto.whatsapp + "?text=" + encodeURIComponent(texto); }
  function msgProducto(p, variante, envolver) {
    var m = SALUDO + " Me interesa " + p.nombre + (variante ? " (" + variante + ")" : "") + " de " + precio(p.precio) + ". ¿Sigue disponible?";
    if (envolver) m += CFG.envoltura.costo > 0 ? " Lo quiero con envoltura de regalo (+" + precio(CFG.envoltura.costo) + ")." : " Lo quiero envuelto para regalo.";
    return m;
  }
  function msgAvisame(p) { return SALUDO + " Me interesa " + p.nombre + ", pero aparece agotado. ¿Me avisan si vuelve?"; }
  var MENSAJES = {
    general: SALUDO + " Quiero hacer un pedido navideño.",
    mayoreo: SALUDO + " Quiero cotizar regalos al mayoreo. Somos ___ personas y el presupuesto por regalo es de $___.",
    busco: SALUDO + " Busco un regalo que no encontré en el catálogo: ",
    envoltura: SALUDO + " Quiero mi pedido con envoltura de regalo.",
    comprobante: SALUDO + " Ya hice mi transferencia. Aquí va mi comprobante para apartar mi pedido.",
    entrega: SALUDO + " Quiero acordar mi entrega. Me queda mejor en (Tec CCM, Del Valle, Mitikah o Perisur): ",
    resena: SALUDO + " Ya me llegó mi regalito y les mando una foto. Sí pueden publicarla en su página:",
  };

  /* ---------- 3. Componentes ---------- */

  function badgesHTML(p, conPocas) {
    var b = [];
    if (p.masVendido) b.push('<span class="badge badge--vendido">Más vendido</span>');
    if (p.nuevo) b.push('<span class="badge badge--nuevo">Nuevo</span>');
    if (conPocas && estadoStock(p).clave === "pocas") b.push('<span class="badge badge--pocas">Últimas piezas</span>');
    return b.length ? '<div class="badges">' + b.slice(0, 2).join("") + "</div>" : "";
  }

  function stockHTML(p) {
    var e = estadoStock(p);
    return '<span class="stock stock--' + e.clave + '">' + esc(e.texto) + "</span>";
  }

  function imgHTML(src, alt, extra) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" width="800" height="800" ' + (extra || 'loading="lazy"') + ' decoding="async" referrerpolicy="no-referrer">';
  }

  /** Botón principal de cada producto. */
  function ctaHTML(p) {
    if (!disponible(p)) {
      return '<a class="btn" href="' + esc(waLink(msgAvisame(p))) + '" target="_blank" rel="noopener" aria-label="Avísame si vuelve: ' + esc(p.nombre) + '">Avísame si vuelve</a>';
    }
    if (tieneVariantes(p)) {
      // Con varias versiones primero se elige en la ficha (1 toque más)
      return '<a class="btn" href="#producto-' + esc(p.id) + '" data-abrir="' + esc(p.id) + '" data-elegir aria-label="Lo quiero: elegir versión de ' + esc(p.nombre) + '">Lo quiero</a>';
    }
    return '<a class="btn" href="' + esc(waLink(msgProducto(p, varianteUnica(p), false))) + '" target="_blank" rel="noopener" aria-label="Lo quiero: ' + esc(p.nombre) + ', abre WhatsApp">Lo quiero</a>';
  }

  /** Tarjeta de producto (catálogo y carrusel). */
  function tarjetaHTML(p, conPocas) {
    var agotada = !disponible(p) ? " tarjeta--agotada" : "";
    return (
      '<article class="tarjeta' + agotada + '">' +
        '<a class="tarjeta-link" href="#producto-' + esc(p.id) + '" data-abrir="' + esc(p.id) + '">' +
          '<div class="media">' + badgesHTML(p, conPocas) + imgHTML(p.imagenes[0], p.nombre) + "</div>" +
          '<h3 class="tarjeta-nombre">' + esc(p.nombre) + "</h3>" +
        "</a>" +
        '<div class="tarjeta-cuerpo">' +
          '<div class="tarjeta-fila"><span class="precio">' + precio(p.precio) + "</span>" + stockHTML(p) + "</div>" +
          ctaHTML(p) +
        "</div>" +
      "</article>"
    );
  }

  function kitHTML(p) {
    var incluye = (p.incluye || []).map(function (id) { var x = porId.get(id); return x ? x.nombre : ""; }).filter(Boolean).join(" + ");
    var antes = precioSeparado(p);
    return (
      '<article class="kit">' +
        '<a class="tarjeta-link" href="#producto-' + esc(p.id) + '" data-abrir="' + esc(p.id) + '" tabindex="-1" aria-hidden="true">' +
          '<div class="media">' + badgesHTML(p, true) + imgHTML(p.imagenes[0], "") + "</div>" +
        "</a>" +
        '<div class="kit-cuerpo">' +
          '<h3 class="kit-nombre"><a href="#producto-' + esc(p.id) + '" data-abrir="' + esc(p.id) + '">' + esc(p.nombre) + "</a></h3>" +
          (incluye ? '<p class="kit-incluye">Incluye: ' + esc(incluye) + "</p>" : "") +
          '<div class="kit-precios"><span class="precio precio--grande">' + precio(p.precio) + "</span>" +
            (antes > p.precio ? '<span class="precio-antes">por separado ' + precio(antes) + '</span><span class="ahorro">Ahorras ' + precio(ahorro(p)) + "</span>" : "") +
          "</div>" +
          "<div>" + stockHTML(p) + "</div>" +
          ctaHTML(p) +
        "</div>" +
      "</article>"
    );
  }

  /** Quita el skeleton de cada imagen cuando termina de cargar. */
  function marcarImagenes(raiz) {
    $$(".media img", raiz).forEach(function (img) {
      var listo = function () { img.parentElement.classList.add("lista"); };
      if (img.complete && img.naturalWidth) listo();
      else { img.addEventListener("load", listo, { once: true }); img.addEventListener("error", listo, { once: true }); }
    });
  }

  /* ---------- 4. Render de secciones ---------- */

  function renderPila() {
    var pila = $("#pila");
    var lista = PRODUCTOS.filter(function (p) { return p.destacado && disponible(p); });
    PRODUCTOS.forEach(function (p) { if (lista.length < 3 && disponible(p) && lista.indexOf(p) < 0) lista.push(p); });
    lista = lista.slice(0, 4);
    pila.dataset.n = lista.length;
    pila.innerHTML = lista.map(function (p, i) {
      return (
        '<a class="regalo" style="--i:' + i + '" href="#producto-' + esc(p.id) + '" data-abrir="' + esc(p.id) + '" aria-label="' + esc(p.nombre + ", " + precio(p.precio)) + '">' +
          imgHTML(p.imagenes[0], "", i < 3 ? 'loading="eager"' + (i === 1 ? ' fetchpriority="high"' : "") : 'loading="lazy"') +
          (reduceMov ? "" : '<span class="envuelto solo-deco" aria-hidden="true"><span class="papel papel--izq"></span><span class="papel papel--der"></span></span>') +
          '<svg class="regalo-moño solo-deco" aria-hidden="true"><use href="#i-moño"/></svg>' +
          '<span class="regalo-tag" aria-hidden="true"><span>' + esc(p.nombreCorto || p.nombre.split(" ").slice(0, 2).join(" ")) + "</span>" + precio(p.precio) + "</span>" +
        "</a>"
      );
    }).join("");
    if (!reduceMov) {
      pila.classList.add("entra");
      // Ya abiertos, el papel se quita para que no estorbe al tocar
      setTimeout(function () { $$(".envuelto", pila).forEach(function (e) { e.remove(); }); }, 3600);
    }
  }

  function renderCategorias() {
    $("#cats").innerHTML = CATEGORIAS.map(function (c) {
      var n = PRODUCTOS.filter(function (p) { return p.categoria === c.id && disponible(p); }).length;
      var publicados = PRODUCTOS.filter(function (p) { return p.categoria === c.id; }).length;
      return (
        '<a class="cat" href="#catalogo" data-categoria="' + esc(c.id) + '">' +
          imgHTML(c.imagen, "") +
          '<span class="cat-liston solo-deco" aria-hidden="true"></span>' +
          '<svg class="cat-moño solo-deco" aria-hidden="true"><use href="#i-moño"/></svg>' +
          '<span class="cat-texto"><span class="cat-nombre">' + esc(c.nombre) + "</span>" +
          '<span class="cat-frase">' + esc(c.frase) + "</span>" +
          '<span class="cat-conteo">' + (n ? plural(n, "disponible", "disponibles") : publicados ? "Agotados por hoy" : "Muy pronto") + "</span></span>" +
        "</a>"
      );
    }).join("");
  }

  function renderGuia() {
    var cuenta = function (fn) { return PRODUCTOS.filter(function (p) { return disponible(p) && fn(p); }).length; };
    $("#chips-para").innerHTML = Object.keys(PARA).map(function (k) {
      return '<button class="chip" type="button" data-para="' + esc(k) + '" aria-pressed="false">' + esc(PARA[k]) +
        ' <small>' + cuenta(function (p) { return (p.paraQuien || []).indexOf(k) > -1; }) + "</small></button>";
    }).join("");
    $("#chips-precio").innerHTML = rangos().map(function (r) {
      return '<button class="chip" type="button" data-precio="' + r.id + '" aria-pressed="false">' + esc(r.texto) +
        ' <small>' + cuenta(function (p) { return rangoDe(p) === r.id; }) + "</small></button>";
    }).join("");
  }

  function renderCarrusel() {
    var lista = PRODUCTOS
      .filter(function (p) { return disponible(p) && (p.masVendido || p.nuevo || estadoStock(p).clave === "pocas"); })
      .sort(function (a, b) { return num(b.masVendido) - num(a.masVendido) || num(b.nuevo) - num(a.nuevo); });
    var c = $("#carrusel");
    $("#destacados").hidden = lista.length < 2; // un carrusel de un solo producto no tiene caso
    c.innerHTML = lista.map(function (p) { return tarjetaHTML(p, true); }).join("");
    marcarImagenes(c);
  }

  function renderKits() {
    var k = $("#kits-lista");
    var kits = PRODUCTOS.filter(function (p) { return p.esKit; });
    k.innerHTML = kits.map(kitHTML).join("");
    k.hidden = !kits.length;
    $("#kits .seccion-cabeza").hidden = !kits.length; // sin kits queda solo el bloque de mayoreo
    marcarImagenes(k);
  }

  function renderPagos() {
    var g = CFG.pagos.clabe.replace(/\D/g, "");
    $("#pago-banco").textContent = CFG.pagos.banco;
    $("#pago-titular").textContent = CFG.pagos.titular;
    // CLABE en grupos de 4 para dictarla y revisarla fácil
    $("#pago-clabe").textContent = g.length === 18 ? g.replace(/(\d{4})(?=\d)/g, "$1 ") : CFG.pagos.clabe;
  }

  function renderEntregas() {
    var E = CFG.entregas;
    $("#puntos").innerHTML = E.puntos.map(function (p) {
      return '<li><svg class="ico" aria-hidden="true"><use href="#i-pin"/></svg><strong>' + esc(p.lugar) + "</strong><span>" + esc(p.detalle) + "</span></li>";
    }).join("");
    $("#entregas-costo").textContent = (E.costo || "gratis").toLowerCase();
    $("#entregas-horario").textContent = E.horario + ".";
  }

  function renderConfianza() {
    $("#politica").innerHTML = CFG.politicaCambios.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  }

  /* ---------- Carrusel de clientes (pestaña "Carrusel" de la hoja) ----------
     Fotos REALES de regalos ya entregados, publicadas con permiso.
     Columnas: publicar · foto · nombre · texto · producto
     foto = enlace de Drive (obligatorio) · nombre = cómo firmar ("Ana y su familia")
     texto = lo que dijeron · producto = id de "Catálogo web" (opcional, abre su ficha) */
  var cargaFotos = (function () {
    var url = CFG.catalogo && CFG.catalogo.carruselCsvUrl;
    if (!url || !window.fetch) return Promise.resolve(null);
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
    return fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (txt) { clearTimeout(t); var f = parseCSV(txt); return f.some(function (x) { return clave(x[0]) === "publicar"; }) ? f : null; })
      .catch(function (err) { clearTimeout(t); console.warn("[Luffy's Workshop] No se pudo leer el carrusel, uso la copia de respaldo.", err); return null; });
  })();

  function filasAFotos(filas) {
    var i = filas.findIndex(function (f) { return clave(f[0]) === "publicar"; });
    if (i < 0) return [];
    var cab = filas[i].map(clave);
    return filas.slice(i + 1).map(function (f) {
      var r = {};
      cab.forEach(function (k, n) { r[k] = (f[n] || "").trim(); });
      return r;
    }).filter(function (r) { return esSi(r.publicar) && r.foto; });
  }

  function renderFotos(filas) {
    var cont = $("#fotos");
    var seccion = $("#confianza");
    var fotos = filasAFotos(filas || window.LW_CARRUSEL_RESPALDO || []).map(function (r) {
      var p = r.producto ? porId.get(r.producto) : null;
      return { foto: fotoUrl(r.foto.split(",")[0].trim()), nombre: r.nombre, texto: r.texto, p: p && p.publicar && p.precio > 0 ? p : null };
    });
    var vacio = $("#fotos-vacio");
    if (!fotos.length) {
      cont.hidden = true; $("#fotos-puntos").hidden = true;
      $$(".carrusel-ctrl", seccion).forEach(function (c) { c.hidden = true; });
      vacio.hidden = false;
      return;
    }
    vacio.hidden = true;
    cont.innerHTML = fotos.map(function (f, i) {
      var alt = "Foto de " + (f.nombre || "un cliente") + (f.p ? " con " + f.p.nombre : "");
      return '<figure class="foto" role="group" aria-roledescription="foto" aria-label="' + (i + 1) + " de " + fotos.length + '">' +
        '<div class="media">' + imgHTML(f.foto, alt, i < 2 ? 'loading="eager"' : 'loading="lazy"') + "</div>" +
        "<figcaption>" + (f.texto ? "<blockquote><p>" + esc(f.texto) + "</p></blockquote>" : "") +
        (f.nombre ? '<p class="foto-quien">' + esc(f.nombre) + "</p>" : "") +
        (f.p ? '<a class="foto-producto" href="#producto-' + esc(f.p.id) + '" data-abrir="' + esc(f.p.id) + '">Le regalaron: ' + esc(f.p.nombre) + "</a>" : "") +
        "</figcaption></figure>";
    }).join("");
    marcarImagenes(cont);
    $("#fotos-puntos").innerHTML = fotos.length > 1 ? fotos.map(function (f, i) {
      return '<button type="button" class="punto" data-foto-ir="' + i + '" aria-label="Ver foto ' + (i + 1) + '" aria-current="' + (i === 0) + '"></button>';
    }).join("") : "";
    if (fotos.length < 2) $$(".carrusel-ctrl", seccion).forEach(function (c) { c.hidden = true; });
  }

  function prepararFotos() {
    var c = $("#fotos");
    var irA = function (i) {
      var el = c.children[i];
      if (el) c.scrollTo({ left: el.offsetLeft - c.offsetLeft - parseFloat(getComputedStyle(c).scrollPaddingLeft || 0), behavior: reduceMov ? "auto" : "smooth" });
    };
    var actual = function () {
      var mejor = 0, dist = Infinity;
      Array.prototype.forEach.call(c.children, function (el, i) {
        var d = Math.abs(el.getBoundingClientRect().left - c.getBoundingClientRect().left - parseFloat(getComputedStyle(c).scrollPaddingLeft || 0));
        if (d < dist) { dist = d; mejor = i; }
      });
      return mejor;
    };
    $$("[data-fotos]").forEach(function (b) { b.addEventListener("click", function () { irA(Math.max(0, Math.min(c.children.length - 1, actual() + +b.dataset.fotos))); }); });
    $("#fotos-puntos").addEventListener("click", function (e) { var b = e.target.closest("[data-foto-ir]"); if (b) irA(+b.dataset.fotoIr); });
    c.addEventListener("keydown", function (e) {
      if (e.target !== c) return;
      if (e.key === "ArrowRight") { e.preventDefault(); irA(Math.min(c.children.length - 1, actual() + 1)); }
      if (e.key === "ArrowLeft") { e.preventDefault(); irA(Math.max(0, actual() - 1)); }
    });
    var marca = function () {
      var i = actual();
      $$("#fotos-puntos .punto").forEach(function (b, n) { b.setAttribute("aria-current", String(n === i)); });
    };
    var pend = null;
    c.addEventListener("scroll", function () { if (!pend) pend = requestAnimationFrame(function () { pend = null; marca(); }); }, { passive: true });
  }

  /* El botón flotante de WhatsApp se esconde mientras los botones del inicio están a la vista
     (para que no tape "Ver regalos") y cuando el pie de página ya tiene el suyo. */
  /* La insignia "Powered by Netlify" (planes gratis) se agrega sola abajo a la derecha.
     Si aparece, subimos el botón flotante para que no se encimen. */
  function vigilarInsignia() {
    var revisar = function () {
      var hay = Array.prototype.some.call(document.body.children, function (el) {
        var t = el.tagName;
        if (t !== "IFRAME" && t.indexOf("-") < 0 && !/netlify/i.test(el.id + " " + el.className)) return false;
        if (/netlify/i.test(t + " " + el.id + " " + el.className + " " + (el.getAttribute("src") || "") + " " + (el.getAttribute("title") || ""))) return true;
        var cs = getComputedStyle(el);
        return cs.position === "fixed" && parseFloat(cs.bottom) < 60 && t === "IFRAME";
      });
      document.documentElement.classList.toggle("con-insignia", hay);
    };
    revisar();
    if (window.MutationObserver) new MutationObserver(revisar).observe(document.body, { childList: true });
  }

  function prepararFlotante() {
    vigilarInsignia();
    var fab = $(".wa-flotante");
    var vigilar = [$(".hero-ctas"), $(".pie")].filter(Boolean);
    if (!fab || !window.IntersectionObserver) return;
    var visibles = new Set();
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting) visibles.add(en.target); else visibles.delete(en.target); });
      fab.classList.toggle("oculto", visibles.size > 0);
    }, { threshold: 0.01 });
    vigilar.forEach(function (el) { io.observe(el); });
  }

  function renderContacto() {
    var C = CFG.contacto;
    var tel = C.telefono.replace(/\D/g, "");
    var telTxt = tel.length === 10 ? tel.slice(0, 2) + " " + tel.slice(2, 6) + " " + tel.slice(6) : C.telefono;
    var aTel = $("#pie-tel");
    aTel.href = "tel:+52" + tel;
    aTel.textContent = telTxt; // el número también visible como texto
    // Redes: si están vacías en config.js, no se muestran
    var ig = $("#pie-ig"); ig.href = "https://instagram.com/" + encodeURIComponent(C.instagram || ""); ig.textContent = "Instagram @" + C.instagram;
    var tt = $("#pie-tt"); tt.href = "https://www.tiktok.com/@" + encodeURIComponent(C.tiktok || ""); tt.textContent = "TikTok @" + C.tiktok;
    $("#pie-ig-li").hidden = !C.instagram;
    $("#pie-tt-li").hidden = !C.tiktok;
    $("#pie-horario").textContent = C.horario;
    $("#pie-zona").textContent = C.zonaEntrega;
    $("#anio").textContent = new Date().getFullYear();
  }

  /** Todos los enlaces con data-wa abren WhatsApp con su mensaje. */
  function enlazarWhatsApp(raiz) {
    $$("[data-wa]", raiz).forEach(function (a) { a.href = waLink(MENSAJES[a.dataset.wa] || MENSAJES.general); });
  }

  /* ---------- 5. Catálogo: búsqueda, filtros y orden ---------- */
  var estado = { q: "", categoria: "", precio: "", para: "", orden: "vendidos", disponibles: false };
  var ORDEN = {
    vendidos: function (a, b) { return num(b.masVendido) - num(a.masVendido) || num(b.destacado) - num(a.destacado); },
    "precio-asc": function (a, b) { return a.precio - b.precio; },
    "precio-desc": function (a, b) { return b.precio - a.precio; },
    nuevos: function (a, b) { return num(b.nuevo) - num(a.nuevo) || num(b.masVendido) - num(a.masVendido); },
  };

  function filtrar() {
    var terminos = normalizar(estado.q.trim()).split(/\s+/).filter(Boolean);
    return PRODUCTOS.filter(function (p) {
      if (estado.categoria && p.categoria !== estado.categoria) return false;
      if (estado.precio && rangoDe(p) !== estado.precio) return false;
      if (estado.para && (p.paraQuien || []).indexOf(estado.para) < 0) return false;
      if (estado.disponibles && !disponible(p)) return false;
      if (terminos.length) {
        var texto = normalizar([p.nombre, p.descripcion, nombreCategoria(p.categoria)].concat(p.variantes || []).join(" "));
        return terminos.every(function (t) { return texto.indexOf(t) > -1; });
      }
      return true;
    }).sort(function (a, b) {
      // Lo agotado siempre al final, sin importar el orden elegido
      return num(disponible(b)) - num(disponible(a)) || ORDEN[estado.orden](a, b);
    });
  }

  function hayFiltros() { return !!(estado.q || estado.categoria || estado.precio || estado.para || estado.disponibles); }

  function renderCatalogo() {
    var lista = filtrar();
    var grid = $("#grid");
    grid.innerHTML = lista.map(function (p) { return tarjetaHTML(p, false); }).join("");
    grid.hidden = !lista.length;
    $("#vacio").hidden = !!lista.length;
    $("#conteo").textContent = plural(lista.length, "regalito", "regalitos") + (hayFiltros() ? " de " + PRODUCTOS.length : "");
    $("#limpiar").hidden = !hayFiltros();
    marcarImagenes(grid);
  }

  /** Refleja el estado en los controles (selects, switch y chips de la guía). */
  function sincronizar() {
    $("#f-q").value = estado.q;
    [["f-categoria", "categoria"], ["f-precio", "precio"], ["f-para", "para"], ["f-orden", "orden"]].forEach(function (par) {
      var s = $("#" + par[0]);
      s.value = estado[par[1]];
      s.classList.toggle("activo", par[1] !== "orden" && !!estado[par[1]]);
    });
    $("#f-disponibles").checked = estado.disponibles;
    $$("[data-para]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.para === estado.para)); });
    $$("[data-precio]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.precio === estado.precio)); });
  }

  function aplicar(cambios, irAlCatalogo) {
    Object.assign(estado, cambios);
    sincronizar();
    renderCatalogo();
    if (irAlCatalogo) $("#catalogo").scrollIntoView({ behavior: reduceMov ? "auto" : "smooth", block: "start" });
  }

  function limpiar() { aplicar({ q: "", categoria: "", precio: "", para: "", disponibles: false }); }

  function prepararFiltros() {
    var opts = function (lista) { return lista.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.texto) + "</option>"; }).join(""); };
    $("#f-categoria").insertAdjacentHTML("beforeend", opts(CATEGORIAS.concat([CAT_KITS]).map(function (c) { return { id: c.id, texto: c.nombre }; })));
    $("#f-precio").insertAdjacentHTML("beforeend", opts(rangos()));
    $("#f-para").insertAdjacentHTML("beforeend", opts(Object.keys(PARA).map(function (k) { return { id: k, texto: PARA[k] }; })));

    var t = 0;
    $("#f-q").addEventListener("input", function (e) {
      clearTimeout(t);
      t = setTimeout(function () { aplicar({ q: e.target.value }); }, 120);
    });
    $("#f-categoria").addEventListener("change", function (e) { aplicar({ categoria: e.target.value }); });
    $("#f-precio").addEventListener("change", function (e) { aplicar({ precio: e.target.value }); });
    $("#f-para").addEventListener("change", function (e) { aplicar({ para: e.target.value }); });
    $("#f-orden").addEventListener("change", function (e) { aplicar({ orden: e.target.value }); });
    $("#f-disponibles").addEventListener("change", function (e) { aplicar({ disponibles: e.target.checked }); });
    $("#filtros").addEventListener("submit", function (e) { e.preventDefault(); $("#f-q").blur(); });
    $("#limpiar").addEventListener("click", limpiar);
    $("#vacio-limpiar").addEventListener("click", limpiar);

    // Guía de regalos: un toque filtra y lleva al catálogo (otro toque abre el producto)
    document.addEventListener("click", function (e) {
      var para = e.target.closest("[data-para]");
      if (para) return aplicar({ para: estado.para === para.dataset.para ? "" : para.dataset.para }, true);
      var rango = e.target.closest("[data-precio]");
      if (rango) return aplicar({ precio: estado.precio === rango.dataset.precio ? "" : rango.dataset.precio }, true);
      var cat = e.target.closest("[data-categoria]");
      if (cat) { e.preventDefault(); aplicar({ categoria: cat.dataset.categoria }, true); }
    });
  }

  /* ---------- 6. Ficha de producto (modal) ---------- */
  var ficha = $("#ficha");
  var actual = null;
  var focoPrevio = null;

  function quitarHash() {
    if (/^#producto-/.test(location.hash)) {
      try { history.replaceState(null, "", location.href.split("#")[0]); } catch (e) { /* entorno sin history */ }
    }
  }

  function abrirFicha(id, enfocarVariantes) {
    var p = porId.get(id);
    if (!p || !ficha) return;
    actual = p;
    focoPrevio = document.activeElement;
    var n = p.imagenes.length;

    $("#galeria").innerHTML = p.imagenes.map(function (src, i) {
      return '<div class="media">' + imgHTML(src, p.nombre + (n > 1 ? ", foto " + (i + 1) + " de " + n : ""), i ? 'loading="lazy"' : 'loading="eager"') + "</div>";
    }).join("");
    $("#galeria").scrollLeft = 0;
    $("#miniaturas").innerHTML = n > 1 ? p.imagenes.map(function (src, i) {
      return '<button class="miniatura" type="button" data-foto="' + i + '" aria-label="Ver foto ' + (i + 1) + '" aria-current="' + (i === 0) + '">' + imgHTML(src, "") + "</button>";
    }).join("") : "";
    marcarImagenes($("#galeria"));

    var b = [];
    if (p.esKit) b.push('<span class="badge badge--kit">Kit en caja de regalo</span>');
    if (p.masVendido) b.push('<span class="badge badge--vendido">Más vendido</span>');
    if (p.nuevo) b.push('<span class="badge badge--nuevo">Nuevo</span>');
    $("#ficha-badges").innerHTML = b.join("");
    $("#ficha-nombre").textContent = p.nombre;
    $("#ficha-precio").textContent = precio(p.precio);
    $("#ficha-stock").innerHTML = stockHTML(p);
    $("#ficha-desc").textContent = p.descripcion;

    var ah = $("#ficha-ahorro");
    if (p.esKit && ahorro(p) > 0) {
      ah.hidden = false;
      ah.innerHTML = '<span class="precio-antes">por separado ' + precio(precioSeparado(p)) + '</span><span class="ahorro">Ahorras ' + precio(ahorro(p)) + "</span>";
    } else ah.hidden = true;

    var datos = [["Categoría", nombreCategoria(p.categoria)]];
    if (p.medidas) datos.push(["Medidas", p.medidas]);
    if (p.incluye && p.incluye.length) datos.push(["Incluye", p.incluye.map(function (id) { return (porId.get(id) || {}).nombre; }).filter(Boolean).join(", ")]);
    if (varianteUnica(p)) datos.push(["Versión", varianteUnica(p)]);
    if ((p.paraQuien || []).length) datos.push(["Ideal", p.paraQuien.map(function (k) { return (PARA[k] || k).toLowerCase(); }).join(", ")]);
    $("#ficha-datos").innerHTML = datos.map(function (d) { return "<div><dt>" + esc(d[0]) + "</dt><dd>" + esc(d[1]) + "</dd></div>"; }).join("");

    var fs = $("#ficha-variantes");
    if (tieneVariantes(p) && disponible(p)) {
      fs.hidden = false;
      $("#ficha-opciones").innerHTML = p.variantes.map(function (v, i) {
        return '<label class="variante"><input type="radio" name="variante" value="' + esc(v) + '"' + (i === 0 ? " checked" : "") + "><span>" + esc(v) + "</span></label>";
      }).join("");
    } else {
      fs.hidden = true;
      $("#ficha-opciones").innerHTML = "";
    }

    $("#ficha-envolver").hidden = !(admiteEnvoltura(p) && disponible(p));
    $("#ficha-envoltura").checked = false;
    actualizarCTA();

    if (!ficha.open) ficha.showModal();
    document.body.classList.add("sin-scroll");
    $(".ficha-caja").scrollTop = 0;
    try { history.replaceState(null, "", "#producto-" + p.id); } catch (e) { /* ok */ }

    var primero = enfocarVariantes && $('input[name="variante"]:checked', fs);
    (primero || $("#ficha-cerrar")).focus();
  }

  /** Arma el enlace de WhatsApp con producto, variante y envoltura. */
  function actualizarCTA() {
    var p = actual;
    var cta = $("#ficha-cta");
    if (!disponible(p)) {
      cta.textContent = "Avísame si vuelve";
      cta.href = waLink(msgAvisame(p));
      return;
    }
    var marcada = $('input[name="variante"]:checked', ficha);
    var v = marcada ? marcada.value : varianteUnica(p);
    var env = admiteEnvoltura(p) && $("#ficha-envoltura").checked;
    cta.textContent = tieneVariantes(p) && v ? "Lo quiero en " + v.toLowerCase() : "Lo quiero";
    cta.href = waLink(msgProducto(p, v, env));
  }

  function irAFoto(i) {
    var g = $("#galeria");
    g.scrollTo({ left: i * g.clientWidth, behavior: reduceMov ? "auto" : "smooth" });
  }

  function cerrarFicha() { if (ficha.open) ficha.close(); }

  function prepararFicha() {
    if (!ficha) return;
    $("#ficha-cerrar").addEventListener("click", cerrarFicha);
    // Clic en el fondo oscuro cierra
    ficha.addEventListener("click", function (e) { if (e.target === ficha) cerrarFicha(); });
    ficha.addEventListener("close", function () {
      document.body.classList.remove("sin-scroll");
      quitarHash();
      if (focoPrevio && focoPrevio.focus) focoPrevio.focus();
    });
    ficha.addEventListener("change", function (e) {
      if (e.target.name === "variante") {
        // Si hay una foto por variante, la galería salta a esa foto
        var i = actual.variantes.indexOf(e.target.value);
        if (actual.imagenes.length === actual.variantes.length && i > -1) irAFoto(i);
      }
      actualizarCTA();
    });
    $("#miniaturas").addEventListener("click", function (e) {
      var b = e.target.closest("[data-foto]");
      if (b) irAFoto(+b.dataset.foto);
    });
    var g = $("#galeria");
    var t = 0;
    g.addEventListener("scroll", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var i = Math.round(g.scrollLeft / g.clientWidth);
        $$(".miniatura").forEach(function (m, k) { m.setAttribute("aria-current", String(k === i)); });
      }, 60);
    }, { passive: true });
    g.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var i = Math.round(g.scrollLeft / g.clientWidth) + (e.key === "ArrowRight" ? 1 : -1);
      irAFoto(Math.max(0, Math.min(actual.imagenes.length - 1, i)));
    });
    $("#ficha-compartir").addEventListener("click", function () {
      var base = /^https?:/.test(location.protocol) ? location.href.split("#")[0] : CFG.negocio.url.replace(/\/$/, "") + "/";
      var url = base + "#producto-" + actual.id;
      var aviso = $("#ficha-aviso");
      var copiarEnlace = function () {
        copiarTexto(url).then(function (ok) {
          var btn = $("#ficha-compartir");
          btn.textContent = ok ? "¡Enlace copiado!" : "No se pudo copiar el enlace";
          aviso.textContent = btn.textContent;
          setTimeout(function () { btn.textContent = "Compartir este regalo"; }, 2000);
        });
      };
      if (navigator.share) {
        navigator.share({ title: actual.nombre, text: actual.nombre + " en " + CFG.negocio.nombre, url: url }).catch(function (err) {
          if (!err || err.name !== "AbortError") copiarEnlace();
        });
      } else copiarEnlace();
    });

    // Abre fichas desde tarjetas, pila del hero y kits
    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-abrir]");
      if (!el) return;
      e.preventDefault();
      abrirFicha(el.dataset.abrir, el.hasAttribute("data-elegir"));
    });
    // Enlaces compartidos: tusitio.com/#producto-termo-nieve
    var desdeHash = function () {
      var m = location.hash.match(/^#producto-(.+)$/);
      if (m && porId.has(m[1])) abrirFicha(m[1]);
    };
    window.addEventListener("hashchange", desdeHash);
    desdeHash();
  }

  /* ---------- 7. Interacciones ---------- */

  /** Copia texto con la API moderna y, si falla, con el método clásico. */
  function copiarTexto(t) {
    var clasico = function () {
      try {
        var ta = document.createElement("textarea");
        ta.value = t;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e) { return false; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(t).then(function () { return true; }, clasico);
    }
    return Promise.resolve(clasico());
  }

  function prepararCopiar() {
    var nombres = { banco: "Banco", titular: "Titular", clabe: "CLABE" };
    $$("[data-copiar]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var clave = btn.dataset.copiar;
        var valor = clave === "clabe" ? CFG.pagos.clabe.replace(/\D/g, "") : CFG.pagos[clave];
        copiarTexto(valor).then(function (ok) {
          btn.textContent = ok ? "¡Copiado!" : "Selecciónalo";
          btn.classList.toggle("ok", ok);
          $("#copiado-aviso").textContent = ok ? nombres[clave] + " copiado" : "No se pudo copiar. Mantén presionado el dato para copiarlo.";
          if (!ok) {
            var dd = btn.previousElementSibling;
            var r = document.createRange(); r.selectNodeContents(dd);
            var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
          }
          setTimeout(function () { btn.textContent = "Copiar"; btn.classList.remove("ok"); }, 1800);
        });
      });
    });
  }

  function prepararMenu() {
    var btn = $("#menu-btn"), nav = $("#nav");
    var cerrar = function () { nav.classList.remove("abierta"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", function () {
      var abre = !nav.classList.contains("abierta");
      nav.classList.toggle("abierta", abre);
      btn.setAttribute("aria-expanded", String(abre));
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) cerrar(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });

    var cab = $("#cabecera");
    var sombra = function () { cab.classList.toggle("con-sombra", window.scrollY > 8); };
    window.addEventListener("scroll", sombra, { passive: true });
    sombra();
  }

  /** "Squish": botones y titular se apachurran al tocarlos. */
  function prepararSquish() {
    if (reduceMov) return;
    var apachurrar = function (el) {
      el.classList.remove("squish");
      void el.offsetWidth; // reinicia la animación
      el.classList.add("squish");
    };
    document.addEventListener("pointerdown", function (e) {
      var el = e.target.closest(".btn, .chip, .copiar, .wa-flotante, .apachurra");
      if (el) apachurrar(el);
    });
    $$(".apachurra").forEach(function (w) {
      w.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") apachurrar(w); });
    });
    document.addEventListener("animationend", function (e) { e.target.classList && e.target.classList.remove("squish"); });
  }

  function prepararCarrusel() {
    var c = $("#carrusel");
    var paso = function (dir) {
      var card = c.firstElementChild;
      var ancho = card ? card.getBoundingClientRect().width + 16 : c.clientWidth * 0.8;
      c.scrollBy({ left: dir * ancho, behavior: reduceMov ? "auto" : "smooth" });
    };
    $$("[data-carrusel]").forEach(function (b) { b.addEventListener("click", function () { paso(+b.dataset.carrusel); }); });
    c.addEventListener("keydown", function (e) {
      if (e.target !== c) return;
      if (e.key === "ArrowRight") { e.preventDefault(); paso(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); paso(-1); }
    });
  }

  function prepararNieve() {
    var botones = [$("#nieve-toggle"), $("#nieve-toggle-2")].filter(Boolean);
    var deco = CFG.temporada.decoracion !== false;
    var guardada = leer("lw-nieve");
    var on = deco && (guardada ? guardada === "on" : CFG.temporada.nieveInicial && !reduceMov);
    var pintar = function () {
      botones.forEach(function (b) { b.setAttribute("aria-pressed", String(on)); });
      var t = $("#nieve-toggle-2");
      if (t) t.textContent = on ? "Nieve: encendida" : "Nieve: apagada";
      window.LW_Nieve.activar(on);
    };
    botones.forEach(function (b) {
      b.addEventListener("click", function () { on = !on; guardar("lw-nieve", on ? "on" : "off"); pintar(); });
    });
    pintar();
  }

  /** Cuenta regresiva real a la fecha límite de config.js. */
  function prepararCuenta() {
    var limite = new Date(CFG.temporada.fechaLimite);
    var cuenta = $("#cuenta");
    if (isNaN(limite)) { cuenta.hidden = true; return; }
    var cajas = {};
    $$("[data-c]", cuenta).forEach(function (b) { cajas[b.dataset.c] = b; });
    var dos = function (n) { return String(n).padStart(2, "0"); };
    var timer = 0;
    var tick = function () {
      var ms = limite.getTime() - Date.now();
      if (ms <= 0) {
        clearInterval(timer);
        cuenta.hidden = true;
        $("#anuncio-texto").textContent = "Ya cerramos pedidos con entrega antes del " + CFG.temporada.entregaAntesDe + ". Escríbenos y vemos qué podemos entregarte.";
        $("#limite p").textContent = "Ya cerramos pedidos con entrega antes del " + CFG.temporada.entregaAntesDe + ". Escríbenos para disponibilidad inmediata.";
        return;
      }
      var s = Math.floor(ms / 1000);
      cajas.d.textContent = dos(Math.floor(s / 86400));
      cajas.h.textContent = dos(Math.floor((s % 86400) / 3600));
      cajas.m.textContent = dos(Math.floor((s % 3600) / 60));
      cajas.s.textContent = dos(s % 60);
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  /** Textos que vienen de config.js (fechas, costos, mínimos). */
  function llenarDatos() {
    var limite = new Date(CFG.temporada.fechaLimite);
    var zona = "America/Mexico_City";
    var valido = !isNaN(limite);
    var DATOS = {
      fechaLimiteCorta: valido ? new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", timeZone: zona }).format(limite) : "",
      fechaLimiteLarga: valido ? new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: zona }).format(limite).replace(",", "") : "",
      entregaAntesDe: CFG.temporada.entregaAntesDe,
      // Con costo 0 se muestra "gratis" en la sección, la ficha y las preguntas frecuentes
      costoEnvoltura: CFG.envoltura.costo > 0 ? precio(CFG.envoltura.costo) : "gratis",
      costoEnvolturaMas: CFG.envoltura.costo > 0 ? "+" + precio(CFG.envoltura.costo) : "gratis",
      mayoreoMinimo: CFG.mayoreo.minimoPiezas,
      entregasTiempo: CFG.entregas.tiempo,
    };
    $$("[data-dato]").forEach(function (el) {
      var v = DATOS[el.dataset.dato];
      if (v != null && v !== "") el.textContent = v;
    });
    if (!CFG.envoltura.disponible) $("#envoltura").hidden = true;

    // Franja de "modo demo" mientras sigan los datos de ejemplo
    var demo = /^0+$/.test(CFG.pagos.clabe.replace(/\D/g, "")) || CFG.contacto.whatsapp === "525500000000";
    if (demo) {
      $("#demo-aviso").hidden = false;
      console.warn("[Luffy's Workshop] Hay datos de ejemplo en js/config.js (WhatsApp/CLABE). Cámbialos antes de publicar.");
    }
  }

  // Utilidades compartidas con módulos de temporada (js/carta-santa.js)
  window.LW_UTIL = { esc: esc, waLink: waLink, disponible: disponible, copiarTexto: copiarTexto, reduceMov: reduceMov };

  /* ---------- 8. Arranque ---------- */
  var pasos = [
    llenarDatos, renderPila, renderCategorias, renderGuia, renderCarrusel, renderKits,
    prepararFiltros, renderCatalogo, sincronizar, renderPagos, renderEntregas, renderConfianza,
    renderContacto, function () { enlazarWhatsApp(document); }, prepararFicha, prepararCopiar,
    prepararMenu, prepararSquish, prepararCarrusel, prepararNieve, prepararCuenta, prepararFlotante,
  ];
  cargarCatalogo().then(function () {
    pasos.forEach(function (fn) {
      // Si una sección falla, las demás siguen funcionando
      try { fn(); } catch (e) { console.error("[Luffy's Workshop]", fn.name || "paso", e); }
    });
    // El carrusel de fotos llega de su propia pestaña; no detiene al resto de la página
    cargaFotos.then(function (filas) {
      try { renderFotos(filas); prepararFotos(); } catch (e) { console.error("[Luffy's Workshop] carrusel de fotos", e); }
    });
    // Avisa a los módulos de temporada (Carta a Santa) que el catálogo ya está listo
    window.LW_LISTO = true;
    document.dispatchEvent(new Event("lw:listo"));
  });
})();
