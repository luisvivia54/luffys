/* =====================================================================
   LUFFY'S WORKSHOP — CATEGORÍAS Y COPIA DE RESPALDO DEL CATÁLOGO
   ---------------------------------------------------------------------
   El catálogo real vive en tu Google Sheet, pestaña "Catálogo web".
   La página lo lee al cargar (config.js → catalogo.csvUrl). Si no hay
   internet, la URL está vacía o Google tarda, se usa esta copia.
   Para actualizar la copia: descarga la pestaña como CSV y pega las
   filas aquí, o pídeselo a Claude. Columnas, en orden:

   id · publicar · en carta · nombre · categoria · precio · stock ·
   variantes · descripcion · medidas · para quien · imagenes ·
   destacado · nuevo · mas vendido · nombre corto · es kit · incluye

   - publicar: TRUE para que aparezca en la tienda (también necesita precio).
   - en carta: TRUE para que salga en la Carta a Santa (sin precio).
   - stock vacío = 0 = Agotado. variantes, para quien, imagenes e
     incluye van separados por coma.
   - imagenes: rutas como img/productos/owala-rosa.webp. Vacío = se usa
     la ilustración de su categoría.
   ===================================================================== */

window.LW_CATEGORIAS = [
  { id: "calendarios", nombre: "Calendarios de adviento", imagen: "img/categorias/calendarios.svg", frase: "Una sorpresa por día" },
  { id: "squishies", nombre: "Squishies", imagen: "img/categorias/squishies.svg", frase: "Para apachurrar sin culpa" },
  { id: "belleza", nombre: "Belleza y accesorios", imagen: "img/categorias/belleza.svg", frase: "Brillos, aretes y apapachos" },
  { id: "termos", nombre: "Termos y tazas", imagen: "img/categorias/termos.svg", frase: "Calientito toda la jornada" },
  { id: "regalitos", nombre: "Más regalitos", imagen: "img/categorias/regalitos.svg", frase: "Detalles que sí se usan" },
];

// "kits" es categoría de filtro, pero no tiene tarjeta en la portada
window.LW_CATEGORIA_KITS = { id: "kits", nombre: "Kits y combos" };

window.LW_PARA_QUIEN = {
  intercambio: "Para intercambio",
  pareja: "Para tu pareja",
  amigos: "Para amigos",
  oficina: "Para la oficina",
};

