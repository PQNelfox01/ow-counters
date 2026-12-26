const CUPOS = { Tank: 1, Damage: 2, Support: 2 };

// Con cuántos counters al frente conviene reemplazar a un héroe propio
const COUNTERS_PARA_REEMPLAZAR = 2;

const ICONO_REEMPLAZAR =
  '<svg class="reemplazo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4V1L8 5l4 4V6a6 6 0 0 1 6 6c0 1-.25 1.97-.7 2.8l1.46 1.46A8 8 0 0 0 12 4zm0 14a6 6 0 0 1-6-6c0-1 .25-1.97.7-2.8L5.24 7.74A8 8 0 0 0 12 20v3l4-4-4-4z"/></svg>';

const ICONOS = {
  Tank: '<path d="M4 3h16v9c0 5-4 8-8 10-4-2-8-5-8-10z"/>',
  Damage:
    '<path d="M3 8c0-3 1-5 2.5-6C7 3 8 5 8 8v10H3zM9.5 8c0-3 1-5 2.5-6 1.5 1 2.5 3 2.5 6v10h-5zM16 8c0-3 1-5 2.5-6C20 3 21 5 21 8v10h-5zM3 19.5h5V22H3zM9.5 19.5h5V22h-5zM16 19.5h5V22h-5z"/>',
  Support: '<path d="M8.5 2h7v6.5H22v7h-6.5V22h-7v-6.5H2v-7h6.5z"/>',
};

const selectores = document.querySelectorAll(".selector");
const resultado = document.querySelector("#resultado");
const recomendado = document.querySelector("#recomendado");
const paginas = document.querySelector("#paginas");
const verEstadisticas = document.querySelector("#ver-estadisticas");
const vista = document.querySelector("#vista");
const buscar = document.querySelector("#buscar");
const botonesRol = document.querySelectorAll("[data-rol]");
const botonesModo = document.querySelectorAll("[data-modo]");

const enemigos = new Set();
const equipo = new Set();
const listas = { enemigos, equipo };
let miRol = "";

// En celular se desliza entre tres páginas: equipo, estadísticas y enemigos
const enCelular = matchMedia("(max-width: 900px)");
// En celular se empieza en estadísticas, con tu equipo a un lado y los rivales al otro
let pagina = enCelular.matches ? "estadisticas" : "enemigos";
let marcando = enCelular.matches ? equipo : enemigos;

const botonesHeroe = () => document.querySelectorAll(".selector .rol button");

// En celular cada equipo tiene su propio selector; en escritorio hay uno para ambos
const listaDe = (selector) =>
  enCelular.matches ? listas[selector.dataset.selector] : marcando;

const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const rolDe = (heroe) =>
  Object.keys(HEROES).find((rol) => HEROES[rol].includes(heroe));

const subrolDe = (heroe) =>
  Object.entries(SUBROLES[rolDe(heroe)]).find(([, heroes]) =>
    heroes.includes(heroe),
  )[0];

const icono = (rol) =>
  `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[rol]}</svg>`;

const retrato = (heroe) =>
  `<img src="img/${normalizar(heroe)}.png" alt="" draggable="false" onerror="this.remove()">`;

const countersDe = (heroe) => COUNTERS[heroe] || [];

const amenazasDe = (heroe) =>
  countersDe(heroe).filter((counter) => enemigos.has(counter));

const convieneReemplazar = (heroe) =>
  amenazasDe(heroe).length >= COUNTERS_PARA_REEMPLAZAR;

const puntaje = (heroe) =>
  [...enemigos].filter((enemigo) => countersDe(enemigo).includes(heroe))
    .length - amenazasDe(heroe).length;

const ordenar = (heroes) =>
  [...heroes].sort(
    (a, b) => puntaje(b) - puntaje(a) || equipo.has(b) - equipo.has(a),
  );

const signo = (n) => (n > 0 ? `+${n}` : `${n}`);

// Verde: a favor de tu equipo. Rojo: en contra.
const tono = (n) => (n > 0 ? "favor" : n < 0 ? "contra" : "");

const mini = (heroe, puntos, clase = tono(puntos), encima = "") => `
  <span class="mini ${clase}">
    <span class="cuadro">
      ${retrato(heroe)}${encima}
      ${puntos === undefined ? "" : `<b>${signo(puntos)}</b>`}
    </span>
    ${heroe}
  </span>`;

const minisConPuntaje = (heroes) =>
  heroes.map((heroe) => mini(heroe, puntaje(heroe))).join("");

const filaMinis = (inicio, contenido) =>
  `<div class="enfrentamiento">${inicio}<div class="minis">${contenido}</div></div>`;

const aviso = (texto, botones = "") =>
  `<div class="aviso"><p>${texto}</p>${botones}</div>`;

// En celular, con los equipos sin completar, el aviso lleva a las páginas de los lados
function botonesIr() {
  const ir = (pagina, texto) =>
    `<button data-ir="${pagina}">${texto}</button>`;
  const conEquipo = !miRol && !equipo.size;
  return `<div class="ir">${conEquipo ? ir("equipo", "‹ Mi equipo") : ""}${ir("enemigos", "Rivales ›")}</div>`;
}

