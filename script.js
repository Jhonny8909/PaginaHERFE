const CONFIG_HERFE = {
  marca: "HERFE",
  razonSocial: "DISTRIBUIDORA HERFE SA DE CV",
  correoContacto: "distribuidora.herfe@gmail.com",
  proveedorCorreo: "resend",
  formspreeEndpoint: "https://formspree.io/f/myejjjqj",
  resendEndpoint: "https://herfe-resend.herfe-resend.workers.dev"
};

const STORAGE_KEY_CARRITO = "herfe_carrito_v1";

function obtenerCarrito() {
  try {
    const datos = localStorage.getItem(STORAGE_KEY_CARRITO);
    return datos ? JSON.parse(datos) : [];
  } catch (e) {
    console.error("Error al leer el carrito:", e);
    return [];
  }
}

function guardarCarrito(carrito) {
  try {
    localStorage.setItem(STORAGE_KEY_CARRITO, JSON.stringify(carrito));
    actualizarVistasCarrito();
  } catch (e) {
    console.error("Error al guardar el carrito:", e);
  }
}

function escaparHtml(valor) {
  return String(valor == null ? "" : valor)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escaparAttr(valor) {
  return escaparHtml(valor).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function normalizarVariante(variante) {
  if (!variante) return "";
  const color = variante.color ? (variante.color.nombre || String(variante.color)) : "";
  const talla = variante.talla || "";
  const nota = variante.nota || "";
  return [color, talla, nota]
    .map(parte => String(parte).trim().toLowerCase())
    .filter(Boolean)
    .join("|");
}

function claveItem(productoId, variante) {
  return `${productoId}::${normalizarVariante(variante)}`;
}

function opcionesTalla(categoria) {
  if (categoria === "Ropa") {
    return [
      { valor: "Chica", etiqueta: "Ch" },
      { valor: "Mediana", etiqueta: "M" },
      { valor: "Grande", etiqueta: "G" }
    ];
  }
  if (categoria === "Sandalias") {
    return ["23", "24", "25", "26"].map(talla => ({ valor: talla, etiqueta: talla }));
  }
  return [];
}

function tallaValida(categoria, talla) {
  return opcionesTalla(categoria).some(opcion => opcion.valor === talla);
}

function obtenerVariantePorDefecto(producto) {
  return {
    color: producto.categoria === "Ropa" || producto.categoria === "Sandalias" ? null : (producto.colores && producto.colores[0]) || null,
    talla: producto.categoria === "Ropa" || producto.categoria === "Sandalias" ? "" : producto.talla || "",
    nota: ""
  };
}

function descripcionVariante(item) {
  if (item.categoria === "Ropa") return "";
  if (item.categoria === "Sandalias") return tallaValida(item.categoria, item.talla) ? `Talla ${item.talla}` : "";
  return [item.color, item.talla, item.nota].filter(Boolean).join(" · ");
}

function agregarAlCarrito(productoId, cantidad = 1, variante = null) {
  const producto = obtenerProductoPorId(productoId);
  if (!producto) return;

  const v = variante || obtenerVariantePorDefecto(producto);
  if ((producto.categoria === "Ropa" || producto.categoria === "Sandalias") && !tallaValida(producto.categoria, v.talla)) {
    alert("Elige una talla antes de agregar este producto al carrito.");
    return;
  }
  const key = claveItem(producto.id, v);
  const sinColor = producto.categoria === "Ropa" || producto.categoria === "Sandalias";
  const colorNombre = sinColor ? "" : v.color ? (v.color.nombre || String(v.color)) : "";
  const talla = v.talla || (producto.categoria === "Sandalias" ? "" : producto.talla || "");
  const nota = sinColor ? "" : (v.nota || "").trim();

  const carrito = obtenerCarrito();
  const index = carrito.findIndex(item => item.key === key);

  if (index !== -1) {
    carrito[index].cantidad += cantidad;
  } else {
    carrito.push({
      key,
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagenes[0],
      categoria: producto.categoria,
      cantidad,
      color: colorNombre,
      talla,
      nota
    });
  }

  guardarCarrito(carrito);
  abrirCarritoDrawer();
}

function actualizarCantidadItem(key, delta) {
  const carrito = obtenerCarrito();
  const index = carrito.findIndex(item => item.key === key);
  if (index !== -1) {
    carrito[index].cantidad += delta;
    if (carrito[index].cantidad <= 0) carrito.splice(index, 1);
    guardarCarrito(carrito);
  }
}

function eliminarDelCarrito(key) {
  const carrito = obtenerCarrito().filter(item => item.key !== key);
  guardarCarrito(carrito);
}

function vaciarCarrito() {
  guardarCarrito([]);
}

function calcularTotalesCarrito() {
  const carrito = obtenerCarrito();
  const totalArticulos = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  return { totalArticulos, totalPrecio, carrito };
}

function actualizarVistasCarrito() {
  const { totalArticulos, totalPrecio, carrito } = calcularTotalesCarrito();

  document.querySelectorAll(".badge-contador, #contador").forEach(el => {
    el.textContent = totalArticulos;
  });

  const drawerBody = document.getElementById("drawer-lista-items");
  const drawerTotal = document.getElementById("drawer-total-precio");
  const drawerBtn = document.getElementById("btn-drawer-checkout");

  if (drawerBody && drawerTotal) {
    drawerTotal.textContent = formatearMoneda(totalPrecio);

    if (carrito.length === 0) {
      drawerBody.innerHTML = `
        <div class="carrito-vacio-msg">
          <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
          <p>Tu carrito está vacío</p>
          <a href="tienda.html" class="btn btn-sm btn-primario" style="margin-top:14px;">Explorar productos</a>
        </div>`;
      if (drawerBtn) drawerBtn.disabled = true;
    } else {
      if (drawerBtn) drawerBtn.disabled = false;
      drawerBody.innerHTML = carrito.map(item => {
        const key = escaparAttr(item.key);
        const variante = descripcionVariante(item);
        return `
          <div class="drawer-item">
            <img src="${escaparAttr(item.imagen)}" alt="${escaparAttr(item.nombre)}" class="drawer-item-img">
            <div class="drawer-item-info">
              <h4 class="drawer-item-titulo">${escaparHtml(item.nombre)}</h4>
              ${selectorTallaCarrito(item)}
              ${variante ? `<div class="drawer-item-variante">${escaparHtml(variante)}</div>` : ""}
              <div class="drawer-item-precio">${formatearMoneda(item.precio)}</div>
              <div class="drawer-item-cantidad">
                <button class="btn-cant" data-carrito-accion="restar" data-key="${key}" aria-label="Restar">-</button>
                <span>${item.cantidad}</span>
                <button class="btn-cant" data-carrito-accion="sumar" data-key="${key}" aria-label="Sumar">+</button>
              </div>
            </div>
            <button class="btn-eliminar-item" data-carrito-accion="eliminar" data-key="${key}" title="Eliminar">&times;</button>
          </div>`;
      }).join("");
    }
  }

  renderizarPaginaCarrito();
}

function abrirCarritoDrawer() {
  const drawer = document.getElementById("carrito-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  if (drawer && backdrop) {
    drawer.classList.add("abierto");
    backdrop.classList.add("activo");
    document.body.style.overflow = "hidden";
  }
}

function cerrarCarritoDrawer() {
  const drawer = document.getElementById("carrito-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  if (drawer && backdrop) {
    drawer.classList.remove("abierto");
    backdrop.classList.remove("activo");
    document.body.style.overflow = "";
  }
}

function obtenerCategoriaActivaFiltro() {
  const activo = document.querySelector("#filtros-categorias-bar .btn-filtro.activo");
  if (!activo) return "";
  const categoria = activo.getAttribute("data-categoria");
  return categoria && categoria !== "Todas" ? categoria : "";
}

function inicializarHeader() {
  const btnMenu = document.getElementById("btn-menu");
  const menu = document.getElementById("menu");

  if (btnMenu && menu) {
    btnMenu.addEventListener("click", () => {
      const abierto = menu.classList.toggle("abierto");
      btnMenu.classList.toggle("abierto");
      btnMenu.setAttribute("aria-expanded", abierto);
    });

    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target) && !btnMenu.contains(e.target) && menu.classList.contains("abierto")) {
        menu.classList.remove("abierto");
        btnMenu.classList.remove("abierto");
        btnMenu.setAttribute("aria-expanded", "false");
      }
    });
  }

  const buscadorWrapper = document.querySelector(".buscador-wrapper.expandible");
  const buscadorInput = document.getElementById("buscador-input");
  const formBuscador = document.getElementById("form-buscador");

  if (buscadorWrapper && buscadorInput) {
    buscadorInput.addEventListener("focus", () => buscadorWrapper.classList.add("expandido", "mostrar-dropdown"));
    buscadorInput.addEventListener("click", () => buscadorWrapper.classList.add("expandido", "mostrar-dropdown"));

    document.addEventListener("click", (e) => {
      if (!buscadorWrapper.contains(e.target)) {
        buscadorWrapper.classList.remove("mostrar-dropdown");
        if (buscadorInput.value.trim() === "") buscadorWrapper.classList.remove("expandido");
      }
    });

    if (formBuscador) {
      formBuscador.addEventListener("submit", (e) => {
        e.preventDefault();
        const termino = buscadorInput.value.trim();
        window.location.href = termino ? `tienda.html?buscar=${encodeURIComponent(termino)}` : "tienda.html";
      });
    }
  } else if (formBuscador && buscadorInput && document.getElementById("cuadricula-productos")) {
    formBuscador.addEventListener("submit", (e) => {
      e.preventDefault();
      filtrarYMostrarCatalogo(buscadorInput.value.trim(), obtenerCategoriaActivaFiltro());
    });
    buscadorInput.addEventListener("input", () => filtrarYMostrarCatalogo(buscadorInput.value.trim(), obtenerCategoriaActivaFiltro()));
  }

  document.querySelectorAll(".btn-carrito-header, [data-accion='abrir-carrito']").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      abrirCarritoDrawer();
    });
  });

  const btnCerrarDrawer = document.getElementById("btn-cerrar-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  if (btnCerrarDrawer) btnCerrarDrawer.addEventListener("click", cerrarCarritoDrawer);
  if (backdrop) backdrop.addEventListener("click", cerrarCarritoDrawer);

  document.addEventListener("click", (e) => {
    const botonTalla = e.target.closest("[data-carrito-talla]");
    if (botonTalla) actualizarTallaItem(botonTalla.getAttribute("data-key"), botonTalla.getAttribute("data-carrito-talla"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      cerrarCarritoDrawer();
      cerrarTicketModal();
    }
  });

  document.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-carrito-accion]");
    if (!boton) return;
    const accion = boton.getAttribute("data-carrito-accion");
    const key = boton.getAttribute("data-key");
    if (accion === "restar") actualizarCantidadItem(key, -1);
    else if (accion === "sumar") actualizarCantidadItem(key, 1);
    else if (accion === "eliminar") eliminarDelCarrito(key);
    else if (accion === "vaciar") vaciarCarrito();
  });
}

