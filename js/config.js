/* =====================================================================
   LUFFY'S WORKSHOP — CONFIGURACIÓN DEL NEGOCIO
   ---------------------------------------------------------------------
   Este es el único archivo que necesitas tocar para tus datos.
   Todo lo marcado con  // EJEMPLO  es de muestra: cámbialo antes de
   publicar. Mientras siga el número o la CLABE de ejemplo, la página
   muestra una franja de "modo demo" para que no se te pase.
   ===================================================================== */
window.LW_CONFIG = {
  negocio: {
    nombre: "Luffy's Workshop",
    ciudad: "CDMX",
    url: "https://luffysworkshop.netlify.app", // dominio final (lo usa el botón de compartir)
  },

  // Catálogo en Google Sheets (pestaña "Catálogo web").
  // Archivo → Compartir → Publicar en la Web → elige "Catálogo web" y
  // "Valores separados por comas (.csv)" → Publicar, y pega aquí la URL.
  // Vacío = se usa la copia de js/productos.js.
  catalogo: {
    csvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQiX4SxJCxpIRuuYYIQDuiS8AckSppUAXUEXku0e_ilQHeg-N2024WSPqE2VtyyFIcqNsrOHJqxUKeA/pub?gid=7001&single=true&output=csv",
    // Carrusel de fotos (pestaña "Carrusel"). Para que funcione, en Publicar en la Web
    // marca también la pestaña "Carrusel". Si no se puede leer, se usa la copia de productos.js.
    carruselCsvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQiX4SxJCxpIRuuYYIQDuiS8AckSppUAXUEXku0e_ilQHeg-N2024WSPqE2VtyyFIcqNsrOHJqxUKeA/pub?gid=7005&single=true&output=csv",
  },

  contacto: {
    telefono: "5591094257", // 10 dígitos, sin espacios
    // Celulares de México en WhatsApp: 521 + 10 dígitos. Con solo "52" algunos iPhone
    // dicen que el número "no está en WhatsApp".
    whatsapp: "5215591094257",
    instagram: "", // usuario sin @ (vacío = no se muestra)
    tiktok: "", // usuario sin @ (vacío = no se muestra)
    horario: "Te respondemos por WhatsApp",
    zonaEntrega: "Tec CCM, Del Valle, Mitikah y Perisur",
  },

  pagos: {
    banco: "Nu México (Nu Bank)",
    titular: "LIZBETH GONZALEZ MENDOZA",
    clabe: "638180000029221466", // 18 dígitos
  },

  temporada: {
    tema: "navidad", // "navidad" | "neutro"  → paleta de colores (ver :root en styles.css)
    decoracion: true, // false = sin nieve, moños, listones ni adornos navideños
    nieveInicial: true, // nieve encendida por defecto (cada visitante puede apagarla)
    // Fecha y hora REAL de cierre de pedidos para entregar antes de Navidad (hora de CDMX).
    fechaLimite: "2026-12-20T23:59:00-06:00", // EJEMPLO
    entregaAntesDe: "24 de diciembre",
  },

  inventario: {
    umbralPocas: 5, // con este stock o menos, la tarjeta dice "Quedan X" en ámbar
  },

  // Rangos de la guía "¿Cuánto quieres gastar?" (en pesos)
  rangosPrecio: { bajo: 200, alto: 400 },

  envoltura: {
    disponible: true,
    costo: 0, // 0 = gratis. Si algún día cobras, pon aquí el precio por regalo
  },

  mayoreo: {
    minimoPiezas: 10, // EJEMPLO
  },

  entregas: {
    // Solo entregamos en estos puntos (no hay envío a domicilio)
    puntos: [
      { lugar: "Tec de Monterrey, Campus Ciudad de México", detalle: "Tlalpan" },
      { lugar: "Zona Del Valle", detalle: "Por NC School" },
      { lugar: "Mitikah", detalle: "Centro comercial, Coyoacán" },
      { lugar: "Perisur", detalle: "Centro comercial, Coyoacán" },
    ],
    costo: "Gratis",
    horario: "El día y la hora los acordamos contigo por WhatsApp",
    tiempo: "Te entregamos en cuanto acordemos día y hora, después de tu pago"
  },

  // Datos para el aviso de privacidad (LFPDPPP 2025, arts. 15 y 16)
  privacidad: {
    responsable: "Nombre Apellido Apellido, operando como Luffy's Workshop", // EJEMPLO: tu nombre o razón social
    domicilio: "Calle, número, colonia, alcaldía, C.P., Ciudad de México", // EJEMPLO: domicilio para notificaciones
    correo: "privacidad@tu-dominio.com", // EJEMPLO
    avisoIntegralUrl: "", // URL de tu aviso integral (si está vacío se ofrece pedirlo por WhatsApp)
  },

  // ---- Carta a Santa (buzón secreto) ----
  cartaSanta: {
    activa: true, // false = desaparecen el banner, el enlace del menú y el wizard
    // Dónde se guarda cada carta. Pega aquí la URL de tu Google Apps Script
    // (ver README) o de tu API. Vacío = no se guarda nada, solo se abre WhatsApp.
    endpoint: "https://script.google.com/macros/s/AKfycbzzSE_5t2e_4BMkOiTPzCkL-FkMjEJ6siEhwHzAJpFOJ0uJhyBA8TObvgS1CqVktE-m-A/exec",
    minDeseos: 3,
    maxDeseos: 5,
    // Edades que se pueden elegir. Los textos del principio y del final agrupan a los más chicos y a los más grandes.
    edades: ["5 o menos", 6, 7, 8, 9, 10, 11, 12, 13, 14, "15 o más"],
    // Punto de entrega que prefiere el adulto (los mismos de "entregas")
    zonas: ["Tec CCM", "Zona Del Valle (NC School)", "Mitikah", "Perisur"],
    presupuestos: ["Menos de $300", "De $300 a $600", "De $600 a $1,000", "Más de $1,000"],
    // Cuándo borras las cartas (aparece en el aviso de privacidad)
    conservacion: "Borramos las cartas al terminar la temporada, a más tardar el 31 de enero de 2027.", // EJEMPLO
  },

  politicaCambios: [
    // EJEMPLO: ajusta los días y condiciones a tu política real
    "Cambios dentro de los 7 días después de la entrega, con tu conversación de WhatsApp como comprobante.",
    "El producto debe estar sin uso y en su empaque original.",
    "Si algo llega dañado, avísanos el mismo día con una foto y lo resolvemos contigo.",
    "No hay devoluciones de dinero; el cambio puede ser por otro producto o saldo a favor.",
  ],
};