const caja = (titulo, contenido, clase = "") =>
  `<div class="caja ${clase}"><h2>${titulo}</h2>${contenido}</div>`;

const botonHeroe = (heroe) => `
  <button data-heroe="${heroe}" aria-pressed="false" aria-label="${heroe}">
    ${retrato(heroe)}
    <span>${heroe}</span>
  </button>`;

const bloqueSubrol = ([subrol, heroes]) => `
  <div class="subrol">
    <div class="fichas">${heroes.map(botonHeroe).join("")}</div>
    <h3><span>${subrol}</span></h3>
  </div>`;

function pintarHeroes() {
  const html = Object.entries(SUBROLES)
    .map(([rol, subroles]) => {
      const bloques = Object.entries(subroles).map(bloqueSubrol);
      return `
        <div class="rol">
          <h2>${icono(rol)} ${rol}</h2>
          <div class="fila">${bloques.slice(0, 2).join("")}</div>
          <div class="fila">${bloques.slice(2).join("")}</div>
        </div>`;
    })
    .join("");
  const puntos = Object.keys(SUBROLES)
    .map(
      (rol, i) =>
        `<button data-numero="${i}" aria-label="Ver ${rol}"><span></span></button>`,
    )
    .join("");
  selectores.forEach((selector) => {
    selector.innerHTML = `${html}<div class="puntos-rol">${puntos}</div>`;
    mostrarRol(selector, 0);
  });
}

function mostrarVista(heroe) {
  vista.innerHTML = heroe
    ? `<b>${heroe}</b><span>${subrolDe(heroe)} ${icono(rolDe(heroe))}</span>`
    : "<i>VS</i>";
}

const viendoEstadisticas = () =>
  enCelular.matches && pagina === "estadisticas";

function pintarControles() {
  botonesRol.forEach((boton) => {
    boton.classList.toggle("activo", boton.dataset.rol === miRol);
  });

  botonesModo.forEach((boton) => {
    const lista = listas[boton.dataset.modo];
    boton.hidden = lista === equipo && miRol !== "";
    boton.classList.toggle("activo", lista === marcando && !viendoEstadisticas());
    boton.querySelector("b").textContent = lista.size;
  });
  verEstadisticas.classList.toggle("activo", viendoEstadisticas());

  selectores.forEach((selector) => {
    const lista = listaDe(selector);
    selector.querySelectorAll(".rol button").forEach((boton) => {
      const activo = lista.has(boton.dataset.heroe);
      boton.classList.toggle("activo", activo);
      boton.setAttribute("aria-pressed", activo);
    });
  });
}

// Compara a un héroe marcado con los del otro equipo
function duelos(heroe, grupo) {
  const otros = [...listas[grupo === "equipo" ? "enemigos" : "equipo"]];
  const vence = otros.filter((otro) => countersDe(otro).includes(heroe));
  const pierde = otros.filter((otro) => countersDe(heroe).includes(otro));
  const esMio = grupo === "equipo";
  const puntos = (heroes, clase) => `<i class="${clase}"></i>`.repeat(heroes.length);
  const texto = (inicio, heroes) =>
    heroes.length ? `${inicio} ${heroes.join(", ")}. ` : "";
  return {
    clase: tono((vence.length - pierde.length) * (esMio ? 1 : -1)),
    puntos:
      puntos(vence, esMio ? "favor" : "contra") +
      puntos(pierde, esMio ? "contra" : "favor"),
    detalle: texto("Counterea a", vence) + texto("Lo counterea", pierde),
  };
}

function puestoOcupado(heroe, grupo) {
  const { clase, puntos, detalle } = miRol
    ? { clase: "", puntos: "", detalle: "" }
    : duelos(heroe, grupo);
  // Sin ningún duelo a favor ni en contra, un punto gris
  const reemplazar = grupo === "equipo" && convieneReemplazar(heroe);
  const consejo = reemplazar ? "Conviene reemplazarlo. " : "";
  const accion =
    marcando === listas[grupo] ? `Clic: quitar a ${heroe}` : "Clic: armar este equipo";
  return `
    <button class="puesto ${clase}" data-quitar="${heroe}" title="${consejo}${detalle}${accion}">
      <span class="hexagono">${retrato(heroe)}${reemplazar ? ICONO_REEMPLAZAR : ""}</span>
      <span class="nombre">${heroe}</span>
      <span class="puntos">${puntos || '<i class="parejo"></i>'}</span>
    </button>`;
}

function pintarElegidos() {
  const puestos = (grupo) =>
    Object.entries(CUPOS).flatMap(([rol, cupo]) => {
      const heroes = [...listas[grupo]].filter((h) => rolDe(h) === rol);
      return Array.from({ length: cupo }, (_, i) =>
        heroes[i]
          ? puestoOcupado(heroes[i], grupo)
          : `<div class="puesto"><span class="hexagono">${icono(rol)}</span></div>`,
      );
    });

  const pintar = (titulo, grupo) => {
    const zona = paginas.querySelector(`.${grupo}`);
    zona.classList.toggle(
      "activa",
      enCelular.matches || marcando === listas[grupo],
    );
    zona.innerHTML = `<h2>${titulo}</h2>${puestos(grupo).join("")}`;
  };

  pintar("Rivales", "enemigos");
  pintar("Tu equipo", "equipo");

  // En celular, con los 5 héroes elegidos el borde hacia las estadísticas se ilumina
  for (const grupo of ["equipo", "enemigos"]) {
    paginas
      .querySelector(`[data-pagina=${grupo}]`)
      .classList.toggle("completa", enCelular.matches && listas[grupo].size === 5);
  }
  paginas.querySelector("[data-pagina=equipo]").hidden = miRol !== "";
}