function actualizarTallaItem(key, talla) {
  const carrito = obtenerCarrito();
  const index = carrito.findIndex(item => item.key === key);
  if (index === -1 || !tallaValida(carrito[index].categoria, talla)) return;

  const item = carrito[index];
  item.color = "";
  item.nota = "";
  item.talla = talla;
  item.key = claveItem(item.id, { talla, color: null, nota: "" });

  const duplicadoIndex = carrito.findIndex((otro, otroIndex) => otroIndex !== index && otro.key === item.key);
  if (duplicadoIndex !== -1) {
    carrito[duplicadoIndex].cantidad += item.cantidad;
    carrito.splice(index, 1);
  }
  guardarCarrito(carrito);
}

function selectorTallaCarrito(item) {
  const opciones = opcionesTalla(item.categoria);
  if (opciones.length === 0) return "";
  const talla = tallaValida(item.categoria, item.talla) ? item.talla : "";
  return `
    <label class="carrito-talla-label">
      Talla
      <span class="opciones-talla opciones-talla-carrito" role="group" aria-label="Talla para ${escaparAttr(item.nombre)}">
        ${opciones.map(opcion => `
          <button type="button" class="boton-talla ${talla === opcion.valor ? "activo" : ""}" data-carrito-talla="${escaparAttr(opcion.valor)}" data-key="${escaparAttr(item.key)}" aria-label="Talla ${escaparAttr(opcion.valor)}" aria-pressed="${talla === opcion.valor}" title="Talla ${escaparAttr(opcion.valor)}">${escaparHtml(opcion.etiqueta)}</button>
        `).join("")}
      </span>
    </label>`;
}

