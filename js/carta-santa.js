/* =====================================================================
   CARTA A SANTA — el buzón secreto
   ---------------------------------------------------------------------
   Wizard dentro de un <dialog>:
     Niña/niño  0 nombre y edad · 1 ¿cómo te portaste? · 2 deseos · 3 mensaje y sobre
     Relevo     4 "¡Pásale el celular a mamá o papá!"
     Adulto     5 datos de contacto · 6 consentimientos y envío
     Final      7 "¡Santa recibió tu carta!" + carta en imagen (sin precios)

   Privacidad por diseño:
     - De la niña o niño solo se pide nombre de pila y edad. Nada de
       apellidos, dirección, escuela ni fotos.
     - El mensaje a Santa se guarda en la hoja (pestaña Cartas) sin el nombre.
       El "¿cómo te portaste?" no se envía ni se guarda: solo aparece en la
       carta que se descarga en el celular.
     - Nada se guarda en el navegador (ni localStorage ni cookies).
     - Dos casillas de consentimiento separadas y sin premarcar.

   Para quitarlo después de la temporada: cartaSanta.activa = false en
   config.js, o borra este archivo, css/carta-santa.css y sus etiquetas.
   ===================================================================== */
(function () {
  "use strict";

  const CFG = window.LW_CONFIG || {};
  const CS = CFG.cartaSanta || {};

  if (CS.activa === false) {
    document.querySelectorAll("[data-carta-ui]").forEach((el) => { el.hidden = true; });
    return;
  }

  // Espera a que app.js cargue el catálogo (de Google Sheets o de la copia de respaldo)
  if (window.LW_LISTO) iniciar();
  else document.addEventListener("lw:listo", iniciar, { once: true });

  function iniciar() {
  const U = window.LW_UTIL;
  if (!U) return;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = U.esc;
  const NEGOCIO = (CFG.negocio && CFG.negocio.nombre) || "Luffy's Workshop";
  const CATALOGO = window.LW_CATALOGO || window.LW_PRODUCTOS || [];

  // Deseos posibles: lo marcado "en carta" en la hoja (sin importar precio ni stock).
  // Si la hoja no trae esa columna, se usan los productos sueltos con stock.
  const conCarta = CATALOGO.filter((p) => p.enCarta);
  const OPCIONES = conCarta.length ? conCarta : CATALOGO.filter((p) => !p.esKit && U.disponible(p));
  const MAX = Math.max(1, Math.min(CS.maxDeseos || 5, OPCIONES.length));
  const MIN = Math.max(1, Math.min(CS.minDeseos || 3, MAX));

  const PORTADA = ["¡Más o menos!", "¡Bien!", "¡Muy bien!", "¡Súper bien!", "¡Como angelito!"];
  const PARENTESCO = { mama: "mamá", papa: "papá", tutor: "tutor(a)" };
  const MODO = ["nino", "nino", "nino", "nino", "relevo", "adulto", "adulto", "nino"];

  /* ---------- Estado (solo en memoria) ---------- */
  const nuevoEstado = () => ({
    paso: 0,
    nombre: "",
    edad: null,
    portada: 2,
    deseos: [], // ids en el orden en que se eligieron
    algoMas: "",
    mensaje: "",
    adulto: { nombre: "", whatsapp: "", parentesco: "", zona: "", presupuesto: "" },
    okCarta: false,
    okPromos: false,
    enviado: false,
    sellando: false,
  });
  let E = nuevoEstado();
  let cartaURL = null;

  /* ---------- Piezas gráficas originales ---------- */
  const STICKERS = [
    '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#fff"/><path d="m28 9 5.6 12 13 1.4-9.7 8.8 2.7 12.8L28 37.4 16.4 44l2.7-12.8-9.7-8.8 13-1.4Z" fill="#E2B04A" stroke="#B88A2A" stroke-width="2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#fff"/><path d="M28 44S12 34 12 23.5C12 18 16 14.5 20.5 14.5c3.3 0 5.9 2 7.5 4.6 1.6-2.6 4.2-4.6 7.5-4.6C40 14.5 44 18 44 23.5 44 34 28 44 28 44Z" fill="#D9374B"/><ellipse cx="21" cy="21" rx="3.5" ry="2.2" fill="#fff" opacity=".6"/></svg>',
    '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#E6EEF3"/><g stroke="#5D7F96" stroke-width="3" stroke-linecap="round"><path d="M28 12v32M14.1 20l27.8 16M14.1 36l27.8-16"/><path d="m24 15 4 3 4-3M24 41l4-3 4 3"/></g></svg>',
    '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#fff"/><path d="M28 30c-4-9-15-11-14-4 .8 5 8 4.6 14 4Zm0 0c4-9 15-11 14-4-.8 5-8 4.6-14 4Z" fill="#B0142C"/><path d="m26 31-6 12 4-1 2 3 3-14Zm4 0 6 12-4-1-2 3-3-14Z" fill="#B0142C"/><circle cx="28" cy="30" r="4" fill="#8E0F23"/></svg>',
    '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#18402F"/><circle cx="28" cy="28" r="21" fill="none" stroke="#E9D3A0" stroke-width="1.5" stroke-dasharray="3 3"/><text x="28" y="34" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="700" font-size="15" fill="#FBF8F3">¡Sí!</text></svg>',
  ];

  function caraSVG(n) {
    const tinta = "#3B2A24";
    const ojos = {
      normal: `<ellipse cx="60" cy="74" rx="6" ry="8" fill="${tinta}"/><ellipse cx="100" cy="74" rx="6" ry="8" fill="${tinta}"/><circle cx="62" cy="71" r="2.2" fill="#fff"/><circle cx="102" cy="71" r="2.2" fill="#fff"/>`,
      felices: `<path d="M52 76q8-10 16 0M92 76q8-10 16 0" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>`,
      estrella: `<path d="m60 63 3.4 7.3 7.9.9-5.9 5.4 1.7 7.8L60 80.4l-7 4 1.7-7.8-5.9-5.4 7.9-.9Zm40 0 3.4 7.3 7.9.9-5.9 5.4 1.7 7.8-7.1-4.1-7 4 1.7-7.8-5.9-5.4 7.9-.9Z" fill="#E2B04A" stroke="#B88A2A" stroke-width="1.5" stroke-linejoin="round"/>`,
    };
    const bocas = [
      `<path d="M62 106q6-6 12 0t12 0t12 0" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M66 102q14 10 28 0" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M60 98q20 22 40 0" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M56 96q24 34 48 0Z" fill="${tinta}"/><path d="M68 112q12 9 24 0q-12-7-24 0Z" fill="#E8838F"/>`,
      `<path d="M54 94q26 38 52 0Z" fill="${tinta}"/><path d="M67 113q13 10 26 0q-13-8-26 0Z" fill="#E8838F"/>`,
    ];
    const ojo = n <= 2 ? ojos.normal : n === 3 ? ojos.felices : ojos.estrella;
    const aureola = n === 4 ? '<ellipse cx="80" cy="16" rx="34" ry="8" fill="none" stroke="#E2B04A" stroke-width="5"/>' : "";
    const gota = n === 0 ? '<path d="M126 52q6 10 0 14q-6-4 0-14Z" fill="#9FC3DA"/>' : "";
    return `<svg viewBox="0 0 160 160" aria-hidden="true">${aureola}
      <circle cx="80" cy="88" r="64" fill="#FFFDF8" stroke="#E4DACB" stroke-width="4"/>
      <ellipse cx="58" cy="60" rx="14" ry="8" fill="#fff" opacity=".9" transform="rotate(-25 58 60)"/>
      ${ojo}${bocas[n]}${gota}
      <ellipse cx="44" cy="96" rx="11" ry="6.5" fill="#EE9AA2" opacity=".8"/><ellipse cx="116" cy="96" rx="11" ry="6.5" fill="#EE9AA2" opacity=".8"/>
    </svg>`;
  }

  const estrellaSVG = (llena) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.3 6.1 6.5.3-5.1 4.1 1.8 6.3L12 16l-5.5 3.6 1.8-6.3-5.1-4.1 6.5-.3Z" fill="${llena ? "#E2B04A" : "#EDE4D6"}" stroke="${llena ? "#B88A2A" : "#D8CDBB"}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

  const sobreHTML = (id, extra) => `
    <div class="sobre ${extra || ""}" ${id ? `id="${id}"` : ""} aria-hidden="true">
      <div class="sobre-atras"></div>
      <div class="sobre-carta"><b>Querido Santa:</b><i></i><i></i><i class="corta"></i><span class="sobre-firma"></span></div>
      <div class="sobre-frente"></div>
      <div class="sobre-solapa"></div>
      <div class="sobre-sello"><svg viewBox="0 0 24 24"><path d="m12 4 2.1 4.6 5 .5-3.8 3.4 1.1 4.9L12 14.9l-4.4 2.5 1.1-4.9L4.9 9.1l5-.5Z" fill="currentColor"/></svg></div>
    </div>`;

  /* ---------- Plantilla del wizard ---------- */
  function plantilla() {
    const edades = (CS.edades || ["5 o menos", 6, 7, 8, 9, 10, 11, 12, 13, 14, "15 o más"]).map((n) =>
      `<label class="edad${typeof n === "number" ? "" : " edad--ancha"}"><input type="radio" name="cs-edad" value="${esc(String(n))}"><span>${esc(String(n))}</span></label>`).join("");
    const deseos = OPCIONES.map((p) =>
      `<button class="deseo" type="button" data-id="${esc(p.id)}" aria-pressed="false">
        <img src="${esc(p.imagenes[0])}" alt="" width="800" height="800" loading="lazy" decoding="async" referrerpolicy="no-referrer">
        <span class="deseo-nombre">${esc(p.nombre)}</span>
        <span class="deseo-sticker" aria-hidden="true"></span>
      </button>`).join("");
    const zonas = (CS.zonas || []).map((z) => `<option>${esc(z)}</option>`).join("");
    const presupuestos = (CS.presupuestos || []).map((z) => `<option>${esc(z)}</option>`).join("");

    return `
<dialog class="carta" id="carta" aria-labelledby="cs-titulo-0">
  <div class="carta-marco" id="cs-marco" data-modo="nino">
    <header class="cs-cabeza">
      <button class="redondo cs-atras" id="cs-atras" type="button" aria-label="Atrás"><svg class="ico" aria-hidden="true"><use href="#i-izq"/></svg></button>
      <div class="cs-avance">
        <div class="cs-progreso" id="cs-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="6" aria-valuenow="1" aria-label="Avance de la carta"><span></span></div>
        <p class="cs-paso-txt" id="cs-paso-txt" aria-live="polite">Paso 1 de 6</p>
      </div>
      <button class="redondo cs-cerrar" id="cs-cerrar" type="button" aria-label="Cerrar la carta a Santa"><svg class="ico" aria-hidden="true"><use href="#i-cerrar"/></svg></button>
    </header>

    <div class="cs-cuerpo" id="cs-cuerpo">

      <!-- 0. Nombre y edad -->
      <section class="cs-paso" data-paso="0">
        <svg class="cs-sobre-ico" aria-hidden="true"><use href="#i-sobre"/></svg>
        <h2 class="cs-titulo" id="cs-titulo-0" tabindex="-1">¡Hola! ¿Cómo te llamas?</h2>
        <label class="cs-nombre"><span class="sr">Tu nombre o apodo</span>
          <input id="cs-nombre" type="text" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Tu nombre o apodo">
        </label>
        <p class="cs-ayuda">Solo tu nombre, sin apellidos.</p>
        <h3 class="cs-sub" id="cs-edad-titulo">¿Cuántos años tienes?</h3>
        <div class="edades" role="radiogroup" aria-labelledby="cs-edad-titulo">${edades}</div>
        <p class="cs-error" id="cs-error-0" aria-live="polite"></p>
      </section>

      <!-- 1. ¿Cómo te portaste? -->
      <section class="cs-paso" data-paso="1" hidden>
        <h2 class="cs-titulo" tabindex="-1">¿Cómo te portaste este año?</h2>
        <div class="cara" id="cs-cara">${caraSVG(2)}</div>
        <p class="cs-portada-txt" id="cs-portada-txt">¡Muy bien!</p>
        <input class="cs-slider" id="cs-portada" type="range" min="0" max="4" step="1" value="2" aria-label="¿Cómo te portaste este año?" aria-valuetext="Muy bien">
        <div class="cs-slider-extremos" aria-hidden="true"><span>Más o menos</span><span>Angelito</span></div>
        <div class="cs-estrellas" id="cs-estrellas" aria-hidden="true"></div>
        <p class="cs-ayuda">Mueve la estrella. ¡Santa no se enoja con ninguna respuesta!</p>
      </section>

      <!-- 2. Deseos -->
      <section class="cs-paso" data-paso="2" hidden>
        <h2 class="cs-titulo" tabindex="-1">Elige de ${MIN} a ${MAX} deseos</h2>
        <div class="cs-contador" aria-hidden="true" id="cs-ranuras">${Array.from({ length: MAX }, () => "<i></i>").join("")}</div>
        <p class="cs-contador-txt" id="cs-contador" aria-live="polite"></p>
        <div class="deseos" id="cs-deseos">${deseos}</div>
        <label class="cs-algo"><span>Algo más que quieras <small>(opcional)</small></span>
          <input id="cs-algo" type="text" maxlength="60" autocomplete="off" placeholder="Por ejemplo: un trineo rojo">
        </label>
        <p class="cs-error" id="cs-error-2" aria-live="polite"></p>
      </section>

      <!-- 3. Mensaje y sobre -->
      <section class="cs-paso" data-paso="3" hidden>
        <h2 class="cs-titulo" tabindex="-1">¿Le quieres decir algo a Santa?</h2>
        <p class="cs-ayuda">Es opcional. Santa ya sabe dónde vives, así que no escribas tu dirección ni tu escuela.</p>
        <label class="cs-mensaje"><span class="sr">Tu mensaje para Santa</span>
          <textarea id="cs-mensaje" maxlength="240" rows="4" placeholder="Querido Santa: este año aprendí a…"></textarea>
        </label>
        ${sobreHTML("cs-sobre")}
      </section>

      <!-- 4. Relevo -->
      <section class="cs-paso cs-relevo" data-paso="4" hidden>
        ${sobreHTML("", "cerrada")}
        <h2 class="cs-titulo" tabindex="-1" id="cs-relevo-titulo">¡Tu carta está lista!</h2>
        <p class="cs-relevo-txt">¡Pásale el celular a mamá o papá para enviarla!</p>
      </section>

      <!-- 5. Datos del adulto -->
      <section class="cs-paso" data-paso="5" hidden>
        <h2 class="cs-titulo" tabindex="-1">Hola, ¿quién envía la carta?</h2>
        <p class="cs-ayuda">Solo usamos estos datos para mandarte por WhatsApp la carta y la lista de deseos.</p>
        <div class="cs-form">
          <label class="cs-campo"><span>Tu nombre</span>
            <input id="cs-a-nombre" type="text" maxlength="40" autocomplete="given-name" required>
          </label>
          <label class="cs-campo"><span>Tu WhatsApp <small>(10 dígitos)</small></span>
            <input id="cs-a-wa" type="tel" inputmode="numeric" maxlength="14" autocomplete="tel-national" placeholder="55 1234 5678" required>
          </label>
          <fieldset class="cs-campo cs-pills">
            <legend>Eres su…</legend>
            <label><input type="radio" name="cs-parentesco" value="mama"><span>Mamá</span></label>
            <label><input type="radio" name="cs-parentesco" value="papa"><span>Papá</span></label>
            <label><input type="radio" name="cs-parentesco" value="tutor"><span>Tutor(a)</span></label>
          </fieldset>
          <label class="cs-campo"><span>Punto de entrega <small>(opcional)</small></span>
            <select id="cs-a-zona"><option value="">Elegir después</option>${zonas}</select>
          </label>
          <label class="cs-campo"><span>Presupuesto <small>(opcional)</small></span>
            <select id="cs-a-presupuesto"><option value="">Prefiero no decir</option>${presupuestos}</select>
          </label>
          <!-- Campo trampa para bots: las personas no lo ven -->
          <label class="cs-trampa" aria-hidden="true">Sitio web<input id="cs-web" type="text" tabindex="-1" autocomplete="off"></label>
        </div>
        <p class="cs-error" id="cs-error-5" aria-live="polite"></p>
      </section>

      <!-- 6. Consentimientos y envío -->
      <section class="cs-paso" data-paso="6" hidden>
        <h2 class="cs-titulo" tabindex="-1">Revisa y envía</h2>
        <div class="cs-resumen" id="cs-resumen"></div>
        <label class="cs-consent">
          <input type="checkbox" id="cs-ok-carta">
          <span>Quiero recibir por WhatsApp la carta y la lista de deseos, con opciones y precios. <small>(Necesario para enviarla)</small></span>
        </label>
        <label class="cs-consent">
          <input type="checkbox" id="cs-ok-promos">
          <span>Quiero recibir promociones de ${esc(NEGOCIO)} por WhatsApp. <small>(Opcional; puedes darte de baja cuando quieras)</small></span>
        </label>
        <button class="enlace cs-aviso-link" type="button" data-aviso>Aviso de privacidad simplificado</button>
        <p class="cs-nota">Al tocar “Enviar por WhatsApp” se abre tu WhatsApp con el mensaje listo y tú decides si lo mandas. El mensaje a Santa no va en el WhatsApp; lo guardamos sin el nombre de la niña o niño.</p>
        <p class="cs-error" id="cs-error-6" aria-live="polite"></p>
      </section>

      <!-- 7. ¡Enviada! -->
      <section class="cs-paso cs-exito" data-paso="7" hidden>
        <div class="cs-chispas" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg"></i>`).join("")}</div>
        <h2 class="cs-titulo" tabindex="-1" id="cs-exito-titulo">¡Santa recibió tu carta!</h2>
        <p class="cs-ayuda">Guárdala para que no se te olvide lo que pediste.</p>
        <figure class="cs-carta-img">
          <div class="cs-carta-cargando" id="cs-carta-cargando">Preparando tu carta…</div>
          <img id="cs-carta-img" alt="" hidden>
        </figure>
        <div class="cs-exito-ctas">
          <a class="btn" id="cs-descargar" href="#" download="carta-a-santa.png" aria-disabled="true">Descargar mi carta</a>
          <button class="btn btn--linea" id="cs-compartir" type="button" hidden>Compartir</button>
        </div>
        <p class="cs-ayuda cs-guardar-tip">Si no se descarga, mantén presionada la imagen para guardarla.</p>
        <div class="cs-exito-pie">
          <button class="enlace" id="cs-otra" type="button">Escribir otra carta</button>
          <a class="enlace" id="cs-reabrir" href="#" target="_blank" rel="noopener">¿No se abrió WhatsApp? Ábrelo aquí</a>
        </div>
      </section>
    </div>

    <footer class="cs-pie" id="cs-pie">
      <button class="btn cs-siguiente" id="cs-siguiente" type="button">¡Siguiente!</button>
      <a class="btn cs-siguiente" id="cs-enviar" href="#" target="_blank" rel="noopener" hidden>
        <svg class="ico" aria-hidden="true"><use href="#i-chat"/></svg>Enviar por WhatsApp
      </a>
    </footer>
  </div>
</dialog>

<dialog class="aviso" id="cs-aviso" aria-labelledby="cs-aviso-titulo">
  <div class="aviso-caja">
    <button class="redondo aviso-cerrar" type="button" id="cs-aviso-cerrar" aria-label="Cerrar aviso de privacidad"><svg class="ico" aria-hidden="true"><use href="#i-cerrar"/></svg></button>
    ${avisoHTML()}
  </div>
</dialog>`;
  }

  /** Aviso de privacidad simplificado (LFPDPPP 2025, art. 16: fracciones I a IV del art. 15 + dónde ver el integral). */
  function avisoHTML() {
    const P = CFG.privacidad || {};
    const C = CFG.contacto || {};
    const tel = String(C.telefono || "").replace(/\D/g, "");
    const telTxt = tel.length === 10 ? `${tel.slice(0, 2)} ${tel.slice(2, 6)} ${tel.slice(6)}` : tel;
    const integral = P.avisoIntegralUrl
      ? `Consulta el aviso de privacidad integral en <a href="${esc(P.avisoIntegralUrl)}" target="_blank" rel="noopener">${esc(P.avisoIntegralUrl)}</a>.`
      : `Pide el aviso de privacidad integral por WhatsApp al ${esc(telTxt)} o en ${esc(P.correo || "")}.`;
    return `
    <h2 id="cs-aviso-titulo">Aviso de privacidad simplificado</h2>
    <p class="aviso-sub">Carta a Santa de ${esc(NEGOCIO)}</p>
    <h3>Quién es responsable</h3>
    <p>${esc(P.responsable || NEGOCIO)}, con domicilio en ${esc(P.domicilio || "")}, es responsable del tratamiento de tus datos personales.</p>
    <h3>Qué datos usamos</h3>
    <p>De la persona adulta: nombre, WhatsApp, parentesco y, si los das, punto de entrega y presupuesto. De la niña o niño: su nombre de pila, su edad, su lista de deseos y, si lo escribe, su mensaje a Santa. Su nombre solo va en el mensaje de WhatsApp que tú envías; no lo guardamos en nuestros registros. No pedimos apellidos, dirección, escuela ni fotos, y no tratamos datos personales sensibles. Guardamos el mensaje a Santa junto con la carta, sin su nombre, para conocer mejor qué les gusta a los peques.</p>
    <h3>Para qué los usamos</h3>
    <p><strong>Con tu consentimiento (primera casilla):</strong> mandarte por WhatsApp la carta y la lista de deseos con opciones y precios, y ayudarte con tu pedido.</p>
    <p><strong>Solo si marcas la segunda casilla:</strong> enviarte promociones. Es opcional y no afecta tu pedido.</p>    <h3>Cómo limitar su uso o borrarlos</h3>
    <p>Escribe “BORRAR CARTA” por WhatsApp o a ${esc(P.correo || "")} y borramos la carta y tus datos. Escribe “BAJA” para dejar de recibir promociones. Por el mismo medio puedes ejercer tus derechos de acceso, rectificación, cancelación y oposición. ${esc(CS.conservacion || "")}</p>
    <h3>Aviso integral</h3>
    <p>${integral}</p>
    <p class="aviso-nota">Tratamos los datos de niñas y niños solo con el consentimiento de su mamá, papá o tutor(a).</p>`;
  }

  /* ---------- Montaje ---------- */
  document.body.insertAdjacentHTML("beforeend", plantilla());
  const dlg = $("#carta");
  const marco = $("#cs-marco");
  const pasos = $$(".cs-paso", dlg);
  const btnSig = $("#cs-siguiente");
  const btnEnviar = $("#cs-enviar");
  const aviso = $("#cs-aviso");
  let focoPrevio = null;

  /* ---------- Navegación entre pasos ---------- */
  function ir(n) {
    E.paso = n;
    pasos.forEach((s, i) => { s.hidden = i !== n; });
    marco.dataset.modo = MODO[n];

    const valor = [1, 2, 3, 4, 4, 5, 6, 6][n];
    const txt = n <= 3 ? `Paso ${n + 1} de 6` : n === 4 ? "¡Carta lista!" : n <= 6 ? `Paso ${n} de 6` : "¡Carta enviada!";
    const barra = $("#cs-progreso");
    barra.setAttribute("aria-valuenow", String(valor));
    barra.setAttribute("aria-valuetext", txt);
    barra.firstElementChild.style.width = `${(n === 7 ? 6 : valor) / 6 * 100}%`;
    $("#cs-paso-txt").textContent = txt;

    $("#cs-atras").style.visibility = n === 7 ? "hidden" : ""; // conserva su lugar en la cabecera
    $("#cs-atras").setAttribute("aria-label", n === 0 ? "Salir" : "Atrás");
    $("#cs-pie").hidden = n === 7;
    btnSig.hidden = n === 6;
    btnEnviar.hidden = n !== 6;
    btnSig.disabled = false;
    btnSig.innerHTML = ["¡Siguiente!", "¡Siguiente!", "¡Siguiente!",
      '<svg class="ico" aria-hidden="true"><use href="#i-sobre"/></svg>Cerrar mi carta',
      "Soy mamá, papá o tutor(a)", "Continuar", "", ""][n];

    if (n === 4) $("#cs-relevo-titulo").textContent = `¡Tu carta está lista, ${E.nombre}!`;
    if (n === 6) { pintarResumen(); actualizarEnlace(); }
    if (n === 7) { $("#cs-exito-titulo").textContent = `¡Santa recibió tu carta, ${E.nombre}!`; generarCarta(); }

    $("#cs-cuerpo").scrollTop = 0;
    const titulo = $(".cs-titulo", pasos[n]);
    if (titulo) titulo.focus({ preventScroll: true });
  }

  function error(n, msg) { const el = $(`#cs-error-${n}`); if (el) el.textContent = msg || ""; }

  /** "8" → "8 años" · "5 o menos" → "5 años o menos" · "15 o más" → "15 años o más" */
  const edadTexto = (v) => typeof v === "number" ? `${v} años` : String(v).replace(/^(\d+)\s*/, "$1 años ");

  /* ---------- Paso 0: nombre y edad ---------- */
  const inpNombre = $("#cs-nombre");
  inpNombre.addEventListener("input", () => {
    // Solo letras, espacios, guion y apóstrofo (sin números ni @)
    const limpio = inpNombre.value.replace(/[^\p{L}\s'-]/gu, "").replace(/\s{2,}/g, " ");
    if (limpio !== inpNombre.value) inpNombre.value = limpio;
    E.nombre = limpio.trim().replace(/^\p{L}/u, (c) => c.toUpperCase());
    error(0, "");
  });
  $$('input[name="cs-edad"]', dlg).forEach((r) => r.addEventListener("change", () => { E.edad = /^\d+$/.test(r.value) ? Number(r.value) : r.value; error(0, ""); }));

  function validar0() {
    if (!E.nombre) return "Escribe tu nombre para que Santa sepa de quién es la carta.";
    if (E.nombre.split(/\s+/).length > 2) return "Solo tu nombre o apodo, sin apellidos.";
    if (!E.edad) return "Toca tu edad.";
    return "";
  }

  /* ---------- Paso 1: ¿cómo te portaste? ---------- */
  const slider = $("#cs-portada");
  function pintarPortada() {
    const n = Number(slider.value);
    E.portada = n;
    $("#cs-cara").innerHTML = caraSVG(n);
    $("#cs-portada-txt").textContent = PORTADA[n];
    slider.setAttribute("aria-valuetext", PORTADA[n].replace(/[¡!]/g, ""));
    $("#cs-estrellas").innerHTML = Array.from({ length: 5 }, (_, i) => estrellaSVG(i <= n)).join("");
  }
  slider.addEventListener("input", pintarPortada);

  /* ---------- Paso 2: deseos con stickers ---------- */
  const gridDeseos = $("#cs-deseos");
  function pintarDeseos() {
    const n = E.deseos.length;
    $$(".deseo", gridDeseos).forEach((b) => {
      const elegido = E.deseos.includes(b.dataset.id);
      b.setAttribute("aria-pressed", String(elegido));
      b.setAttribute("aria-disabled", String(!elegido && n >= MAX));
    });
    $$("#cs-ranuras i").forEach((r, i) => r.classList.toggle("llena", i < n));
    $("#cs-contador").textContent =
      n < MIN ? `Llevas ${n}. ¡Elige al menos ${MIN}!` : n < MAX ? `¡Muy bien! Llevas ${n}. Puedes elegir hasta ${MAX}.` : `¡Ya tienes ${MAX} deseos! Si quieres cambiar uno, quítalo primero.`;
  }
  gridDeseos.addEventListener("click", (e) => {
    const b = e.target.closest(".deseo");
    if (!b) return;
    const id = b.dataset.id;
    const i = E.deseos.indexOf(id);
    if (i > -1) {
      E.deseos.splice(i, 1);
      $(".deseo-sticker", b).innerHTML = "";
    } else {
      if (E.deseos.length >= MAX) { error(2, `Ya elegiste ${MAX}. Quita uno para cambiarlo.`); return; }
      E.deseos.push(id);
      const st = $(".deseo-sticker", b);
      st.style.setProperty("--rot", `${Math.round(Math.random() * 30 - 15)}deg`);
      st.innerHTML = STICKERS[Math.floor(Math.random() * STICKERS.length)];
    }
    error(2, "");
    pintarDeseos();
  });
  $("#cs-algo").addEventListener("input", (e) => { E.algoMas = e.target.value.trim(); });

  /* ---------- Paso 3: mensaje y sobre ---------- */
  $("#cs-mensaje").addEventListener("input", (e) => { E.mensaje = e.target.value.trim(); });

  function sellar() {
    if (E.sellando) return;
    const sobre = $("#cs-sobre");
    $$(".sobre-firma", dlg).forEach((f) => { f.textContent = `De: ${E.nombre}`; });
    if (U.reduceMov) { sobre.classList.add("cerrada"); ir(4); return; }
    E.sellando = true;
    btnSig.disabled = true;
    sobre.scrollIntoView({ block: "center", behavior: "smooth" });
    sobre.classList.add("cerrando");
    setTimeout(() => {
      sobre.classList.remove("cerrando");
      sobre.classList.add("cerrada");
      E.sellando = false;
      ir(4);
    }, 1700);
  }

  /* ---------- Paso 5: datos del adulto (se leen siempre desde E, que se reinicia) ---------- */
  $("#cs-a-nombre").addEventListener("input", (e) => { E.adulto.nombre = e.target.value.trim(); error(5, ""); actualizarEnlace(); });
  $("#cs-a-wa").addEventListener("input", (e) => {
    const d = e.target.value.replace(/\D/g, "").slice(-10);
    E.adulto.whatsapp = d;
    error(5, "");
    actualizarEnlace();
  });
  $$('input[name="cs-parentesco"]', dlg).forEach((r) => r.addEventListener("change", () => { E.adulto.parentesco = r.value; error(5, ""); actualizarEnlace(); }));
  $("#cs-a-zona").addEventListener("change", (e) => { E.adulto.zona = e.target.value; actualizarEnlace(); });
  $("#cs-a-presupuesto").addEventListener("change", (e) => { E.adulto.presupuesto = e.target.value; actualizarEnlace(); });

  function validar5() {
    if (!E.adulto.nombre) return "Escribe tu nombre.";
    if (E.adulto.whatsapp.length !== 10) return "Escribe tu WhatsApp a 10 dígitos.";
    if (!E.adulto.parentesco) return "Elige si eres su mamá, papá o tutor(a).";
    return "";
  }

  /* ---------- Paso 6: consentimientos, resumen y envío ---------- */
  $("#cs-ok-carta").addEventListener("change", (e) => { E.okCarta = e.target.checked; error(6, ""); });
  $("#cs-ok-promos").addEventListener("change", (e) => { E.okPromos = e.target.checked; });

  const nombreDe = (id) => (CATALOGO.find((p) => p.id === id) || {}).nombre || id;

  function pintarResumen() {
    $("#cs-resumen").innerHTML = `
      <p><strong>Carta de ${esc(E.nombre)}</strong>, ${esc(edadTexto(E.edad))}</p>
      <ol>${E.deseos.map((id) => `<li>${esc(nombreDe(id))}</li>`).join("")}</ol>
      ${E.algoMas ? `<p>Y también: ${esc(E.algoMas)}</p>` : ""}`;
  }

  /** Mensaje de WhatsApp: nombre de la niña o niño y su lista. Sin precios, por si está mirando la pantalla. */
  function mensajeWhatsApp() {
    const a = E.adulto;
    const lineas = [
      `¡Hola ${NEGOCIO}! 🎅 Les mando la carta a Santa de ${E.nombre} (${edadTexto(E.edad)}).`,
      "Sus deseos:",
      ...E.deseos.map((id, i) => `${i + 1}. ${nombreDe(id)}`),
    ];
    if (E.algoMas) lineas.push(`Y también: ${E.algoMas}`);
    lineas.push("");
    if (a.nombre && a.parentesco) lineas.push(`Soy su ${PARENTESCO[a.parentesco]}, ${a.nombre}.`);
    const extra = [a.zona && `Entrega en: ${a.zona}`, a.presupuesto && `Presupuesto: ${a.presupuesto}`].filter(Boolean);
    if (extra.length) lineas.push(`${extra.join(". ")}.`);
    lineas.push("¿Me mandan la lista con opciones y precios?");
    return lineas.join("\n");
  }

  function actualizarEnlace() {
    const url = U.waLink(mensajeWhatsApp());
    btnEnviar.href = url;
    $("#cs-reabrir").href = url;
  }

  /** Lo que se guarda en la hoja Cartas. El nombre del niño NO se guarda: solo viaja en el WhatsApp. */
  function armarRegistro() {
    const a = E.adulto;
    return {
      id: `carta-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      fecha: new Date().toISOString(),
      nino: { edad: E.edad },
      deseos: E.deseos.map((id) => ({ id, nombre: nombreDe(id) })),
      algoMas: E.algoMas,
      mensaje: E.mensaje, // mensaje a Santa (se guarda sin el nombre)
      adulto: { nombre: a.nombre, whatsapp: `52${a.whatsapp}`, parentesco: PARENTESCO[a.parentesco], zona: a.zona, presupuesto: a.presupuesto },
      consentimientos: { cartaPorWhatsApp: E.okCarta, promociones: E.okPromos, aviso: "simplificado-2026-12" },
    };
  }

  /**
   * PLACEHOLDER: guarda la carta en Google Sheets o en tu API.
   * Pon la URL en config.js → cartaSanta.endpoint (ver README para el
   * Apps Script). Se usa "no-cors" + text/plain para que Apps Script la
   * acepte sin configuración extra. No bloquea la apertura de WhatsApp.
   */
  function guardarCarta(registro) {
    if (!CS.endpoint) {
      console.info("[Carta a Santa] Sin endpoint configurado. Registro listo para guardar:", registro);
      return Promise.resolve(false);
    }
    return fetch(CS.endpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(registro),
      keepalive: true,
    }).then(() => true).catch((err) => {
      console.warn("[Carta a Santa] No se pudo guardar el registro:", err);
      return false;
    });
  }

  btnEnviar.addEventListener("click", (e) => {
    if (!E.okCarta) {
      e.preventDefault();
      error(6, "Marca la primera casilla para poder enviarte la carta por WhatsApp.");
      $("#cs-ok-carta").focus();
      return;
    }
    actualizarEnlace();
    if ($("#cs-web").value) { e.preventDefault(); return; } // bot
    guardarCarta(armarRegistro());
    E.enviado = true;
    // El enlace abre WhatsApp en otra pestaña o en la app; aquí pasamos al festejo
    setTimeout(() => ir(7), 60);
  });

  /* ---------- Paso 7: carta en imagen (sin precios) ---------- */
  function cargarImg(src) {
    return new Promise((ok) => {
      const img = new Image();
      img.decoding = "async";
      // Fotos de otro sitio (Drive): se piden con CORS para que la carta se pueda descargar.
      // Si el sitio no lo permite, la carta sale sin esa foto en vez de fallar.
      if (/^https?:/.test(src) && !src.startsWith(location.origin)) img.crossOrigin = "anonymous";
      img.onload = () => ok(img);
      img.onerror = () => ok(null);
      img.src = src;
      setTimeout(() => ok(null), 4000);
    });
  }

  function envolver(ctx, texto, ancho, maxLineas) {
    const palabras = String(texto).split(/\s+/);
    const lineas = [];
    let linea = "";
    for (const p of palabras) {
      const prueba = linea ? `${linea} ${p}` : p;
      if (ctx.measureText(prueba).width > ancho && linea) { lineas.push(linea); linea = p; } else linea = prueba;
    }
    if (linea) lineas.push(linea);
    if (lineas.length > maxLineas) {
      const cortadas = lineas.slice(0, maxLineas);
      let ult = cortadas[maxLineas - 1];
      while (ctx.measureText(`${ult}…`).width > ancho && ult.length) ult = ult.slice(0, -1);
      cortadas[maxLineas - 1] = `${ult.trim()}…`;
      return cortadas;
    }
    return lineas;
  }

  function rect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function estrella(ctx, cx, cy, R, relleno, borde) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? R * 0.46 : R;
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    ctx.closePath();
    ctx.fillStyle = relleno;
    ctx.fill();
    if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = 2; ctx.stroke(); }
  }

  async function dibujarCarta(conFotos) {
    const W = 1080, H = 1350;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const FD = '"Unbounded", "Arial Rounded MT Bold", sans-serif';
    const FT = '"Onest", system-ui, sans-serif';
    const PINO = "#18402F", ROJO = "#B0142C", TINTA = "#1F2A24", SUAVE = "#56625B", ORO = "#C9A24E";

    // Borde de correo aéreo
    x.save();
    x.translate(W / 2, H / 2);
    x.rotate(-Math.PI / 4);
    const L = Math.hypot(W, H);
    const colores = [ROJO, "#FFFFFF", PINO, "#FFFFFF"];
    for (let i = -L, k = 0; i < L; i += 34, k++) { x.fillStyle = colores[k % 4]; x.fillRect(i, -L, 34, 2 * L); }
    x.restore();

    // Papel
    rect(x, 36, 36, W - 72, H - 72, 20);
    x.fillStyle = "#FBF8F3";
    x.fill();

    // Sello del Polo Norte
    x.save();
    x.translate(W - 190, 180);
    x.rotate(-0.2);
    x.globalAlpha = 0.85;
    x.strokeStyle = ROJO;
    x.lineWidth = 5;
    x.beginPath(); x.arc(0, 0, 92, 0, Math.PI * 2); x.stroke();
    x.setLineDash([6, 7]); x.lineWidth = 3;
    x.beginPath(); x.arc(0, 0, 78, 0, Math.PI * 2); x.stroke();
    x.setLineDash([]);
    x.fillStyle = ROJO;
    x.textAlign = "center";
    x.font = `700 20px ${FD}`; x.fillText("POLO NORTE", 0, -14);
    x.font = `600 20px ${FT}`; x.fillText("Recibida", 0, 16);
    x.font = `600 20px ${FD}`; x.fillText(String(new Date().getFullYear()), 0, 46);
    x.restore();
    x.textAlign = "left";

    const X0 = 100;
    let y = 196;
    x.fillStyle = PINO;
    x.font = `700 66px ${FD}`;
    x.fillText("Querido Santa:", X0, y);

    y += 82;
    x.fillStyle = TINTA;
    x.font = `500 40px ${FT}`;
    const presentacion = typeof E.edad === "number" ? `Me llamo ${E.nombre} y tengo ${E.edad} años.` : `Me llamo ${E.nombre}.`;
    for (const l of envolver(x, presentacion, 860, 2)) { x.fillText(l, X0, y); y += 52; }

    y += 6;
    x.font = `500 36px ${FT}`;
    x.fillText("Este año me porté:", X0, y);
    const anchoTxt = x.measureText("Este año me porté:").width;
    for (let i = 0; i < 5; i++) estrella(x, X0 + anchoTxt + 44 + i * 46, y - 12, 19, i <= E.portada ? "#E2B04A" : "#EDE4D6", i <= E.portada ? "#B88A2A" : "#D8CDBB");
    x.font = `700 36px ${FT}`;
    x.fillStyle = TINTA;
    x.fillText(PORTADA[E.portada].replace(/[¡!]/g, ""), X0 + anchoTxt + 44 + 5 * 46, y);

    y += 86;
    x.fillStyle = ROJO;
    x.font = `600 42px ${FD}`;
    x.fillText("Te pido:", X0, y);
    y += 26;

    const fotos = conFotos ? await Promise.all(E.deseos.map((id) => {
      const p = CATALOGO.find((q) => q.id === id);
      return p ? cargarImg(p.imagenes[0]) : Promise.resolve(null);
    })) : [];

    E.deseos.forEach((id, i) => {
      const T = 92;
      const img = fotos[i];
      x.save();
      rect(x, X0, y, T, T, 18);
      x.fillStyle = "#F3EBDF";
      x.fill();
      if (img) { x.clip(); x.drawImage(img, X0, y, T, T); }
      x.restore();
      x.fillStyle = TINTA;
      x.font = `700 32px ${FT}`;
      const ls = envolver(x, nombreDe(id), 820, 2);
      const yTxt = y + T / 2 + 11 - (ls.length - 1) * 19;
      ls.forEach((l, k) => x.fillText(l, X0 + T + 28, yTxt + k * 38));
      y += T + 18;
    });

    if (E.algoMas) {
      y += 18;
      x.fillStyle = TINTA;
      x.font = `500 32px ${FT}`;
      for (const l of envolver(x, `Y también: ${E.algoMas}`, 880, 2)) { y += 40; x.fillText(l, X0, y); }
    }

    // Mensaje (solo en la imagen; nunca se envía)
    const limiteFirma = H - 250;
    if (E.mensaje && y + 90 < limiteFirma) {
      y += 34;
      x.font = `400 32px ${FT}`;
      const maxL = Math.max(1, Math.min(4, Math.floor((limiteFirma - y - 10) / 42)));
      const ls = envolver(x, E.mensaje, 840, maxL);
      x.fillStyle = ORO;
      x.font = `700 80px ${FD}`;
      x.fillText("“", X0 - 6, y + 50);
      x.fillStyle = TINTA;
      x.font = `400 32px ${FT}`;
      ls.forEach((l) => { y += 42; x.fillText(l, X0 + 46, y); });
    }

    // Firma
    x.fillStyle = SUAVE;
    x.font = `500 34px ${FT}`;
    x.fillText("Con cariño,", X0, H - 196);
    x.fillStyle = PINO;
    x.font = `700 54px ${FD}`;
    x.fillText(E.nombre, X0, H - 128);
    estrella(x, X0 + x.measureText(E.nombre).width + 40, H - 148, 18, "#E2B04A", "#B88A2A");

    x.fillStyle = SUAVE;
    x.font = `500 22px ${FT}`;
    x.textAlign = "right";
    x.fillText(`Buzón de Santa de ${NEGOCIO}`, W - 100, H - 78);

    return new Promise((ok, mal) => {
      try { cv.toBlob((b) => (b ? ok(b) : mal(new Error("sin imagen"))), "image/png"); } catch (err) { mal(err); }
    });
  }

  async function generarCarta() {
    const img = $("#cs-carta-img");
    const descargar = $("#cs-descargar");
    const compartir = $("#cs-compartir");
    img.hidden = true;
    $("#cs-carta-cargando").hidden = false;
    descargar.setAttribute("aria-disabled", "true");
    try {
      await Promise.all(["700 66px Unbounded", "600 42px Unbounded", "500 36px Onest", "700 32px Onest"].map((f) => document.fonts.load(f)));
    } catch (err) { /* se usan fuentes del sistema */ }

    let blob;
    try { blob = await dibujarCarta(true); } catch (err) { blob = await dibujarCarta(false).catch(() => null); } // si una foto "ensucia" el canvas, se dibuja sin fotos
    if (!blob) { $("#cs-carta-cargando").textContent = "No pudimos dibujar la carta en este navegador."; return; }

    if (cartaURL) URL.revokeObjectURL(cartaURL);
    cartaURL = URL.createObjectURL(blob);
    const archivo = `carta-a-santa-${E.nombre.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-") || "peque"}.png`;
    img.src = cartaURL;
    img.alt = `Carta a Santa de ${E.nombre}, con sus ${E.deseos.length} deseos`;
    img.hidden = false;
    $("#cs-carta-cargando").hidden = true;
    descargar.href = cartaURL;
    descargar.download = archivo;
    descargar.removeAttribute("aria-disabled");

    const file = new File([blob], archivo, { type: "image/png" });
    compartir.hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    compartir.onclick = () => navigator.share({ files: [file], title: "Mi carta a Santa" }).catch(() => {});
  }

  /* ---------- Reinicio ---------- */
  function reiniciar() {
    E = nuevoEstado();
    $$("input[type=text], input[type=tel], textarea", dlg).forEach((i) => { i.value = ""; });
    $$("input[type=radio], input[type=checkbox]", dlg).forEach((i) => { i.checked = false; });
    $$("select", dlg).forEach((s) => { s.selectedIndex = 0; });
    $$(".deseo-sticker", dlg).forEach((s) => { s.innerHTML = ""; });
    $$(".sobre", dlg).forEach((s) => s.classList.remove("cerrando"));
    $("#cs-sobre").classList.remove("cerrada");
    $$("[id^=cs-error-]", dlg).forEach((el) => { el.textContent = ""; });
    slider.value = "2";
    pintarPortada();
    pintarDeseos();
    if (cartaURL) { URL.revokeObjectURL(cartaURL); cartaURL = null; }
  }

  /* ---------- Botones generales ---------- */
  btnSig.addEventListener("click", () => {
    const n = E.paso;
    if (n === 0) { const m = validar0(); if (m) return error(0, m); }
    if (n === 2 && E.deseos.length < MIN) return error(2, `Elige al menos ${MIN} deseos. Llevas ${E.deseos.length}.`);
    if (n === 3) return sellar();
    if (n === 5) { const m = validar5(); if (m) return error(5, m); }
    ir(n + 1);
  });

  $("#cs-atras").addEventListener("click", () => {
    if (E.sellando) return;
    if (E.paso === 0) return cerrar();
    if (E.paso === 4) $("#cs-sobre").classList.remove("cerrada"); // al regresar, el sobre se vuelve a abrir
    ir(E.paso - 1);
  });

  $("#cs-otra").addEventListener("click", () => { reiniciar(); ir(0); });
  $("#cs-cerrar").addEventListener("click", () => cerrar());

  // Enter en los campos de texto avanza (excepto en el mensaje)
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input[type=text], input[type=tel]")) {
      e.preventDefault();
      btnSig.click();
    }
  });

  /* ---------- Abrir y cerrar ---------- */
  function abrir() {
    focoPrevio = document.activeElement;
    if (!dlg.open) dlg.showModal();
    document.body.classList.add("sin-scroll");
    try { history.replaceState(null, "", "#carta-santa"); } catch (err) { /* ok */ }
    ir(E.paso === 7 ? 7 : E.paso);
  }

  function cerrar() { if (dlg.open) dlg.close(); }

  dlg.addEventListener("close", () => {
    document.body.classList.remove("sin-scroll");
    if (location.hash === "#carta-santa") {
      try { history.replaceState(null, "", location.href.split("#")[0]); } catch (err) { /* ok */ }
    }
    if (E.enviado) reiniciar(); // una carta enviada no se queda en el celular
    if (focoPrevio && focoPrevio.focus) focoPrevio.focus();
  });

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-carta]");
    if (t) { e.preventDefault(); abrir(); return; }
    const av = e.target.closest("[data-aviso]");
    if (av) { e.preventDefault(); if (!aviso.open) aviso.showModal(); }
  });
  $("#cs-aviso-cerrar").addEventListener("click", () => aviso.close());
  aviso.addEventListener("click", (e) => { if (e.target === aviso) aviso.close(); });

  const desdeHash = () => {
    if (location.hash === "#carta-santa") abrir();
    if (location.hash === "#aviso-privacidad" && !aviso.open) aviso.showModal();
  };
  window.addEventListener("hashchange", desdeHash);

  // Estado inicial
  pintarPortada();
  pintarDeseos();
  desdeHash();
  } // fin de iniciar()
})();