function consejosPorEnemigo() {
  const lineas = [...enemigos].map((enemigo) => {
    const counters = countersDe(enemigo).filter(
      (heroe) => !miRol || rolDe(heroe) === miRol,
    );
    const vacio = miRol ? "nadie de tu rol" : "sin datos";
    return filaMinis(
      mini(enemigo),
      minisConPuntaje(counters) || vacio,
    );
  });
  return caja("Contra cada enemigo", lineas.join(""), "caja-rivales");
}

function consejosDeEquipo() {
  if (!equipo.size) return "";

  const lineas = [...equipo].map((propio) => {
    const amenazas = amenazasDe(propio);
    const cambios = ordenar(HEROES[rolDe(propio)])
      .filter((h) => !equipo.has(h) && puntaje(h) > puntaje(propio))
      .slice(0, 3);
    // Cada línea: etiqueta en una columna fija y, a su lado, los héroes o un texto corto
    const linea = (etiqueta, contenido, clase = "") =>
      `<div class="linea"><span class="etiqueta ${clase}">${etiqueta}</span><div class="grupo">${contenido}</div></div>`;
    const estado = amenazas.length
      ? linea("Lo counterea", amenazas.map((h) => mini(h, undefined, "contra")).join(""), "contra")
      : linea("Lo counterea", `<span class="texto favor">Nadie</span>`);
    const sugerencia = cambios.length
      ? linea("Opciones", minisConPuntaje(cambios))
      : linea("Opciones", `<span class="texto favor">Puede quedarse</span>`);
    return filaMinis(mini(propio, puntaje(propio)), estado + sugerencia);
  });
  return caja("Tu equipo, uno por uno", lineas.join(""), "propia");
}

function mejoresPicks() {
  const picks = ordenar(HEROES[miRol]).slice(0, 3);
  return caja(
    "Tus mejores picks",
    `<div class="grupos">${minisConPuntaje(picks)}</div>`,
    "destacada",
  );
}

// Misma tarjeta que los equipos de arriba: los 5 en una fila, la clase encima y el puntaje en la esquina
function equipoRecomendado() {
  const puestos = Object.entries(CUPOS).flatMap(([rol, cupo]) =>
    ordenar(HEROES[rol])
      .slice(0, cupo)
      .map((heroe) => {
        const puntos = puntaje(heroe);
        return `
          <div class="puesto ${tono(puntos)}" title="${heroe}: ${signo(puntos)}">
            <span class="con-nota"><span class="hexagono">${retrato(heroe)}</span><b>${signo(puntos)}</b></span>
            <span class="nombre">${heroe}</span>
            <span class="puntos">${icono(rol)}</span>
          </div>`;
      }),
  );
  return `<div class="alineacion recomendada"><h2>Equipo recomendado</h2>${puestos.join("")}</div>`;
}

// Enfrentamientos: tu equipo a la izquierda y los rivales a la derecha, de Tank a Support.
// Solo se traza una línea donde hay ventaja: verde si tu héroe le gana a ese rival,
// roja si ese rival lo counterea.
const ORDEN_ROLES = Object.keys(CUPOS);
const porRol = (heroes) =>
  [...heroes].sort((a, b) => ORDEN_ROLES.indexOf(rolDe(a)) - ORDEN_ROLES.indexOf(rolDe(b)));

function cruces() {
  if (!equipo.size || !enemigos.size) return "";
  const filas = Math.max(equipo.size, enemigos.size);
  const columna = (heroes, lado) =>
    `<div class="lado ${lado}">${porRol(heroes)
      .map((heroe) => {
        // En hexágono, como en las alineaciones, y con el aviso si conviene reemplazarlo
        const aviso = lado === "propio" && convieneReemplazar(heroe) ? ICONO_REEMPLAZAR : "";
        return `<div data-cruce="${heroe}">${mini(heroe, undefined, lado === "propio" ? "aliado" : "rival", aviso)}</div>`;
      })
      .join("")}</div>`;
  return caja(
    "Enfrentamientos",
    `<div class="cruces" style="--filas: ${filas}">${columna(equipo, "propio")}<svg class="trazos" aria-hidden="true"></svg>${columna(enemigos, "rival")}</div>`,
    "caja-cruces",
  );
}