function renderSwatchesDots(producto, interactivo) {
  const colores = producto.colores || [];
  return colores.slice(0, 8).map((c, i) => interactivo
    ? `<button type="button" class="swatch-dot ${i === 0 ? "activo" : ""}" data-color-index="${i}" title="${escaparAttr(c.nombre)}" aria-label="${escaparAttr(c.nombre)}" style="--swatch:${c.hex}"></button>`
    : `<span class="swatch-dot is-static" title="${escaparAttr(c.nombre)}" style="--swatch:${c.hex}"></span>`
  ).join("");
}

function renderSwatches(producto, interactivo) {
  const dots = renderSwatchesDots(producto, interactivo);
  if (!dots) return "";
  return `<div class="swatches-row">${dots}</div>`;
}

function renderTarjetaProducto(producto, conBadge) {
  const acciones = producto.categoria === "Ropa"
    ? `<a href="producto.html?id=${producto.id}" class="btn btn-primario btn-sm btn-bloque">Elegir talla</a>`
    : `
      <a href="producto.html?id=${producto.id}" class="btn btn-primario btn-sm btn-bloque">Ver producto</a>
      <button class="btn btn-secundario btn-sm" onclick="agregarAlCarrito(${producto.id})" title="Añadir al carrito" aria-label="Añadir ${escaparAttr(producto.nombre)} al carrito">🛒</button>`;
  return `
    <article class="producto-card">
      <a href="producto.html?id=${producto.id}" class="producto-card-img-wrapper" aria-label="Ver ${escaparAttr(producto.nombre)}">
        ${conBadge ? '<span class="badge-tag">Destacado</span>' : ""}
        <img src="${escaparAttr(producto.imagenes[0])}" alt="${escaparAttr(producto.nombre)}" class="producto-card-img" loading="lazy">
      </a>
      <div class="producto-card-cuerpo">
        <span class="producto-card-categoria">${escaparHtml(producto.categoria)}</span>
        <h3 class="producto-card-titulo">${escaparHtml(producto.nombre)}</h3>
        <p class="producto-card-desc">${escaparHtml(producto.descripcionCorta)}</p>
        <div class="producto-card-precios">
          <span class="precio-actual">${formatearMoneda(producto.precio)}</span>
        </div>
        <div class="producto-card-acciones">
          ${acciones}
        </div>
      </div>
    </article>`;
}

