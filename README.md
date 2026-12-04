# Luffy's Workshop · Catálogo navideño

Sitio estático (HTML + CSS + JS, sin librerías ni compilación) para vender regalitos navideños en CDMX. Es un catálogo con inventario: la venta se cierra por WhatsApp y transferencia.

## Verlo y publicarlo

- **Verlo en tu compu:** abre `index.html` directo en el navegador, o corre `python3 -m http.server` en esta carpeta y entra a `http://localhost:8000`.
- **Publicarlo gratis:** arrastra la carpeta a Netlify Drop, súbela a GitHub Pages o haz `vercel` en la carpeta. No hay build.

## Antes de publicar (checklist)

1. `js/config.js`: WhatsApp, teléfono, redes, horario, banco, titular, CLABE, puntos de entrega, zonas, costos y **fecha límite real**. Mientras queden el WhatsApp o la CLABE de ejemplo, el sitio muestra una franja amarilla de "modo demo".
2. `index.html`: cambia `https://tu-dominio.com/` en `og:url` y `og:image` por tu dominio real. WhatsApp e Instagram necesitan URLs absolutas para mostrar la imagen.
3. Fotos: crea `img/productos/`, guarda ahí fotos cuadradas (1000×1000, .webp o .jpg, fondo limpio) y escribe el nombre del archivo en la columna *imagenes* de Catálogo web.
4. `js/config.js → politicaCambios`: ajusta días y condiciones a tu política real.
5. Prueba un "Lo quiero" desde tu celular para confirmar que abre tu WhatsApp.

## Estructura

```
index.html            Las 16 secciones, en orden
css/styles.css        Estilos mobile-first; variables de color al inicio
js/config.js          Datos del negocio (lo único que editas seguido)
js/productos.js       Categorías y copia de respaldo de la pestaña Catálogo web
js/nieve.js           Copos de nieve en canvas (ligeros y desactivables)
js/app.js             Lógica: stock, filtros, ficha, WhatsApp, copiar, cuenta regresiva
js/carta-santa.js     Carta a Santa (módulo de temporada): wizard, envío y carta en imagen
css/carta-santa.css   Estilos de la Carta a Santa
img/                  Favicon, imagen Open Graph, categorías, productos y envoltura
```

## Cómo actualizar el inventario

Cambia el stock en la pestaña Catálogo web (o en Inventario, para Owalas y tazas) y listo: el estado se calcula solo.

| stock | Se muestra |
|---|---|
| más de 5 | Disponible (verde) |
| 1 a 5 | Quedan X (ámbar) y badge "Últimas piezas" en el carrusel |
| 0 | Agotado (gris, tarjeta atenuada, botón "Avísame si vuelve") |

El umbral (5) está en `config.js → inventario.umbralPocas`. Lo agotado siempre se acomoda al final del catálogo.

Para un kit, lista los productos que incluye en `incluye: ["id", "id"]` y el sitio calcula solo el precio por separado y el ahorro.

Cada producto tiene su enlace directo para compartir: `tu-dominio.com/#producto-termo-nieve`.

## Catálogo y análisis en Google Sheets

Tu hoja *Luffys_Workshop_organizado* tiene tres pestañas nuevas. Las de costos (Productos, Calendarios, Inventario) no se tocaron y nunca se publican.

- **Catálogo web:** es lo único que lee la página. Los precios y algunos stocks vienen con fórmula de tus otras pestañas (texto verde), así que si cambias un precio en Productos, cambia en la página. Las celdas amarillas son precio o stock que faltan.
  - *publicar*: márcalo para que aparezca en la tienda (también necesita precio).
  - *en carta*: márcalo para que aparezca en la Carta a Santa (ahí no se ven precios).
  - *imagenes*: el nombre del archivo de la foto, por ejemplo `img/productos/owala-rosa.webp`. Vacío = se usa la ilustración de la categoría.
  - El stock de Owalas y tazas sale de la columna **Stock** de Inventario.
- **Cartas:** la llena el Apps Script, una fila por carta. No guarda el nombre del niño ni su mensaje.
- **Análisis:** se calcula solo. Muestra los deseos más pedidos, el deseo favorito por edad, lo que piden fuera del catálogo y el conteo por zona y por presupuesto. No usa nombres.

**Conectar la página con la hoja (una vez):**
1. En la hoja: *Archivo → Compartir → Publicar en la Web*.
2. En "Vínculo", elige la pestaña **Catálogo web** y el formato **Valores separados por comas (.csv)**. Toca *Publicar*.
3. Copia la URL y pégala en `js/config.js → catalogo.csvUrl`.

Solo esa pestaña queda pública. Google tarda unos 5 minutos en reflejar los cambios. Si la hoja no responde, la página usa la copia de `js/productos.js`.