// Las líneas se trazan con las posiciones reales de los retratos, en píxeles
function trazarCruces() {
  for (const contenedor of document.querySelectorAll(".cruces")) {
    const svg = contenedor.querySelector(".trazos");
    const marco = svg.getBoundingClientRect();
    if (!marco.width) continue;
    const altura = (lado) =>
      Object.fromEntries(
        [...contenedor.querySelectorAll(`.${lado} [data-cruce]`)].map((fila) => {
          const cuadro = fila.querySelector(".cuadro").getBoundingClientRect();
          return [fila.dataset.cruce, cuadro.top + cuadro.height / 2 - marco.top];
        }),
      );
    const izquierda = altura("propio");
    const derecha = altura("rival");
    // Las líneas empiezan y terminan a 10px del borde de cada retrato, igual en ambos lados
    const borde = {};
    for (const fila of contenedor.querySelectorAll("[data-cruce]")) {
      const cuadro = fila.querySelector(".cuadro").getBoundingClientRect();
      const propio = fila.closest(".propio");
      borde[`${propio ? "p" : "r"}:${fila.dataset.cruce}`] =
        (propio ? cuadro.right + 10 : cuadro.left - 10) - marco.left;
    }
    const w = marco.width;
    const lineas = [];
    for (const [propio, ya] of Object.entries(izquierda)) {
      for (const [rival, yb] of Object.entries(derecha)) {
        if (countersDe(rival).includes(propio)) lineas.push({ gana: true, propio, rival, ya, yb });
        if (countersDe(propio).includes(rival)) lineas.push({ gana: false, propio, rival, ya, yb });
      }
    }
    // Cada retrato tiene 5 puntos de salida: el centro y dos a cada lado. Sus líneas usan los
    // del medio: una sola sale del centro, tres usan el centro y los vecinos; si son pares
    // quedan parejas a ambos lados del centro. Se ordenan según la altura del otro extremo
    // para que no se crucen. Así, dos héroes frente a frente se unen con una línea recta.
    const centros = Object.values(izquierda).concat(Object.values(derecha)).sort((x, y) => x - y);
    const fila = Math.max(...centros.slice(1).map((y, i) => y - centros[i]).filter((d) => d > 8), 40);
    const paso = Math.min(6, Math.min(fila, marco.height) / 9);
    const repartir = (lado, alturaPropia, alturaOtra, otro) => {
      const grupos = {};
      for (const l of lineas) (grupos[l[lado]] ??= []).push(l);
      for (const suyas of Object.values(grupos)) {
        suyas.sort((x, y) => x[alturaOtra] - y[alturaOtra] || x[otro].localeCompare(y[otro]) || x.gana - y.gana);
        const n = suyas.length;
        const separacion = n > 5 ? (4 * paso) / (n - 1) : paso;
        suyas.forEach((l, i) => {
          l[lado === "propio" ? "a" : "b"] = l[alturaPropia] + (i - (n - 1) / 2) * separacion;
        });
      }
    };
    repartir("propio", "ya", "yb", "rival");
    repartir("rival", "yb", "ya", "propio");
    // Líneas rectas de punto a punto: verde si tu héroe gana, roja si lo counterean
    const trazos = lineas.map(
      (l) =>
        `<line class="${l.gana ? "gana" : "pierde"}" x1="${borde[`p:${l.propio}`]}" y1="${l.a}" x2="${borde[`r:${l.rival}`]}" y2="${l.b}"/>`,
    );
    svg.setAttribute("viewBox", `0 0 ${w} ${marco.height}`);
    svg.innerHTML = trazos.join("");
  }
}
const observarCruces = new ResizeObserver(trazarCruces);
document.fonts?.ready.then(trazarCruces);

function pintarResultado() {
  if (!enemigos.size) {
    recomendado.innerHTML = "";
    const texto = equipo.size
      ? "Ahora marca al equipo enemigo."
      : enCelular.matches
        ? "Desliza para marcar los equipos."
        : "Marca un enemigo para ver sus counters.";
    resultado.innerHTML = aviso(texto, enCelular.matches ? botonesIr() : "");
    return;
  }

  recomendado.innerHTML = miRol ? mejoresPicks() : equipoRecomendado();
  resultado.innerHTML =
    cruces() + (miRol ? "" : consejosDeEquipo()) + consejosPorEnemigo();
  observarCruces.disconnect();
  // Se vuelve a trazar si cambia el tamaño de la tarjeta, de las columnas o de la zona de
  // líneas (por ejemplo cuando termina de cargar la fuente y los nombres cambian de ancho)
  document
    .querySelectorAll(".cruces, .cruces .lado, .cruces .trazos")
    .forEach((elemento) => observarCruces.observe(elemento));
  trazarCruces();
}

// El CSS ya ajusta todo a la ventana. Esto cubre combinaciones con textos muy largos.
function evitarScroll() {
  const raiz = document.documentElement;
  raiz.style.fontSize = "";
  if (innerWidth <= 1100) return;
  for (let i = 0; i < 4 && raiz.scrollHeight > innerHeight; i++) {
    const tamano = parseFloat(getComputedStyle(raiz).fontSize);
    const nuevo = (tamano * innerHeight) / raiz.scrollHeight;
    raiz.style.fontSize = `${Math.max(9, nuevo - 0.02)}px`;
  }
}

function actualizar() {
  pintarControles();
  pintarElegidos();
  pintarResultado();
  evitarScroll();
  guardar();
  document.querySelectorAll(".rol.visible").forEach(ajustarRol);
}

// Los equipos y el modo de juego se guardan en el navegador: al recargar siguen ahí
const GUARDADO = "ow-counters";

function guardar() {
  const datos = { enemigos: [...enemigos], equipo: [...equipo], miRol };
  try {
    localStorage.setItem(GUARDADO, JSON.stringify(datos));
  } catch {}
}