// Copia de la pestaña "Catálogo web" (4 de diciembre de 2026). La primera fila son los encabezados.
window.LW_CATALOGO_RESPALDO = [
  ["id", "publicar", "en carta", "nombre", "categoria", "precio", "stock", "variantes", "descripcion", "medidas", "para quien", "imagenes", "destacado", "nuevo", "mas vendido", "nombre corto", "es kit", "incluye"],
  ["cal-12", "TRUE", "TRUE", "Calendario de adviento 12 días", "calendarios", "1100", "2", "", "Doce sorpresas: eye pads, Butter wax, NYX Click, esponja para maquillaje, calcetas, Summer Fridays, squishy, crema de manos, aretes, squishy de pan, pinza y brazalete.", "12 productos", "pareja, amigos", "", "TRUE", "FALSE", "FALSE", "Calendario 12 días", "FALSE", ""],
  ["cal-6", "TRUE", "TRUE", "Calendario de adviento 6 días", "calendarios", "650", "6", "", "Sorpresas de belleza y squishies: aretes, eye pad, esponja, Summer Fridays, NYX Plump y squishies.", "", "pareja, amigos", "", "TRUE", "FALSE", "FALSE", "Calendario 6 días", "FALSE", ""],
  ["cal-squishies", "TRUE", "TRUE", "Calendario de adviento de squishies", "calendarios", "600", "2", "", "Puros squishies: Butter, pan, paleta y más.", "", "intercambio, amigos", "", "TRUE", "FALSE", "FALSE", "Calendario squishies", "FALSE", ""],
  ["collar", "FALSE", "FALSE", "Collar", "belleza", "299", "", "Plateado, Dorado con cruz, Dorado 3, Dorado 2", "", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["pulsera", "FALSE", "FALSE", "Pulsera", "belleza", "249", "", "", "", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["pulsera-perla", "FALSE", "FALSE", "Pulsera perla o dorada", "belleza", "199", "", "Perla, Dorada", "", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["aretes", "FALSE", "FALSE", "Aretes", "belleza", "199", "", "Plateados, Dorados", "", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["nyx-plump", "FALSE", "FALSE", "NYX Lip Plump", "belleza", "229", "", "", "Brillo de labios NYX.", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["nyx-click", "FALSE", "FALSE", "NYX Click lip gloss", "belleza", "199", "", "", "Brillo de labios NYX.", "", "pareja, amigos, intercambio", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["eye-pads", "FALSE", "FALSE", "Eye pads", "belleza", "119", "", "", "Parches para ojos.", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["summer-fridays", "FALSE", "FALSE", "Summer Fridays", "belleza", "149", "", "", "Bálsamo de labios Summer Fridays.", "", "pareja, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["beauty-blender", "FALSE", "FALSE", "Esponja para maquillaje", "belleza", "59", "", "", "", "", "intercambio, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["crema-manos", "FALSE", "FALSE", "Crema de manos coreana", "belleza", "89", "", "", "", "", "intercambio, oficina", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["pinza", "FALSE", "TRUE", "Pinza para el cabello", "belleza", "49", "", "", "", "", "intercambio, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["calcetas", "FALSE", "TRUE", "Calcetas navideñas", "regalitos", "99", "", "", "Calcetas navideñas Cozy stocking.", "", "intercambio, oficina, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["tren", "FALSE", "TRUE", "Tren", "regalitos", "99", "", "", "", "", "intercambio", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["squishy-butter", "FALSE", "TRUE", "Squishy Butter", "squishies", "119", "", "", "", "", "intercambio, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["squishy-pan", "FALSE", "TRUE", "Squishy de pan", "squishies", "69", "", "", "", "", "intercambio, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["squishy-comida", "FALSE", "TRUE", "Squishy de comida", "squishies", "79", "", "Paleta, Hamburguesa", "", "", "intercambio, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["squishy", "FALSE", "TRUE", "Squishy", "squishies", "79", "", "", "", "", "intercambio, amigos", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["squishy-gigante", "FALSE", "TRUE", "Squishy gigante", "squishies", "299", "2", "Santa, Unicornio", "", "", "amigos, pareja", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["owala", "FALSE", "TRUE", "Vaso Owala + squishy de pan", "termos", "269", "0", "Azul con blanco, Rosa, Aqua con rosa, Rosa palo", "Vaso con boquilla 2 en 1. Incluye un squishy de pan para que llegue como regalo completo.", "", "pareja, amigos, oficina", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["owala-popote", "FALSE", "TRUE", "Vaso Owala con popote + squishy de pan", "termos", "219", "0", "Rosa pastel, Aqua, Marino, Azul claro", "Vaso con popote. Incluye un squishy de pan para que llegue como regalo completo.", "", "pareja, amigos, oficina", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["taza-osito", "FALSE", "TRUE", "Taza de osito", "termos", "129", "0", "Blanco, Azul", "", "", "intercambio, oficina", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["taza-muneco", "FALSE", "TRUE", "Taza muñeco de nieve", "termos", "129", "", "", "", "", "intercambio, oficina", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["taza-lisa", "FALSE", "TRUE", "Taza lisa", "termos", "99", "0", "Rosa, Blanca", "", "", "intercambio, oficina", "", "FALSE", "FALSE", "FALSE", "", "FALSE", ""],
  ["kit-acogedor", "FALSE", "FALSE", "Kit noche acogedora", "kits", "249", "2", "", "Taza de osito, calcetas navideñas y crema de manos coreana, envueltos juntos.", "3 piezas", "intercambio, pareja, amigos", "", "FALSE", "TRUE", "FALSE", "Kit acogedor", "TRUE", "taza-osito, calcetas, crema-manos"],
  ["kit-consentida", "FALSE", "FALSE", "Caja consentida", "kits", "499", "2", "", "Collar, taza de osito, calcetas navideñas, crema de manos y pinza para el cabello en una sola caja.", "5 piezas", "pareja, amigos, intercambio", "", "FALSE", "TRUE", "FALSE", "Caja consentida", "TRUE", "collar, taza-osito, calcetas, crema-manos, pinza"],
  ["kit-squishies", "FALSE", "FALSE", "Trío de squishies", "kits", "199", "2", "", "Tres squishies: uno de pan, uno de comida y uno más.", "3 piezas", "intercambio, amigos", "", "FALSE", "TRUE", "FALSE", "Trío squishy", "TRUE", "squishy-pan, squishy-comida, squishy"],
  ["kit-chocolate", "FALSE", "FALSE", "Taza de chocolate caliente", "kits", "199", "", "", "Taza navideña con chocolate en polvo, bombones y unas calcetas navideñas. Ya viene lista para regalar.", "4 piezas", "intercambio, oficina, amigos", "", "FALSE", "TRUE", "FALSE", "Taza de chocolate", "TRUE", ""],
  ["kit-taza-glow", "TRUE", "FALSE", "Taza con Summer Fridays", "kits", "299", "4", "", "Taza navideña con un bálsamo de labios Summer Fridays, una pinza para el cabello y una esponja para maquillaje.", "4 piezas", "intercambio, amigos, pareja", "", "TRUE", "TRUE", "FALSE", "Taza Summer Fridays", "TRUE", "taza-lisa, summer-fridays, pinza, beauty-blender"],
  ["peeler", "FALSE", "TRUE", "Peelers (gomitas pelables)", "regalitos", "59", "6", "", "Las gomitas que se pelan. Un antojo para sumar a cualquier regalo.", "", "intercambio, amigos, oficina", "", "FALSE", "TRUE", "FALSE", "Peelers", "FALSE", ""],
  ["peeler-exclusivo", "FALSE", "FALSE", "Peeler exclusivo", "regalitos", "79", "1", "", "Edición que no se consigue fácil. Solo hay uno.", "", "amigos, pareja", "", "FALSE", "TRUE", "FALSE", "Peeler exclusivo", "FALSE", ""],
  ["squishy-crunchy", "FALSE", "TRUE", "Squishy crunchy", "squishies", "149", "6", "", "Squishy que truena al apretarlo.", "", "intercambio, amigos", "", "FALSE", "TRUE", "FALSE", "Squishy crunchy", "FALSE", ""],
  ["kit-peelers-crunchy", "FALSE", "FALSE", "Peelers + squishy crunchy", "kits", "189", "6", "", "Un paquete de Peelers (las gomitas que se pelan) y un squishy crunchy.", "2 piezas", "intercambio, amigos", "", "FALSE", "TRUE", "FALSE", "Peelers + crunchy", "TRUE", "peeler, squishy-crunchy"],
];

// Copia de la pestaña "Carrusel" (4 de diciembre de 2026). Se usa si la hoja no responde.
// Columnas: publicar · foto (enlace de Drive) · titulo · texto · producto (id) · boton
window.LW_CARRUSEL_RESPALDO = [
  ["publicar", "foto", "titulo", "texto", "producto", "boton"],
  ["TRUE", "", "Calendario de 12 días", "Doce sorpresas para abrir del 13 al 24 de diciembre.", "cal-12", "Lo quiero"],
  ["TRUE", "", "Taza con Summer Fridays", "Taza, bálsamo Summer Fridays, pinza y esponja. Ya viene armada.", "kit-taza-glow", "Lo quiero"],
  ["TRUE", "", "Calendario de squishies", "Butter, banana, pan, paleta y dos NeeDoh para apachurrar seis días.", "cal-squishies", "Lo quiero"],
  ["TRUE", "", "Calendario de 6 días", "Belleza y squishies para la cuenta final.", "cal-6", "Lo quiero"],
];