## Publicar gratis en Netlify

1. Entra a netlify.com y crea una cuenta (con GitHub o correo).
2. *Add new site → Deploy manually* y arrastra la carpeta `luffys-workshop` completa.
3. En *Site configuration → Change site name* ponle `luffysworkshop`, y tu página queda en `https://luffysworkshop.netlify.app`.
4. Cambia `og:url` y `og:image` en `index.html` y `negocio.url` en `config.js` por esa dirección. Vuelve a arrastrar la carpeta para actualizar.
5. Para no arrastrar cada vez: sube la carpeta a un repositorio de GitHub y conéctalo en *Add new site → Import an existing project*. Cada `git push` publica solo.

Si después compras un dominio, se conecta en *Domain management* sin costo extra en Netlify.

## Carta a Santa (buzón secreto)

Se abre desde el banner del hero, el menú, el pie o el enlace directo `tu-dominio.com/#carta-santa`.

**Flujo:** la niña o niño escribe su nombre y edad, mueve el slider de "¿cómo te portaste?", elige de 3 a 5 deseos del catálogo (sin precios, con stickers), agrega algo más si quiere y escribe un mensaje opcional que se guarda en un sobre animado. Luego aparece "¡Pásale el celular a mamá o papá!" y el adulto llena sus datos, marca los consentimientos y envía por WhatsApp. Al final, la niña o niño ve "¡Santa recibió tu carta!" y puede descargar su carta como imagen PNG (sin precios).

**Privacidad por diseño**
- De la niña o niño solo se piden nombre de pila y edad. No hay campos de apellidos, dirección, escuela ni fotos, y el campo de nombre no acepta números.
- El mensaje a Santa y el "¿cómo te portaste?" no se envían ni se guardan: solo aparecen en la imagen que se descarga.
- Nada se guarda en el navegador. Al cerrar después de enviar, la carta se borra del celular.
- Los dos consentimientos son casillas separadas y sin premarcar. Sin la primera no se puede enviar; la de promociones es opcional.
- El mensaje de WhatsApp no lleva precios, por si la niña o niño está viendo la pantalla. Los precios se mandan después en la respuesta al adulto.

**Antes de activarla**
1. Llena `config.js → privacidad` (responsable, domicilio, correo y, si lo tienes, la URL del aviso integral). El aviso simplificado se arma solo con esos datos y sigue el art. 16 de la LFPDPPP vigente desde marzo de 2025: identidad y domicilio, datos que se tratan, finalidades separando las que requieren consentimiento, cómo limitar su uso y dónde consultar el aviso integral.
2. Ajusta `cartaSanta.conservacion` con la fecha real en que borrarás las cartas.
3. Haz que un abogado revise el aviso. En octubre de 2026 el Senado aprobó una reforma a la LFPDPPP sobre datos de menores (consentimiento expreso y por escrito de quien ejerce la patria potestad, verificación de edad y un mecanismo simple para borrar datos). Si entra en vigor, quizá haya que reforzar el consentimiento.

**Guardar las cartas en Google Sheets**

`guardarCarta()` en `js/carta-santa.js` manda cada carta como JSON a `cartaSanta.endpoint`. Si lo dejas vacío, no se guarda nada y solo se abre WhatsApp. La pestaña **Cartas** de tu hoja ya tiene las columnas; solo falta el script. El nombre del niño no se guarda: solo viaja en el WhatsApp.

1. Abre tu hoja *Luffys_Workshop_organizado* y entra a *Extensiones → Apps Script*.
2. Pega este código y guarda:

```js
const HOJA = "Cartas";

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (!d.consentimientos || !d.consentimientos.cartaPorWhatsApp) {
    return ContentService.createTextOutput("sin consentimiento");
  }
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA);
  const deseos = d.deseos.map((x) => x.nombre).slice(0, 5);
  while (deseos.length < 5) deseos.push("");
  hoja.appendRow([
    new Date(d.fecha), d.id, d.nino.edad, ...deseos, d.algoMas,
    d.adulto.zona, d.adulto.presupuesto, d.adulto.parentesco,
    d.adulto.nombre, String(d.adulto.whatsapp), d.consentimientos.promociones ? "Sí" : "No",
  ]);
  return ContentService.createTextOutput("ok");
}
```

3. *Implementar → Nueva implementación → Aplicación web*. Ejecutar como: tú. Quién tiene acceso: cualquier usuario.
4. Copia la URL que termina en `/exec` y pégala en `config.js → cartaSanta.endpoint`.

La URL es pública: el formulario tiene un campo trampa contra bots, pero no guardes en esa hoja nada más que lo necesario y bórrala al terminar la temporada.