function inicializarCarrusel(config) {
  const track = document.getElementById(config.trackId);
  const btnPrev = document.getElementById(config.prevId);
  const btnNext = document.getElementById(config.nextId);
  const dotsContainer = document.getElementById(config.dotsId);
  if (!track) return;

  const productosCarrusel = config.filtro(PRODUCTOS);
  track.innerHTML = productosCarrusel.map(p => renderTarjetaProducto(p, config.conBadge === true)).join("");

  let currentIndex = 0;
  let cardsVisibles = calcularCardsVisibles();

  function calcularCardsVisibles() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  let maxIndex = Math.max(0, productosCarrusel.length - cardsVisibles);

  function renderDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = "";
    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement("button");
      dot.className = `carrusel-dot ${i === currentIndex ? "activo" : ""}`;
      dot.setAttribute("aria-label", `Ir a elemento ${i + 1}`);
      dot.addEventListener("click", () => irADiapositiva(i));
      dotsContainer.appendChild(dot);
    }
  }

  function actualizarPosicion() {
    const card = track.querySelector(".producto-card");
    if (!card) return;
    const cardWidth = card.getBoundingClientRect().width;
    const gap = 24;
    track.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`;
    if (dotsContainer) {
      dotsContainer.querySelectorAll(".carrusel-dot").forEach((dot, idx) => {
        dot.classList.toggle("activo", idx === currentIndex);
      });
    }
  }

  function irADiapositiva(indice) {
    currentIndex = Math.max(0, Math.min(indice, maxIndex));
    actualizarPosicion();
  }

  if (btnNext) btnNext.addEventListener("click", () => {
    currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    actualizarPosicion();
  });
  if (btnPrev) btnPrev.addEventListener("click", () => {
    currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
    actualizarPosicion();
  });

  let autoplayInterval = setInterval(() => {
    currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
    actualizarPosicion();
  }, 4500);

  const viewport = track.parentElement;
  if (viewport) {
    viewport.addEventListener("mouseenter", () => clearInterval(autoplayInterval));
    viewport.addEventListener("mouseleave", () => {
      autoplayInterval = setInterval(() => {
        currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        actualizarPosicion();
      }, 4500);
    });
  }

  window.addEventListener("resize", () => {
    cardsVisibles = calcularCardsVisibles();
    maxIndex = Math.max(0, productosCarrusel.length - cardsVisibles);
    if (currentIndex > maxIndex) currentIndex = maxIndex;
    renderDots();
    actualizarPosicion();
  });

  renderDots();
  actualizarPosicion();
}

function inicializarTienda() {
  const contenedor = document.getElementById("cuadricula-productos");
  if (!contenedor) return;

  const urlParams = new URLSearchParams(window.location.search);
  const busquedaParam = urlParams.get("buscar") || "";
  const categoriaParam = urlParams.get("categoria") || "";

  const inputBuscador = document.getElementById("buscador-input");
  if (inputBuscador && busquedaParam) inputBuscador.value = busquedaParam;

  const contenedorFiltros = document.getElementById("filtros-categorias-bar");
  if (contenedorFiltros) {
    const todasCategorias = ["Todas", ...CATEGORIAS];
    contenedorFiltros.innerHTML = todasCategorias.map(cat => {
      const estaActiva = (cat === "Todas" && !categoriaParam) || (cat.toLowerCase() === categoriaParam.toLowerCase());
      return `<button class="btn-filtro ${estaActiva ? "activo" : ""}" data-categoria="${escaparAttr(cat)}">${escaparHtml(cat)}</button>`;
    }).join("");

    contenedorFiltros.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-filtro");
      if (!btn) return;
      contenedorFiltros.querySelectorAll(".btn-filtro").forEach(b => b.classList.remove("activo"));
      btn.classList.add("activo");
      const catSeleccionada = btn.getAttribute("data-categoria");
      const termino = inputBuscador ? inputBuscador.value.trim() : "";
      filtrarYMostrarCatalogo(termino, catSeleccionada === "Todas" ? "" : catSeleccionada);
    });
  }

  filtrarYMostrarCatalogo(busquedaParam, categoriaParam);
}

function filtrarYMostrarCatalogo(termino, categoria) {
  const contenedor = document.getElementById("cuadricula-productos");
  const contadorEl = document.getElementById("contador-resultados");
  const tituloEstado = document.getElementById("titulo-estado-busqueda");
  if (!contenedor) return;

  const resultados = filtrarProductos({ termino, categoria });

  if (contadorEl) {
    contadorEl.textContent = `${resultados.length} producto${resultados.length === 1 ? "" : "s"} encontrado${resultados.length === 1 ? "" : "s"}`;
  }

  if (tituloEstado) {
    if (termino && categoria) tituloEstado.textContent = `Resultados para "${termino}" en ${categoria}`;
    else if (termino) tituloEstado.textContent = `Resultados para "${termino}"`;
    else if (categoria) tituloEstado.textContent = `Categoría: ${categoria}`;
    else tituloEstado.textContent = "Todos los productos";
  }

  if (resultados.length === 0) {
    contenedor.innerHTML = `
      <div class="sin-resultados">
        <h3>No encontramos productos</h3>
        <p>No hay coincidencias con los términos o categoría seleccionada.</p>
        <button class="btn btn-primario" onclick="restablecerFiltros()">Ver todos los productos</button>
      </div>`;
  } else {
    contenedor.innerHTML = resultados.map(p => renderTarjetaProducto(p, false)).join("");
  }
}

function restablecerFiltros() {
  const inputBuscador = document.getElementById("buscador-input");
  if (inputBuscador) inputBuscador.value = "";

  const contenedorFiltros = document.getElementById("filtros-categorias-bar");
  if (contenedorFiltros) {
    contenedorFiltros.querySelectorAll(".btn-filtro").forEach(b => {
      b.classList.toggle("activo", b.getAttribute("data-categoria") === "Todas");
    });
  }

  filtrarYMostrarCatalogo("", "");
}

function inicializarDetalleProducto() {
  const detalleContenedor = document.getElementById("detalle-producto-container");
  if (!detalleContenedor) return;

  const urlParams = new URLSearchParams(window.location.search);
  const idParam = urlParams.get("id") || 1;
  const producto = obtenerProductoPorId(idParam) || PRODUCTOS[0];
  const detalleGrid = detalleContenedor.querySelector(".detalle-grid");
  const esRopa = producto.categoria === "Ropa";
  const esSandalia = producto.categoria === "Sandalias";
  if (detalleGrid) {
    detalleGrid.classList.toggle("detalle-grid--sandalias", esSandalia);
  }

  document.title = `${producto.nombre} | HERFE`;

  const migaNombre = document.getElementById("miga-producto-nombre");
  if (migaNombre) migaNombre.textContent = producto.nombre;

  const imgPrincipal = document.getElementById("detalle-img-principal");
  const miniaturasBox = document.getElementById("detalle-miniaturas");
  let imagenActual = 0;

  function mostrarImagen(indice) {
    if (!producto.imagenes.length) return;
    imagenActual = (indice + producto.imagenes.length) % producto.imagenes.length;
    if (imgPrincipal) imgPrincipal.src = producto.imagenes[imagenActual];
    if (miniaturasBox) {
      const botones = miniaturasBox.querySelectorAll(".miniatura-btn");
      botones.forEach((boton, index) => boton.classList.toggle("activa", index === imagenActual));
      botones[imagenActual]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    }
  }

  if (imgPrincipal) {
    imgPrincipal.src = producto.imagenes[0];
    imgPrincipal.alt = producto.nombre;
  }

  if (miniaturasBox) {
    miniaturasBox.innerHTML = producto.imagenes.map((img, index) => `
      <button class="miniatura-btn ${index === 0 ? "activa" : ""}" data-src="${escaparAttr(img)}">
        <img src="${escaparAttr(img)}" alt="Vista ${index + 1} de ${escaparAttr(producto.nombre)}">
      </button>`).join("");

    miniaturasBox.addEventListener("click", (e) => {
      const btn = e.target.closest(".miniatura-btn");
      if (!btn) return;
      const indice = Array.from(miniaturasBox.querySelectorAll(".miniatura-btn")).indexOf(btn);
      mostrarImagen(indice);
    });
  }

  const btnImagenAnterior = document.getElementById("detalle-imagen-anterior");
  const btnImagenSiguiente = document.getElementById("detalle-imagen-siguiente");
  if (producto.categoria !== "Sandalias" || producto.imagenes.length < 2) {
    if (btnImagenAnterior) btnImagenAnterior.hidden = true;
    if (btnImagenSiguiente) btnImagenSiguiente.hidden = true;
  } else {
    if (btnImagenAnterior) btnImagenAnterior.addEventListener("click", () => mostrarImagen(imagenActual - 1));
    if (btnImagenSiguiente) btnImagenSiguiente.addEventListener("click", () => mostrarImagen(imagenActual + 1));

    const imagenBox = imgPrincipal && imgPrincipal.closest(".imagen-principal-box");
    let inicioToqueX = null;
    if (imagenBox) {
      imagenBox.addEventListener("touchstart", (e) => {
        inicioToqueX = e.changedTouches[0].clientX;
      }, { passive: true });
      imagenBox.addEventListener("touchend", (e) => {
        if (inicioToqueX === null) return;
        const desplazamiento = e.changedTouches[0].clientX - inicioToqueX;
        if (Math.abs(desplazamiento) >= 40) {
          mostrarImagen(imagenActual + (desplazamiento < 0 ? 1 : -1));
        }
        inicioToqueX = null;
      }, { passive: true });
    }
  }

  const catEl = document.getElementById("detalle-categoria");
  const tituloEl = document.getElementById("detalle-titulo");
  const precioEl = document.getElementById("detalle-precio");
  const precioAntEl = document.getElementById("detalle-precio-anterior");
  const descEl = document.getElementById("detalle-descripcion");

  if (catEl) catEl.textContent = producto.categoria;
  if (tituloEl) tituloEl.textContent = producto.nombre;
  if (precioEl) precioEl.textContent = formatearMoneda(producto.precio);
  if (precioAntEl) {
    if (producto.precioAnterior) {
      precioAntEl.textContent = formatearMoneda(producto.precioAnterior);
      precioAntEl.style.display = "inline";
    } else {
      precioAntEl.style.display = "none";
    }
  }
  if (descEl) descEl.textContent = producto.descripcionLarga || producto.descripcionCorta;

  let colorSeleccionado = esRopa || esSandalia ? null : (producto.colores && producto.colores[0]) || null;
  let notaSeleccionada = "";

  const tallaSelectorWrapper = document.getElementById("detalle-talla-selector-wrapper");
  const tallaBadgeWrapper = document.getElementById("detalle-talla-badge-wrapper");
  const tallaOpcionesBox = document.getElementById("detalle-opciones-talla");
  const requiereSeleccionTalla = esRopa || esSandalia;
  if (tallaOpcionesBox) {
    tallaOpcionesBox.innerHTML = opcionesTalla(producto.categoria).map(opcion => `
      <button type="button" class="boton-talla" data-talla-opcion="${escaparAttr(opcion.valor)}" aria-label="Talla ${escaparAttr(opcion.valor)}" aria-pressed="false" title="Talla ${escaparAttr(opcion.valor)}">${escaparHtml(opcion.etiqueta)}</button>
    `).join("");
  }
  const tallaBotones = tallaOpcionesBox ? tallaOpcionesBox.querySelectorAll("[data-talla-opcion]") : [];
  let tallaSeleccionada = "";
  const tallaEstado = document.getElementById("detalle-talla-estado");
  const colorWrapper = document.getElementById("detalle-color-wrapper");
  if (tallaSelectorWrapper) tallaSelectorWrapper.hidden = !requiereSeleccionTalla;
  if (tallaBadgeWrapper) tallaBadgeWrapper.hidden = requiereSeleccionTalla;
  if (colorWrapper) colorWrapper.hidden = esRopa || esSandalia;

  const tallaBadge = document.getElementById("detalle-talla-badge");
  if (tallaBadge) tallaBadge.textContent = producto.talla || "Unitalla";
  tallaBotones.forEach(boton => {
    boton.addEventListener("click", () => {
      tallaSeleccionada = boton.getAttribute("data-talla-opcion");
      tallaBotones.forEach(opcion => {
        const seleccionado = opcion === boton;
        opcion.classList.toggle("activo", seleccionado);
        opcion.setAttribute("aria-pressed", String(seleccionado));
      });
      if (tallaEstado) tallaEstado.textContent = "";
    });
  });

  const coloresBox = document.getElementById("detalle-colores-lista");
  if (coloresBox && !esRopa && !esSandalia) {
    coloresBox.innerHTML = renderSwatchesDots(producto, true);
    coloresBox.addEventListener("click", (e) => {
      const dot = e.target.closest(".swatch-dot");
      if (!dot) return;
      coloresBox.querySelectorAll(".swatch-dot").forEach(d => d.classList.remove("activo"));
      dot.classList.add("activo");
      const idx = parseInt(dot.getAttribute("data-color-index"), 10);
      colorSeleccionado = producto.colores[idx] || colorSeleccionado;
    });
  }

  const notaWrapper = document.getElementById("detalle-nota-wrapper");
  const notaInput = document.getElementById("detalle-nota-variante");
  if (notaWrapper) notaWrapper.hidden = esRopa || esSandalia || !producto.permiteColorPersonalizado;
  if (notaInput && !esRopa && !esSandalia) {
    notaInput.value = "";
    notaInput.placeholder = "Ej. tono vino, estampado floral…";
    notaInput.addEventListener("input", () => { notaSeleccionada = notaInput.value; });
  }

  function varianteActual() {
    return {
      color: colorSeleccionado,
      talla: requiereSeleccionTalla ? tallaSeleccionada : producto.talla,
      nota: requiereSeleccionTalla ? "" : notaSeleccionada
    };
  }

  function validarTallaSeleccionada() {
    if (!requiereSeleccionTalla || tallaValida(producto.categoria, tallaSeleccionada)) return true;
    if (tallaBotones[0]) tallaBotones[0].focus();
    if (tallaEstado) {
      tallaEstado.textContent = esSandalia
        ? "Selecciona una talla del 23 al 26 para continuar."
        : "Selecciona chica, mediana o grande para continuar.";
    }
    return false;
  }

  let cantidadSeleccionada = 1;
  const cantidadValor = document.getElementById("detalle-cantidad-num");
  const btnRestar = document.getElementById("btn-cant-restar");
  const btnSumar = document.getElementById("btn-cant-sumar");

  if (btnRestar && btnSumar && cantidadValor) {
    btnRestar.addEventListener("click", () => {
      if (cantidadSeleccionada > 1) {
        cantidadSeleccionada--;
        cantidadValor.textContent = cantidadSeleccionada;
      }
    });
    btnSumar.addEventListener("click", () => {
      cantidadSeleccionada++;
      cantidadValor.textContent = cantidadSeleccionada;
    });
  }

  const btnAgregar = document.getElementById("btn-detalle-agregar");
  if (btnAgregar) {
    btnAgregar.addEventListener("click", () => {
      if (!validarTallaSeleccionada()) return;
      agregarAlCarrito(producto.id, cantidadSeleccionada, varianteActual());
    });
  }

  const btnComprarAhora = document.getElementById("btn-detalle-comprar");
  if (btnComprarAhora) {
    btnComprarAhora.addEventListener("click", () => {
      if (!validarTallaSeleccionada()) return;
      const v = varianteActual();
      mostrarTicketModal([{
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: cantidadSeleccionada,
        categoria: producto.categoria,
        color: requiereSeleccionTalla ? "" : v.color ? v.color.nombre : "",
        talla: v.talla || "",
        nota: v.nota || ""
      }], false);
    });
  }
}

function renderizarPaginaCarrito() {
  const listaContainer = document.getElementById("carrito-pagina-lista");
  const resumenContainer = document.getElementById("carrito-pagina-resumen");
  if (!listaContainer || !resumenContainer) return;

  const { totalArticulos, totalPrecio, carrito } = calcularTotalesCarrito();

  if (carrito.length === 0) {
    listaContainer.innerHTML = `
      <div class="sin-resultados" style="padding:60px 20px;">
        <h3>Tu carrito está vacío</h3>
        <p>No tienes productos agregados por el momento.</p>
        <a href="tienda.html" class="btn btn-primario">Ir a la tienda</a>
      </div>`;
    resumenContainer.innerHTML = `
      <div class="carrito-resumen-card">
        <h3>Resumen del pedido</h3>
        <p style="color:var(--color-texto-secundario);font-size:.9rem;">Agrega productos para calcular el total.</p>
      </div>`;
    return;
  }

  listaContainer.innerHTML = `
    <div class="carrito-tabla-box">
      <div class="carrito-tabla-encabezado">
        <h3>Artículos seleccionados (${totalArticulos})</h3>
        <button class="btn btn-sm btn-secundario" data-carrito-accion="vaciar">Vaciar carrito</button>
      </div>
      ${carrito.map(item => {
        const key = escaparAttr(item.key);
        const variante = descripcionVariante(item);
        return `
          <div class="carrito-item-row">
            <img src="${escaparAttr(item.imagen)}" alt="${escaparAttr(item.nombre)}" class="carrito-item-row-img">
            <div>
              <h4 class="carrito-item-nombre">${escaparHtml(item.nombre)}</h4>
              <span class="carrito-item-categoria">${escaparHtml(item.categoria)}</span>
              ${selectorTallaCarrito(item)}
              ${variante ? `<div class="carrito-item-variante">${escaparHtml(variante)}</div>` : ""}
              <div class="carrito-item-unitario">${formatearMoneda(item.precio)} c/u</div>
            </div>
            <div class="drawer-item-cantidad" style="margin-top:0;">
              <button class="btn-cant" data-carrito-accion="restar" data-key="${key}" aria-label="Restar">-</button>
              <span>${item.cantidad}</span>
              <button class="btn-cant" data-carrito-accion="sumar" data-key="${key}" aria-label="Sumar">+</button>
            </div>
            <div class="carrito-item-total">
              <div class="carrito-item-subtotal">${formatearMoneda(item.precio * item.cantidad)}</div>
              <button class="btn-eliminar-item" data-carrito-accion="eliminar" data-key="${key}" title="Quitar">&times; Quitar</button>
            </div>
          </div>`;
      }).join("")}
    </div>`;

  resumenContainer.innerHTML = `
    <div class="carrito-resumen-card">
      <h3>Resumen del pedido</h3>
      <div class="resumen-linea">
        <span>Subtotal</span>
        <span>${formatearMoneda(totalPrecio)}</span>
      </div>
      <div class="resumen-linea">
        <span>Envío</span>
        <span class="resumen-envio">A coordinar por correo</span>
      </div>
      <div class="resumen-linea total">
        <span>Total</span>
        <span>${formatearMoneda(totalPrecio)}</span>
      </div>
      <p class="resumen-nota">Al continuar se generará tu ticket y podrás enviarlo por correo para confirmar el pedido.</p>
      <button class="btn btn-primario btn-bloque" onclick="enviarPedidoDesdeCarrito()">Enviar pedido por correo</button>
    </div>`;
}

function enviarPedidoDesdeCarrito() {
  const carrito = obtenerCarrito();
  if (carrito.length === 0) return;
  mostrarTicketModal(carrito, true);
}

function hayPrendaSinTalla(articulos) {
  return articulos.find(item => opcionesTalla(item.categoria).length > 0 && !tallaValida(item.categoria, item.talla));
}

function construirResumenPedido(articulos, ticketId) {
  const lineas = articulos.map(item => {
    const variante = item.categoria === "Ropa"
      ? `Talla ${item.talla}`
      : item.categoria === "Sandalias"
        ? tallaValida(item.categoria, item.talla) ? `Talla ${item.talla}` : ""
        : [item.color, item.talla, item.nota].filter(Boolean).join(" / ");
    const sufijo = variante ? ` [${variante}]` : "";
    return `${item.cantidad}x ${item.nombre}${sufijo} — ${formatearMoneda(item.precio * item.cantidad)}`;
  });
  const total = articulos.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return `Pedido ${ticketId}\n${lineas.join("\n")}\n\nTotal: ${formatearMoneda(total)}`;
}

function mostrarTicketModal(articulos, vaciarAlCerrar = false) {
  const modal = document.getElementById("ticket-modal-overlay");
  if (!modal) return;

  const prendaSinTalla = hayPrendaSinTalla(articulos);
  if (prendaSinTalla) {
    alert(`Selecciona una talla para ${prendaSinTalla.nombre} antes de continuar.`);
    const selectores = document.querySelectorAll("[data-carrito-talla]");
    const selectorPendiente = Array.from(selectores).find(selector => selector.getAttribute("data-key") === prendaSinTalla.key);
    if (selectorPendiente) selectorPendiente.focus();
    return;
  }

  const total = articulos.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const ticketId = "TK-" + Math.floor(100000 + Math.random() * 900000);
  const fecha = new Date().toLocaleString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const ticketNumeroEl = document.getElementById("ticket-numero");
  const ticketFechaEl = document.getElementById("ticket-fecha");
  const ticketListaEl = document.getElementById("ticket-articulos-lista");
  const ticketTotalEl = document.getElementById("ticket-total-valor");
  const pedidoForm = document.getElementById("pedido-form");

  if (ticketNumeroEl) ticketNumeroEl.textContent = `#${ticketId}`;
  if (ticketFechaEl) ticketFechaEl.textContent = fecha;
  if (ticketTotalEl) ticketTotalEl.textContent = formatearMoneda(total);

  if (ticketListaEl) {
    ticketListaEl.innerHTML = articulos.map(item => {
      const variante = item.categoria === "Ropa"
        ? `Talla ${item.talla}`
        : item.categoria === "Sandalias"
          ? tallaValida(item.categoria, item.talla) ? `Talla ${item.talla}` : ""
          : [item.color, item.talla, item.nota].filter(Boolean).join(" · ");
      return `
        <div class="ticket-articulo-fila">
          <span>
            ${item.cantidad}x ${escaparHtml(item.nombre)}
            ${variante ? `<small class="ticket-articulo-variante">${escaparHtml(variante)}</small>` : ""}
          </span>
          <span>${formatearMoneda(item.precio * item.cantidad)}</span>
        </div>`;
    }).join("");
  }

  if (pedidoForm) {
    pedidoForm.dataset.vaciar = vaciarAlCerrar ? "true" : "false";
    pedidoForm.querySelector("[name='ticket']").value = `#${ticketId}`;
    pedidoForm.querySelector("[name='pedido_fecha']").value = fecha;
    pedidoForm.querySelector("[name='pedido_total']").value = formatearMoneda(total);
    pedidoForm.querySelector("[name='pedido_resumen']").value = construirResumenPedido(articulos, ticketId);

    const estado = document.getElementById("pedido-form-estado");
    if (estado) {
      estado.textContent = "";
      estado.className = "pedido-form-estado";
    }

    const boton = document.getElementById("pedido-form-submit");
    if (boton) {
      boton.disabled = false;
      boton.textContent = "Enviar pedido por correo";
    }

    if (!pedidoForm.dataset.bound) {
      pedidoForm.addEventListener("submit", enviarPedido);
      pedidoForm.dataset.bound = "1";
    }
  }

  modal.classList.add("activo");
  document.body.style.overflow = "hidden";
}