function recuperar() {
  let datos;
  try {
    datos = JSON.parse(localStorage.getItem(GUARDADO));
  } catch {}
  if (!datos) return;
  for (const [grupo, lista] of Object.entries(listas)) {
    const guardados = Array.isArray(datos[grupo]) ? datos[grupo] : [];
    for (const heroe of guardados) {
      const rol = rolDe(heroe);
      const ocupados = [...lista].filter((h) => rolDe(h) === rol).length;
      if (rol && ocupados < CUPOS[rol]) lista.add(heroe);
    }
  }
  if (HEROES[datos.miRol]) {
    miRol = datos.miRol;
    marcando = enemigos;
  }
}

// En celular se ve un rol a la vez: lleva cada selector al rol del primer resultado
function mostrarPrimerResultado() {
  selectores.forEach((selector) => {
    const rol = selector.querySelector(".rol button:not(.apagado)")?.closest(".rol");
    if (rol) mostrarRol(selector, rolesDe(selector).indexOf(rol));
  });
}

function filtrarHeroes() {
  const texto = normalizar(buscar.value);
  botonesHeroe().forEach((boton) => {
    const coincide = normalizar(boton.dataset.heroe).includes(texto);
    boton.classList.toggle("apagado", !coincide);
  });
  if (enCelular.matches && texto) mostrarPrimerResultado();
}

botonesRol.forEach((boton) => {
  boton.addEventListener("click", () => {
    miRol = boton.dataset.rol;
    if (miRol) marcando = enemigos;
    // Jugando solo desaparece la página de tu equipo
    if (miRol && pagina === "equipo") pagina = "estadisticas";
    actualizar();
    colocarPaginas();
  });
});

botonesModo.forEach((boton) => {
  boton.addEventListener("click", () => {
    if (enCelular.matches) {
      irAPagina(boton.dataset.modo);
      return;
    }
    marcando = listas[boton.dataset.modo];
    actualizar();
  });
});

// Celular: las páginas se pasan arrastrando de lado, sin el scroll del navegador. Así ningún
// gesto deja una inercia que "gaste" el toque siguiente. Giran sin fin: de Rivales se sigue a
// Mi equipo. Jugando solo hay dos páginas y no giran.
const ORDEN = ["equipo", "estadisticas", "enemigos"];
const paginaDe = (nombre) => paginas.querySelector(`[data-pagina=${nombre}]`);
const paginasVisibles = () => ORDEN.filter((nombre) => !paginaDe(nombre).hidden);

// Lugar de cada página respecto de la que está a la vista: -1 izquierda, 0 al medio, 1 derecha
function lugarDe(nombre) {
  const visibles = paginasVisibles();
  const i = visibles.indexOf(nombre);
  if (i < 0) return 9;
  const distancia = i - visibles.indexOf(pagina);
  return visibles.length === 3 ? ((distancia + 4) % 3) - 1 : distancia;
}

const vecinaHacia = (lado) => paginasVisibles().find((n) => lugarDe(n) === lado);

function colocarPaginas() {
  for (const nombre of ORDEN) {
    const elemento = paginaDe(nombre);
    const lugar = lugarDe(nombre);
    const guardado = elemento.style.getPropertyValue("--lugar");
    // Al abrir, y la que cruza de un lado al otro, se colocan sin animación
    const salta = !guardado || Math.abs(lugar - Number(guardado)) > 1;
    elemento.classList.toggle("salta", salta);
    elemento.style.setProperty("--lugar", lugar);
  }
}

// Mientras las páginas se mueven no hay brillos ni animaciones
let esperaQuieto;
function moverPaginas() {
  paginas.classList.add("moviendo");
  paginas.classList.remove("insinuar", "asomar-derecha", "asomar-izquierda");
  clearTimeout(esperaQuieto);
  esperaQuieto = setTimeout(() => paginas.classList.remove("moviendo"), 350);
}

function irAPagina(nombre) {
  if (!enCelular.matches || !paginasVisibles().includes(nombre)) return;
  pagina = nombre;
  marcando = listas[pagina] || marcando;
  colocarPaginas();
  pintarControles();
  moverPaginas();
}