**Quitarla después de Navidad:** `cartaSanta.activa: false` oculta banner, enlaces y wizard. Para borrarla del todo, elimina `js/carta-santa.js`, `css/carta-santa.css` y sus dos etiquetas en `index.html`.

## Cambiar de temporada

- `config.js → temporada.decoracion: false` quita nieve, moños y listones.
- `config.js → temporada.tema: "neutro"` cambia la paleta (se define en `html[data-tema="neutro"]` en `styles.css`).
- Los textos navideños están en `index.html`.

---

## 1. Dirección visual

**Idea:** una mesa de regalos recién envueltos. Papel marfil, listón rojo, pino de fondo y detalles dorados, con mucho aire. Lo memorable es el titular: cada palabra se "apachurra" al tocarla, igual que un squishie, y los botones hacen el mismo gesto.

**Paleta**

| Rol | Nombre | HEX |
|---|---|---|
| Fondo | Marfil | `#FBF8F3` |
| Bandas alternas | Crema | `#F3EBDF` |
| Titulares y bandas oscuras | Verde pino | `#18402F` |
| Único color de CTA | Rojo nochebuena | `#B0142C` (hover `#8E0F23`) |
| Decoración | Dorado suave | `#C9A24E` |
| Dorado para texto sobre claro | Dorado legible | `#8C6B1F` |
| Dorado para texto sobre pino | Dorado claro | `#E9D3A0` |
| Texto | Tinta | `#1F2A24` |
| Stock | Verde / ámbar / gris | `#1F6B45` · `#8A4B00` · `#5E5853` |

Contraste revisado (WCAG AA): blanco sobre rojo 7.0:1, pino sobre marfil 10.9:1, dorado legible sobre marfil 4.7:1. El rojo nunca va como texto sobre el verde; los botones que caen sobre pino llevan un aro marfil.

**Tipografías (Google Fonts)**
- **Unbounded** para títulos y precios: ancha y redonda, se siente "apachurrable" sin ser infantil, y los números se leen de un vistazo.
- **Onest** para el texto: limpia, cálida y muy legible en celular.

**Estilo:** fotos sobre fondos lisos en tonos pastel, tarjetas redondeadas, badges en forma de listón, categorías envueltas con listón y moño, y nieve muy sutil en gris azulado y dorado. Un solo momento de animación al cargar: los regalos del hero caen a la mesa.

**3 opciones de titular para el hero**
1. **"Se apachurra, se abraza y se regala."** (la que está puesta): juega con los squishies y define la marca.
2. **"El intercambio ya tiene ganador."**: directo a la temporada de intercambios y oficinas.
3. **"Regalitos chiquitos, emoción gigante."**: cálido y fácil de recordar; funciona para pareja, amigos y familia.

## 3. Mejoras para la v2

1. **Inventario en Google Sheets o en una base de datos.** Publica la hoja como CSV (o usa Supabase/Postgres) y que `app.js` la lea con `fetch`: actualizas el stock desde el celular sin tocar código.
2. **Bolsita de regalos:** elegir varios productos y mandar un solo mensaje de WhatsApp con la lista y el total. Ideal para intercambios.
3. **Stock por variante** (rojo: 3, verde: 0) para que cada color tenga su propio estado.
4. **WhatsApp automatizado:** respuestas automáticas de disponibilidad y descuento de stock al confirmar el pago, vía WhatsApp Business API (Twilio o Meta).
5. **Apartados con vencimiento:** reserva por X horas mientras llega el comprobante.
6. **Analítica de clics en "Lo quiero"** (Plausible o GA4) para que los badges de "Más vendido" salgan de datos reales.
7. **Lista de "Avísame si vuelve"** guardada en la hoja, para avisar a todos cuando se resurte.
8. **Fotos optimizadas automáticamente:** WebP/AVIF con `srcset` y tamaños por pantalla.
9. **SEO local:** datos estructurados `LocalBusiness` y `Product`, sitemap y, con Next.js, una página por producto con su propia imagen Open Graph.
10. **Reseñas con foto** que los clientes suban desde un formulario, con moderación antes de publicarse.
11. **Pago con link** (Mercado Pago o CoDi) como opción además de la transferencia.
12. **PWA** para que el catálogo cargue al instante y se pueda "instalar" en el celular.

## Notas

- El ícono de WhatsApp es un globo de chat original (el brief pedía no usar logos de marcas). Si prefieres el ícono oficial, descárgalo de los recursos de marca de WhatsApp.
- Todas las ilustraciones son originales y de ejemplo.
- Las reseñas empiezan vacías a propósito: agrégalas en `config.js → resenas` solo con clientes reales y su permiso.