async function enviarPedido(evento) {
  evento.preventDefault();

  const form = evento.currentTarget;
  const estado = document.getElementById("pedido-form-estado");
  const boton = document.getElementById("pedido-form-submit");
  const seleccionado = form.querySelector("input[name='proveedor_envio']:checked");
  const proveedor = (seleccionado ? seleccionado.value : CONFIG_HERFE.proveedorCorreo || "formspree").toLowerCase();
  const endpoint = proveedor === "resend"
    ? CONFIG_HERFE.resendEndpoint
    : CONFIG_HERFE.formspreeEndpoint;

  if (!endpoint || endpoint.includes("TU_ID_FORMSPREE") || endpoint.includes("TU-SUBDOMINIO") || endpoint.includes("TU-WORKER")) {
    if (estado) {
      estado.textContent = proveedor === "resend"
        ? "Falta configurar la URL del Worker de Resend en script.js."
        : "Falta configurar el ID de Formspree en script.js.";
      estado.className = "pedido-form-estado error";
    }
    return;
  }

  if (boton) {
    boton.disabled = true;
    boton.textContent = "Enviando pedido...";
  }
  if (estado) {
    estado.textContent = "";
    estado.className = "pedido-form-estado";
  }

  try {
    const respuesta = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Accept": "application/json"
      },
      body: new FormData(form)
    });
    const resultado = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok || (proveedor === "resend" && resultado.ok !== true)) {
      const detalle = resultado.error || resultado.message || `HTTP ${respuesta.status}`;
      throw new Error(detalle);
    }

    if (estado) {
      const etiquetaProveedor = proveedor === "resend" ? "Resend" : "Formspree";
      estado.textContent = `✓ Pedido enviado vía ${etiquetaProveedor}. Nos pondremos en contacto contigo por correo.`;
      estado.className = "pedido-form-estado success";
    }

    if (form.dataset.vaciar === "true") vaciarCarrito();
    if (boton) boton.textContent = "Pedido enviado";
  } catch (error) {
    console.error("Error al enviar el pedido:", error);
    if (estado) {
      estado.textContent = `No pudimos enviar el pedido (${error.message || "error de red"}).`;
      estado.className = "pedido-form-estado error";
    }
    if (boton) {
      boton.disabled = false;
      boton.textContent = "Enviar pedido por correo";
    }
  }
}

