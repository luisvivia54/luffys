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
  },

  contacto: {
    telefono: "5500000000", // EJEMPLO: 10 dígitos, sin espacios
    whatsapp: "525500000000", // EJEMPLO: 52 + 10 dígitos, sin "+" ni espacios
    instagram: "luffysworkshop", // EJEMPLO: usuario sin @
    tiktok: "luffysworkshop", // EJEMPLO: usuario sin @
    horario: "Lunes a sábado, de 10:00 a 19:00", // EJEMPLO
    zonaEntrega: "Toda la CDMX y parte del Edomex", // EJEMPLO
  },

  pagos: {
    banco: "Banco de ejemplo", // EJEMPLO
    titular: "Nombre Apellido Apellido", // EJEMPLO
    clabe: "000000000000000000", // EJEMPLO: 18 dígitos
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
    puntos: [
      // EJEMPLO: tus puntos de entrega reales
      { lugar: "Metro Hidalgo", detalle: "Salida Av. Hidalgo, frente a la Alameda" },
      { lugar: "Metro Coyoacán", detalle: "Salida poniente, junto a la taquilla" },
      { lugar: "Metro Polanco", detalle: "Salida Horacio" },
    ],
    zonas: [
      // EJEMPLO: zonas y costos de envío
      { zona: "En punto de entrega", costo: "Gratis" },
      { zona: "Envío dentro de CDMX", costo: "$90 a $140" },
      { zona: "Área metropolitana (Edomex)", costo: "Se cotiza" },
    ],
    horario: "Entregas de lunes a sábado, de 11:00 a 18:00", // EJEMPLO
    tiempo: "Entregamos de 1 a 3 días después de tu pago", // EJEMPLO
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
    endpoint: "",
    minDeseos: 3,
    maxDeseos: 5,
    edades: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    zonas: [
      "Álvaro Obregón", "Azcapotzalco", "Benito Juárez", "Coyoacán", "Cuajimalpa", "Cuauhtémoc",
      "Gustavo A. Madero", "Iztacalco", "Iztapalapa", "Magdalena Contreras", "Miguel Hidalgo",
      "Milpa Alta", "Tláhuac", "Tlalpan", "Venustiano Carranza", "Xochimilco", "Estado de México", "Otra",
    ],
    presupuestos: ["Menos de $300", "De $300 a $600", "De $600 a $1,000", "Más de $1,000"],
    // Cuándo borras las cartas (aparece en el aviso de privacidad)
    conservacion: "Borramos las cartas al terminar la temporada, a más tardar el 31 de enero de 2027.", // EJEMPLO
  },

  // Reseñas REALES de clientes. Mientras esté vacío se muestra la plantilla.
  // Formato: { nombre: "Ana G.", texto: "...", foto: "img/clientes/ana.webp", producto: "Termo Nieve" }
  resenas: [],

  politicaCambios: [
    // EJEMPLO: ajusta los días y condiciones a tu política real
    "Cambios dentro de los 7 días después de la entrega, con tu conversación de WhatsApp como comprobante.",
    "El producto debe estar sin uso y en su empaque original.",
    "Si algo llega dañado, avísanos el mismo día con una foto y lo resolvemos contigo.",
    "No hay devoluciones de dinero; el cambio puede ser por otro producto o saldo a favor.",
  ],
};
