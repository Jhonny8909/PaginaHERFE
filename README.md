# HERFE · Tienda en línea editorial

Tienda estática de HERFE (DISTRIBUIDORA HERFE SA DE CV) construida con HTML5, CSS3 y JavaScript puro, lista para publicarse en GitHub Pages. El catálogo vive en `productos.js`, el carrito se guarda en `localStorage` y los pedidos se confirman por WhatsApp.

## Estructura del proyecto

- `index.html`: portada con hero editorial, lookbook, piezas destacadas, sección "¿Quiénes somos?" y contacto directo.
- `tienda.html`: catálogo con búsqueda en vivo y filtros por categoría (Ropa / Sandalias).
- `producto.html`: ficha de producto con galería, selector de color/talla y compra por WhatsApp.
- `carrito.html`: carrito completo con variantes, cantidades y resumen.
- `productos.js`: catálogo de 20 productos (18 Ropa + 2 Sandalias), precios en MXN y variantes.
- `script.js`: lógica de carrito por variante, ticket y enlace real a `wa.me`.
- `style.css`: diseño A "Editorial Boutique Contemporáneo".
- `assets/img/`: imágenes del catálogo (hoy placeholders `p01.png` a `p20.png`).
- `.github/workflows/deploy.yml`: despliegue automático a GitHub Pages.

## Configuración importante antes de publicar

Abre `script.js` y edita el objeto `CONFIG_HERFE`:

```js
const CONFIG_HERFE = {
  marca: "HERFE",
  razonSocial: "DISTRIBUIDORA HERFE SA DE CV",
  correoContacto: "distribuidora.herfe@gmail.com",
  telefonoWhatsapp: "5215500000000" // Reemplazar por el número oficial de HERFE
};
```

- `telefonoWhatsapp` debe ir en formato internacional, sin signos ni espacios (ej. `5215512345678`).
- Si el número cambia, todos los tickets y enlaces de WhatsApp se actualizan solos.

## Catálogo y variantes

Cada producto en `productos.js` incluye:

- `id`, `nombre`, `categoria`, `precio`, `precioAnterior`
- `imagenes`: arreglo de rutas (puedes agregar 1 a 3 fotos por producto)
- `descripcionCorta` y `descripcionLarga`
- `talla`: `Unitalla` o `23 a 26 MX (Consultar)`
- `colores`: arreglo de `{ nombre, hex }`
- `permiteColorPersonalizado`: muestra el campo de nota libre en la ficha

El carrito identifica cada combinación con `claveItem = id::color|talla|nota`, así que un mismo producto en dos colores aparece como dos líneas separadas.

## Imágenes: reemplazo de placeholders

Las imágenes actuales son placeholders generados automáticamente. Para usar las fotos reales, coloca tus archivos con los mismos nombres en `assets/img/` (o ajusta las rutas en `productos.js`).

| Archivo | Producto |
| --- | --- |
| `p01.png` | Pantalón Pijama |
| `p02.png` | Pijama Short / Pantalón |
| `p03.png` | Conjunto Azul |
| `p04.png` | Falda Unitalla Varios Colores |
| `p05.png` | Falda Café 8 Colores |
| `p06.png` | Shorts Varios Colores |
| `p07.png` | Conjunto Pijama Hombre Varios Colores |
| `p08.png` | Shorts Varios Colores Dama |
| `p09.png` | Pantalón Negro Varios Colores |
| `p10.png` | Pijama Hombre |
| `p11.png` | Vestido Primavera |
| `p12.png` | Pantalón Dama Colores |
| `p13.png` | Poncho Cuadros Varios Colores |
| `p14.png` | Poncho / Cuello |
| `p15.png` | Sudadera Colores |
| `p16.png` | Pants Varios Colores |
| `p17.png` | Pants Aterciopelado |
| `p18.png` | Sudadera Felpa |
| `p19.png` | Sandalias |
| `p20.png` | Sandalias Plásticas |

Recomendación: exporta las fotos en PNG/JPG con proporción 4:5 u 1:1 y un peso menor a 400 KB para cuidar la carga.

## Pruebas locales

Puedes abrir `index.html` directamente en el navegador o levantar un servidor local:

```bash
npx serve .
```

Validaciones rápidas:

```bash
node --check productos.js
node --check script.js
```

## Despliegue en GitHub Pages

1. Crea un repositorio nuevo para HERFE y sube este proyecto a la rama `main`.
2. En GitHub, entra a **Settings > Pages**.
3. En **Build and deployment > Source**, elige **GitHub Actions**.
4. El flujo `.github/workflows/deploy.yml` publicará el sitio en cada `push` a `main`.

El archivo `.nojekyll` ya está incluido para servir los archivos estáticos sin procesamiento de Jekyll.