function cerrarTicketModal() {
  const modal = document.getElementById("ticket-modal-overlay");
  if (modal && modal.classList.contains("activo")) {
    modal.classList.remove("activo");
    document.body.style.overflow = "";
  }
}

function copiarCorreoContacto() {
  const correo = CONFIG_HERFE.correoContacto;
  const el = document.getElementById("contacto-copiado-msg");

  function mostrar(mensaje) {
    if (!el) return;
    el.textContent = mensaje;
    el.classList.add("visible");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("visible"), 2800);
  }

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(correo)
      .then(() => mostrar("✓ Correo copiado"))
      .catch(() => mostrar("Copia manual: " + correo));
    return;
  }

  const area = document.createElement("textarea");
  area.value = correo;
  area.setAttribute("readonly", "readonly");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
    mostrar("✓ Correo copiado");
  } catch (e) {
    mostrar("Copia manual: " + correo);
  }
  document.body.removeChild(area);
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarHeader();
  actualizarVistasCarrito();
  inicializarCarrusel({
    trackId: "carrusel-track",
    prevId: "carrusel-btn-prev",
    nextId: "carrusel-btn-next",
    dotsId: "carrusel-dots",
    filtro: productos => productos.filter(p => p.destacado),
    conBadge: true
  });
  inicializarCarrusel({
    trackId: "mas-carrusel-track",
    prevId: "mas-carrusel-btn-prev",
    nextId: "mas-carrusel-btn-next",
    dotsId: "mas-carrusel-dots",
    filtro: productos => productos.filter(p => !p.destacado),
    conBadge: false
  });
  inicializarTienda();
  inicializarDetalleProducto();

  const btnDrawerCheckout = document.getElementById("btn-drawer-checkout");
  if (btnDrawerCheckout) {
    btnDrawerCheckout.addEventListener("click", () => {
      const carrito = obtenerCarrito();
      if (carrito.length > 0) {
        const prendaSinTalla = hayPrendaSinTalla(carrito);
        if (prendaSinTalla) {
          alert(`Selecciona una talla para ${prendaSinTalla.nombre} antes de continuar.`);
          const selectorPendiente = Array.from(document.querySelectorAll("[data-carrito-talla]"))
            .find(boton => boton.getAttribute("data-key") === prendaSinTalla.key);
          if (selectorPendiente) selectorPendiente.focus();
          return;
        }
        cerrarCarritoDrawer();
        mostrarTicketModal(carrito, true);
      }
    });
  }

  const btnCerrarTicket = document.getElementById("btn-cerrar-ticket");
  const modalOverlay = document.getElementById("ticket-modal-overlay");
  if (btnCerrarTicket) btnCerrarTicket.addEventListener("click", cerrarTicketModal);
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) cerrarTicketModal();
    });
  }
});