let tocando = false;
let arrastre = null;
paginas.addEventListener(
  "touchstart",
  ({ touches: [toque] }) => {
    tocando = true;
    arrastre = { x: toque.clientX, y: toque.clientY, hora: Date.now(), eje: "", dx: 0 };
  },
  { passive: true },
);
paginas.addEventListener(
  "touchmove",
  ({ touches: [toque] }) => {
    if (!arrastre || !toque || !enCelular.matches) return;
    const dx = toque.clientX - arrastre.x;
    const dy = toque.clientY - arrastre.y;
    if (!arrastre.eje && Math.hypot(dx, dy) > 10) {
      arrastre.eje = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (arrastre.eje !== "x") return;
    arrastre.dx = dx;
    // Sin página hacia ese lado, cuesta arrastrar
    const hayVecina = vecinaHacia(dx < 0 ? 1 : -1);
    paginas.classList.add("arrastrando");
    moverPaginas();
    paginas.style.setProperty("--arrastre", `${hayVecina ? dx : dx / 4}px`);
  },
  { passive: true },
);
function soltarPagina() {
  tocando = false;
  if (arrastre?.eje === "x") {
    const { dx } = arrastre;
    const rapido = Math.abs(dx) > 30 && Date.now() - arrastre.hora < 300;
    const vecina = vecinaHacia(dx < 0 ? 1 : -1);
    paginas.classList.remove("arrastrando");
    paginas.style.setProperty("--arrastre", "0px");
    if (vecina && (rapido || Math.abs(dx) > paginas.clientWidth / 4)) irAPagina(vecina);
    else moverPaginas();
  }
  arrastre = null;
}
paginas.addEventListener("touchend", soltarPagina, { passive: true });
paginas.addEventListener("touchcancel", soltarPagina, { passive: true });

// Selector en celular: un rol a la vez, sin fin (Tank, Damage, Support, Tank...).
// Se cambia deslizando hacia arriba o abajo, con la rueda o tocando los puntos del costado.
const rolesDe = (selector) => [...selector.querySelectorAll(".rol")];

function mostrarRol(selector, numero, paso = 0) {
  const roles = rolesDe(selector);
  const n = (numero + roles.length) % roles.length;
  roles.forEach((rol, i) => rol.classList.toggle("visible", i === n));
  const rol = roles[n];
  rol.scrollTop = 0;
  ajustarRol(rol);
  rol.classList.remove("desde-abajo", "desde-arriba");
  if (paso) {
    void rol.offsetWidth; // reinicia la animación
    rol.classList.add(paso > 0 ? "desde-abajo" : "desde-arriba");
  }
  selector.querySelectorAll(".puntos-rol button").forEach((punto, i) => {
    punto.classList.toggle("actual", i === n);
  });
}

// Cada rol se achica hasta caber entero: sin scroll vertical, el navegador no inicia una
// inercia que "gaste" el siguiente toque. Solo si ni así cabe (celular acostado) se recorre.
function ajustarRol(rol) {
  rol.style.removeProperty("--ficha");
  if (enCelular.matches && rol.clientHeight) {
    let ficha = parseFloat(getComputedStyle(rol).getPropertyValue("--ficha"));
    while (rol.scrollHeight > rol.clientHeight + 1 && ficha > 34) {
      ficha -= 2;
      rol.style.setProperty("--ficha", `${ficha}px`);
    }
  }
  rol.classList.toggle("cabe", rol.scrollHeight <= rol.clientHeight + 1);
  centrarPestana(rol.closest(".pagina"));
}

// La pestaña de estadísticas va a la altura de los puntos: al medio del selector, bajo el equipo
function centrarPestana(pagina) {
  const selector = pagina?.querySelector(".selector");
  if (!selector) return;
  pagina.style.setProperty("--centro-selector", `${selector.offsetTop + selector.offsetHeight / 2}px`);
}
addEventListener("resize", () =>
  document.querySelectorAll(".rol.visible").forEach(ajustarRol),
);

function cambiarRol(selector, paso) {
  const actual = rolesDe(selector).findIndex((rol) =>
    rol.classList.contains("visible"),
  );
  mostrarRol(selector, actual + paso, paso);
}

// Si el rol tiene más héroes que pantalla, primero se recorre y después se cambia
function puedeCambiar(selector, paso) {
  const rol = selector.querySelector(".rol.visible");
  if (paso < 0) return rol.scrollTop <= 1;
  return rol.scrollTop + rol.clientHeight >= rol.scrollHeight - 1;
}

selectores.forEach((selector) => {
  // Se decide al soltar o si el navegador cancela el toque, con la última posición vista
  let inicio = null;
  let ultimo = null;
  selector.addEventListener(
    "touchstart",
    ({ touches: [toque] }) => {
      inicio = {
        x: toque.clientX,
        y: toque.clientY,
        arriba: puedeCambiar(selector, -1),
        abajo: puedeCambiar(selector, 1),
      };
      ultimo = inicio;
    },
    { passive: true },
  );
  // Si el rol cabe entero, el navegador no hace nada con el gesto: ni scroll, ni arrastrar
  // la imagen, ni seleccionar. Así no queda nada en curso que se coma el toque siguiente.
  selector.addEventListener(
    "touchmove",
    (evento) => {
      const [toque] = evento.touches;
      if (toque) ultimo = { x: toque.clientX, y: toque.clientY };
      const cabe = selector.querySelector(".rol.visible")?.classList.contains("cabe");
      if (enCelular.matches && cabe && evento.cancelable) evento.preventDefault();
    },
    { passive: false },
  );
  // Mantener apretado un héroe no abre el menú de la imagen
  selector.addEventListener("contextmenu", (evento) => {
    if (enCelular.matches) evento.preventDefault();
  });
  const soltar = ({ changedTouches: [toque] }) => {
    if (!inicio || !enCelular.matches) return;
    const fin = toque ? { x: toque.clientX, y: toque.clientY } : ultimo;
    const dx = fin.x - inicio.x;
    const dy = fin.y - inicio.y;
    const vertical = Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.5;
    if (vertical && dy < 0 && inicio.abajo) cambiarRol(selector, 1);
    if (vertical && dy > 0 && inicio.arriba) cambiarRol(selector, -1);
    inicio = null;
  };
  selector.addEventListener("touchend", soltar, { passive: true });
  selector.addEventListener("touchcancel", soltar, { passive: true });
  let ultimaRueda = 0;
  selector.addEventListener(
    "wheel",
    ({ deltaY }) => {
      if (!enCelular.matches || Math.abs(deltaY) < 10) return;
      const paso = Math.sign(deltaY);
      if (Date.now() - ultimaRueda < 600 || !puedeCambiar(selector, paso)) return;
      ultimaRueda = Date.now();
      cambiarRol(selector, paso);
    },
    { passive: true },
  );
  selector.addEventListener("click", ({ target }) => {
    const punto = target.closest(".puntos-rol button");
    if (punto) mostrarRol(selector, Number(punto.dataset.numero));
  });
});

// Celular: un toque corto y sin mover el dedo hace clic al soltar, sin esperar al navegador.
// Así no importa si tras deslizar el navegador se queda con el gesto y no manda el clic.
// El clic propio del navegador se cancela para que no cuente dos veces.
const TOCABLE = "button, a, [data-ir], [data-quitar], [data-alineacion]";
let toqueCorto = null;
document.addEventListener(
  "touchstart",
  ({ touches, target }) => {
    const [toque] = touches;
    toqueCorto =
      touches.length === 1
        ? { x: toque.clientX, y: toque.clientY, hora: Date.now(), target }
        : null;
  },
  { capture: true, passive: true },
);
// Si el navegador no deja cancelar su clic (por ejemplo mientras termina un deslizamiento),
// el clic propio se hace igual y el del navegador, si llega, se ignora.
let clicHecho = null;
document.addEventListener(
  "touchend",
  (evento) => {
    const inicio = toqueCorto;
    toqueCorto = null;
    const [toque] = evento.changedTouches;
    if (!inicio || !toque || !enCelular.matches) return;
    const movido = Math.hypot(toque.clientX - inicio.x, toque.clientY - inicio.y);
    if (movido > 10 || Date.now() - inicio.hora > 700) return;
    // El clic va al botón o enlace, aunque el dedo haya caído sobre su icono
    const elemento = inicio.target.closest?.(TOCABLE);
    if (!elemento || inicio.target.closest("input, textarea")) return;
    if (evento.cancelable) evento.preventDefault();
    else clicHecho = { elemento, hasta: Date.now() + 800 };
    elemento.click();
  },
  { capture: true, passive: false },
);
document.addEventListener(
  "click",
  (evento) => {
    if (!evento.isTrusted || !clicHecho || Date.now() > clicHecho.hasta) return;
    if (!clicHecho.elemento.contains(evento.target)) return;
    clicHecho = null;
    evento.preventDefault();
    evento.stopImmediatePropagation();
  },
  { capture: true },
);

verEstadisticas.addEventListener("click", () => irAPagina("estadisticas"));
paginas.addEventListener("click", ({ target }) => {
  const destino = target.closest("[data-ir]")?.dataset.ir;
  if (destino) irAPagina(destino);
});

// Al abrir, con los equipos vacíos, las páginas se asoman cada tanto para mostrar que se
// puede deslizar. Apenas la persona toca, desliza o usa la rueda, no vuelve a aparecer.
const sinAnimaciones = matchMedia("(prefers-reduced-motion: reduce)");
let yaInteractuo = false;
let ultimaInteraccion = 0;
const ASOMAR = ["insinuar", "asomar-derecha", "asomar-izquierda"];
for (const evento of ["pointerdown", "touchstart", "wheel", "keydown"]) {
  addEventListener(
    evento,
    () => {
      yaInteractuo = true;
      ultimaInteraccion = Date.now();
      paginas.classList.remove(...ASOMAR);
    },
    { capture: true, passive: true },
  );
}
paginas.addEventListener("animationend", ({ target }) => {
  if (target === paginas) paginas.classList.remove(...ASOMAR);
});
function asomar(clase) {
  paginas.classList.remove(...ASOMAR);
  void paginas.offsetWidth; // reinicia la animación
  paginas.classList.add(clase);
}

// Con un equipo completo, la página se corre hacia las estadísticas cada tanto
setInterval(() => {
  if (!enCelular.matches || !listas[pagina] || listas[pagina].size < 5) return;
  if (document.hidden || sinAnimaciones.matches) return;
  if (Date.now() - ultimaInteraccion < 3000) return;
  if (tocando || paginas.classList.contains("moviendo")) return;
  asomar(pagina === "equipo" ? "asomar-derecha" : "asomar-izquierda");
}, 4000);
// La primera sale apenas carga la página y después se repite cada 4 segundos
function pistaDeslizar() {
  if (yaInteractuo) return clearInterval(repetirPista);
  const vacios = !enemigos.size && !equipo.size;
  if (!viendoEstadisticas() || !vacios) return;
  if (document.hidden || sinAnimaciones.matches) return;
  asomar("insinuar");
}
setTimeout(pistaDeslizar, 900);
const repetirPista = setInterval(pistaDeslizar, 4000);
enCelular.addEventListener("change", () => {
  pagina = enemigos === marcando ? "enemigos" : "equipo";
  actualizar();
  colocarPaginas();
});

function alternarHeroe(heroe, lista) {
  if (lista.has(heroe)) {
    lista.delete(heroe);
  } else {
    const rol = rolDe(heroe);
    const delMismoRol = [...lista].filter((h) => rolDe(h) === rol);
    if (delMismoRol.length === CUPOS[rol]) lista.delete(delMismoRol[0]);
    lista.add(heroe);
  }
  actualizar();
}

selectores.forEach((selector) => {
  selector.addEventListener("click", ({ target }) => {
    const heroe = target.closest("button")?.dataset.heroe;
    if (heroe) alternarHeroe(heroe, listaDe(selector));
  });
});

// En el selector: verde a quienes les gana el héroe señalado, rojo a sus counters
function compararEnSelector(heroe) {
  selectores.forEach((selector) =>
    selector.classList.toggle("comparando", Boolean(heroe)),
  );
  botonesHeroe().forEach((boton) => {
    const otro = boton.dataset.heroe;
    boton.classList.toggle("mirado", otro === heroe);
    boton.classList.toggle("gana", countersDe(otro).includes(heroe));
    boton.classList.toggle("pierde", countersDe(heroe).includes(otro));
  });
}

function mirarHeroe(heroe) {
  mostrarVista(heroe);
  compararEnSelector(heroe);
}

// En pantallas táctiles no se compara: el resaltado quedaría fijo tras cada toque
const hayMouse = matchMedia("(hover: hover)");

selectores.forEach((selector) => {
  for (const evento of ["mouseover", "focusin"]) {
    selector.addEventListener(evento, ({ target }) => {
      const boton = target.closest("button");
      if (!boton) return;
      const { heroe } = boton.dataset;
      if (hayMouse.matches || boton.matches(":focus-visible")) mirarHeroe(heroe);
      else mostrarVista(heroe);
    });
  }
  for (const evento of ["mouseleave", "focusout"]) {
    selector.addEventListener(evento, () => mirarHeroe());
  }
});

// Clic en una alineación: pasa a armar ese equipo. Si ya se estaba armando, quita al héroe.
paginas.addEventListener("click", (evento) => {
  const grupo = evento.target.closest("[data-alineacion]")?.dataset.alineacion;
  if (!grupo) return;
  const heroe = evento.target.closest("[data-quitar]")?.dataset.quitar;
  if (!enCelular.matches && marcando !== listas[grupo]) marcando = listas[grupo];
  else if (heroe) listas[grupo].delete(heroe);
  else return;
  actualizar();
});

// Pantalla completa, solo en celular. Donde no se puede (Safari en iPhone) no aparece.
const pantallaCompleta = document.querySelector("#pantalla-completa");
pantallaCompleta.hidden = !document.fullscreenEnabled;
pantallaCompleta.addEventListener("click", () => {
  const cambio = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  cambio.catch(() => {});
});
document.addEventListener("fullscreenchange", () => {
  pantallaCompleta.setAttribute(
    "aria-label",
    document.fullscreenElement ? "Salir de pantalla completa" : "Pantalla completa",
  );
});

// En celular la barra se contrae para dejar más espacio a las páginas
const desplegar = document.querySelector("#desplegar");
desplegar.addEventListener("click", () => {
  const contraida = desplegar.parentElement.classList.toggle("contraida");
  desplegar.setAttribute("aria-expanded", !contraida);
  desplegar.setAttribute(
    "aria-label",
    contraida ? "Mostrar controles" : "Ocultar controles",
  );
});

document.querySelector("#limpiar").addEventListener("click", () => {
  enemigos.clear();
  equipo.clear();
  actualizar();
});

// En estadísticas no hay selector: al buscar se vuelve al equipo que se estaba marcando
buscar.addEventListener("focus", () => {
  if (viendoEstadisticas()) irAPagina(marcando === equipo ? "equipo" : "enemigos");
});
buscar.addEventListener("input", filtrarHeroes);
buscar.addEventListener("keydown", (evento) => {
  if (evento.key !== "Enter" || !buscar.value.trim()) return;
  const encontrado = document.querySelector(".selector .rol button:not(.apagado)");
  if (encontrado) alternarHeroe(encontrado.dataset.heroe, marcando);
  buscar.value = "";
  filtrarHeroes();
});

botonesRol.forEach((boton) => {
  const { rol } = boton.dataset;
  if (rol) boton.insertAdjacentHTML("afterbegin", icono(rol));
});
addEventListener("resize", evitarScroll);
document.fonts.ready.then(evitarScroll);

recuperar();
pintarHeroes();
mostrarVista();
actualizar();
colocarPaginas();

// Si el servidor tiene una versión distinta a la guardada en caché, recarga una vez.
// Los equipos están guardados, así que recargar no los pierde.
async function buscarCambios() {
  const leer = (archivo, cache) =>
    fetch(archivo, { cache }).then((respuesta) => respuesta.text());
  const archivos = [location.pathname, "style.css", "counters.js", "app.js", "voz.js", "foto.js", "marcador.js", "referencias.js", "extras.css"];
  const cambios = await Promise.all(
    archivos.map(async (archivo) => {
      const guardado = await leer(archivo, "force-cache");
      return guardado !== (await leer(archivo, "no-cache"));
    }),
  );
  if (cambios.includes(true)) location.reload();
}
buscarCambios().catch(() => {});
