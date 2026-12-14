const CATEGORIAS = ["Ropa", "Sandalias"];

const PALETA = {
  negro: { nombre: "Negro", hex: "#141413" },
  hueso: { nombre: "Hueso", hex: "#E7E0D3" },
  blanco: { nombre: "Blanco", hex: "#F5F3EE" },
  cafe: { nombre: "Café", hex: "#6F4E37" },
  camel: { nombre: "Camel", hex: "#B08968" },
  beige: { nombre: "Beige", hex: "#D8C3A5" },
  terracota: { nombre: "Terracota", hex: "#C85A32" },
  azul: { nombre: "Azul", hex: "#2F4A6B" },
  verde: { nombre: "Verde", hex: "#4E6B4A" },
  rosa: { nombre: "Rosa", hex: "#C98B8B" },
  vino: { nombre: "Vino", hex: "#6E2B3A" },
  gris: { nombre: "Gris", hex: "#8A8A85" },
  amarillo: { nombre: "Amarillo", hex: "#D9B65A" },
  morado: { nombre: "Morado", hex: "#5B4B6E" }
};

const PRODUCTOS = [
  {
    id: 1,
    nombre: "Pantalón Pijama",
    categoria: "Ropa",
    precio: 160,
    precioAnterior: null,
    destacado: true,
    imagenes: ["assets/img/Pantalon Pijama.png"],
    descripcionCorta: "Pantalón de pijama suave y fresco, ideal para descansar con estilo todos los días.",
    descripcionLarga: "Confeccionado en tela ligera de tacto suave, con cintura elástica y caída relajada para máxima comodidad. Disponible en varios colores para combinar con tus tops favoritos.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.cafe, PALETA.terracota, PALETA.azul, PALETA.rosa],
    permiteColorPersonalizado: true
  },
  {
    id: 2,
    nombre: "Pijama Short / Pantalón",
    categoria: "Ropa",
    precio: 110,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Pijama Short - Pantalon.png"],
    descripcionCorta: "Set de pijama versátil con opción de short o pantalón, perfecto para clima cálido.",
    descripcionLarga: "Tela fresca y elástica que acompaña el movimiento sin apretar. Elige tu color y arma el conjunto que mejor va con tu rutina de descanso.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.gris, PALETA.cafe, PALETA.azul, PALETA.rosa],
    permiteColorPersonalizado: true
  },
  {
    id: 3,
    nombre: "Conjunto Azul",
    categoria: "Ropa",
    precio: 120,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Conjunto Azul.png"],
    descripcionCorta: "Conjunto de dos piezas en tono azul, limpio y fácil de combinar.",
    descripcionLarga: "Piezas de corte cómodo pensadas para el día a día. El azul profundo aporta un look sereno y versátil; disponible en talla unitalla.",
    talla: "Unitalla",
    colores: [PALETA.azul],
    permiteColorPersonalizado: false
  },
  {
    id: 4,
    nombre: "Falda Unitalla Varios Colores",
    categoria: "Ropa",
    precio: 130,
    precioAnterior: null,
    destacado: true,
    imagenes: ["assets/img/Falda Unitalla Varios Colores.png"],
    descripcionCorta: "Falda unitalla de caída fluida y cintura elástica, en una paleta de colores para cada ocasión.",
    descripcionLarga: "Su corte versátil estiliza la silueta y se adapta a distintas tallas. Combínala con sandalias o sneakers para un look fresco y natural.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.cafe, PALETA.terracota, PALETA.azul, PALETA.verde, PALETA.rosa, PALETA.vino],
    permiteColorPersonalizado: true
  },
  {
    id: 5,
    nombre: "Falda Café 8 Colores",
    categoria: "Ropa",
    precio: 150,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Falda Cafe 8 Colores.png"],
    descripcionCorta: "Falda en tono café con ocho opciones de color para elegir tu favorito.",
    descripcionLarga: "Tela cómoda y caída suave que se mueve contigo. Una pieza atemporal que funciona igual de bien en el día a día o en una salida casual.",
    talla: "Unitalla",
    colores: [PALETA.cafe, PALETA.beige, PALETA.camel, PALETA.negro, PALETA.terracota, PALETA.vino, PALETA.verde, PALETA.gris],
    permiteColorPersonalizado: false
  },
  {
    id: 6,
    nombre: "Shorts Varios Colores",
    categoria: "Ropa",
    precio: 100,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Shorts Varios Colores.png"],
    descripcionCorta: "Shorts cómodos y frescos, con cintura elástica y varios colores disponibles.",
    descripcionLarga: "Perfectos para el calor y para combinar con cualquier top. Su tejido ligero y el corte relajado los vuelven un básico de temporada.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.cafe, PALETA.terracota, PALETA.azul, PALETA.rosa],
    permiteColorPersonalizado: true
  },
  {
    id: 7,
    nombre: "Conjunto Pijama Hombre Varios Colores",
    categoria: "Ropa",
    precio: 120,
    precioAnterior: null,
    destacado: true,
    imagenes: ["assets/img/Conjunto Pijama Hombre Varios Colores.png"],
    descripcionCorta: "Conjunto de pijama para hombre, cómodo y con varios colores para elegir.",
    descripcionLarga: "Camiseta de manga corta y pantalón de corte relajado en tela suave. Pensado para descansar sin sacrificar estilo.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.gris, PALETA.azul, PALETA.vino, PALETA.verde],
    permiteColorPersonalizado: true
  },
  {
    id: 8,
    nombre: "Shorts Varios Colores Dama",
    categoria: "Ropa",
    precio: 70,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Shorts Varios Colores Dama.png", "assets/img/Short Varios Colores Dama.png"],
    descripcionCorta: "Shorts de dama ligeros y versátiles, disponibles en varios colores.",
    descripcionLarga: "Cintura elástica y tejido fresco para acompañarte en los días cálidos. Un básico fácil de combinar a un precio accesible.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.rosa, PALETA.hueso, PALETA.terracota, PALETA.azul, PALETA.morado],
    permiteColorPersonalizado: true
  },
  {
    id: 9,
    nombre: "Pantalón Negro Varios Colores",
    categoria: "Ropa",
    precio: 130,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Pantalones Dama Negro.png"],
    descripcionCorta: "Pantalón de corte cómodo en negro y otros colores esenciales.",
    descripcionLarga: "Una pieza versátil que se adapta a looks casuales y arreglados. Tela con caída suave y cintura cómoda para usar todo el día.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.cafe, PALETA.gris, PALETA.azul, PALETA.vino],
    permiteColorPersonalizado: true
  },
  {
    id: 10,
    nombre: "Pijama Hombre",
    categoria: "Ropa",
    precio: 150,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Pijama Hombre.png"],
    descripcionCorta: "Pijama para hombre en tela suave, pensado para el descanso diario.",
    descripcionLarga: "Corte relajado y acabados cómodos que no aprietan. Disponible en colores sobrios y fáciles de combinar.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.gris, PALETA.azul, PALETA.vino],
    permiteColorPersonalizado: true
  },
  {
    id: 11,
    nombre: "Vestido Primavera",
    categoria: "Ropa",
    precio: 130,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Vestido Primavera.png"],
    descripcionCorta: "Vestido ligero de inspiración primaveral, con caída fresca y femenina.",
    descripcionLarga: "Ideal para días cálidos y salidas casuales. Combínalo con sandalias para un look natural; elige entre varios tonos y estampados.",
    talla: "Unitalla",
    colores: [PALETA.terracota, PALETA.rosa, PALETA.hueso, PALETA.verde, PALETA.amarillo],
    permiteColorPersonalizado: true
  },
  {
    id: 12,
    nombre: "Pantalón Dama Colores",
    categoria: "Ropa",
    precio: 150,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Pantalon Dama Colores 2.png", "assets/img/Pantalon Dama Colores 3.png"],
    descripcionCorta: "Pantalón de dama con cintura cómoda y variedad de colores.",
    descripcionLarga: "Corte favorecedor y tela suave que acompaña el movimiento. Una pieza funcional para armar outfits de todos los días.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.cafe, PALETA.azul, PALETA.vino],
    permiteColorPersonalizado: true
  },
  {
    id: 13,
    nombre: "Poncho Cuadros Varios Colores",
    categoria: "Ropa",
    precio: 350,
    precioAnterior: null,
    destacado: true,
    imagenes: ["assets/img/Poncho Cuadros Varios Colores.png"],
    descripcionCorta: "Poncho de cuadros con textura cálida y varios colores disponibles.",
    descripcionLarga: "Una prenda statement que abriga y aporta personalidad. Perfecta para capas en temporada fresca, con caída amplia y cómoda.",
    talla: "Unitalla",
    colores: [PALETA.terracota, PALETA.beige, PALETA.cafe, PALETA.verde, PALETA.vino, PALETA.gris],
    permiteColorPersonalizado: true
  },
  {
    id: 14,
    nombre: "Poncho / Cuello",
    categoria: "Ropa",
    precio: 300,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Poncho - Cuello.png"],
    descripcionCorta: "Poncho con cuello amplio, cálido y versátil para combinar en capas.",
    descripcionLarga: "Tejido de tacto suave y diseño envolvente que realza cualquier look. Disponible en tonos neutros y profundos.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.cafe, PALETA.camel, PALETA.azul],
    permiteColorPersonalizado: true
  },
  {
    id: 15,
    nombre: "Sudadera Colores",
    categoria: "Ropa",
    precio: 250,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Sudadera Colores.png", "assets/img/Sudadera Colores 2.png"],
    descripcionCorta: "Sudadera cómoda de corte relajado, con varios colores para elegir.",
    descripcionLarga: "Ideal para días frescos y looks casuales. Tela suave por dentro y puños cómodos que conservan la forma.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.terracota, PALETA.azul, PALETA.verde, PALETA.rosa],
    permiteColorPersonalizado: true
  },
  {
    id: 16,
    nombre: "Pants Varios Colores",
    categoria: "Ropa",
    precio: 390,
    precioAnterior: null,
    destacado: true,
    imagenes: ["assets/img/Pants Varios Colores.png"],
    descripcionCorta: "Pants de corte deportivo y cómodo, disponible en varios colores.",
    descripcionLarga: "Cintura elástica y caída relajada para moverte con libertad. Una pieza que combina comodidad y estilo urbano.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.gris, PALETA.cafe, PALETA.azul, PALETA.vino],
    permiteColorPersonalizado: true
  },
  {
    id: 17,
    nombre: "Pants Aterciopelado",
    categoria: "Ropa",
    precio: 180,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Pants Aterciopelado.png", "assets/img/Pants Aterciopelado 2.png"],
    descripcionCorta: "Pants de textura aterciopelada, suave y con un acabado especial.",
    descripcionLarga: "El brillo sutil del aterciopelado le da un toque elegante al look casual. Cómodo para usar de día o de noche.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.vino, PALETA.azul, PALETA.verde, PALETA.cafe],
    permiteColorPersonalizado: true
  },
  {
    id: 18,
    nombre: "Sudadera Felpa",
    categoria: "Ropa",
    precio: 300,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Sudadera Felpa.png"],
    descripcionCorta: "Sudadera de felpa cálida y suave, ideal para los días fríos.",
    descripcionLarga: "Interior afelpado que abriga sin peso extra. Corte cómodo y colores versátiles para usar todo el invierno.",
    talla: "Unitalla",
    colores: [PALETA.negro, PALETA.hueso, PALETA.cafe, PALETA.rosa, PALETA.azul],
    permiteColorPersonalizado: true
  },
  {
    id: 19,
    nombre: "Sandalias",
    categoria: "Sandalias",
    precio: 180,
    precioAnterior: null,
    destacado: true,
    imagenes: ["assets/img/Sandalias.png", "assets/img/Sandalias 2.png", "assets/img/Sandalias 3.png", "assets/img/Sandalias4.png", "assets/img/Sandalias 5.png", "assets/img/Sandalias 6.png", "assets/img/Sandalias 7.png", "assets/img/Sandalias 8.png", "assets/img/Sandalias 9.png", "assets/img/Sandalias 10.png", "assets/img/Sandalias 11.png", "assets/img/Sandalias 12.png", "assets/img/Sandalias 13.png"],
    descripcionCorta: "Sandalias cómodas y versátiles, disponibles en talla 23 a 26 MX y varios colores.",
    descripcionLarga: "Diseño ligero para el día a día, con sujeción cómoda y acabados cuidados. Consulta disponibilidad de talla y color antes de confirmar tu pedido.",
    talla: "23 a 26 MX (Consultar)",
    colores: [PALETA.negro, PALETA.cafe, PALETA.hueso, PALETA.terracota, PALETA.azul],
    permiteColorPersonalizado: true
  },
  {
    id: 20,
    nombre: "Sandalias Plásticas",
    categoria: "Sandalias",
    precio: 130,
    precioAnterior: null,
    destacado: false,
    imagenes: ["assets/img/Plasticas.png", "assets/img/Plasticas 2.png", "assets/img/Plasticas 3.png", "assets/img/Plasticas 4.png", "assets/img/Plasticas 5.png", "assets/img/Plasticas 6.png", "assets/img/Plasticas 7.png", "assets/img/Plasticas 8.png", "assets/img/Plasticas 9.png", "assets/img/Plasticas 10.png", "assets/img/Plasticas 11.png", "assets/img/Plasticas 12.png", "assets/img/Plasticas 13.png", "assets/img/Plasticas 14.png", "assets/img/Plasticas 15.png"],
    descripcionCorta: "Sandalias plásticas ligeras y resistentes, prácticas para el uso diario.",
    descripcionLarga: "Fáciles de limpiar y cómodas para el calor. Disponibles en talla 23 a 26 MX; consulta colores y existencias.",
    talla: "23 a 26 MX (Consultar)",
    colores: [PALETA.negro, PALETA.blanco, PALETA.rosa, PALETA.azul, PALETA.terracota],
    permiteColorPersonalizado: true
  }
];

function obtenerProductoPorId(id) {
  return PRODUCTOS.find(p => p.id === parseInt(id, 10)) || null;
}

function filtrarProductos({ termino = "", categoria = "" } = {}) {
  let resultados = PRODUCTOS;

  if (categoria && categoria.trim() !== "" && categoria !== "Todas") {
    resultados = resultados.filter(p => p.categoria.toLowerCase() === categoria.toLowerCase());
  }

  if (termino && termino.trim() !== "") {
    const query = termino.toLowerCase().trim();
    resultados = resultados.filter(p =>
      p.nombre.toLowerCase().includes(query) ||
      p.categoria.toLowerCase().includes(query) ||
      p.descripcionCorta.toLowerCase().includes(query)
    );
  }

  return resultados;
}

function formatearMoneda(monto) {
  return `$${Number(monto).toFixed(2)} MXN`;
}
