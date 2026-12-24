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
let pagina = enCelular.matches ? "equipo" : "enemigos";
let marcando = listas[pagina];

const botonesHeroe = () => document.querySelectorAll(".selector button");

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
  `<img src="img/${normalizar(heroe)}.png" alt="" onerror="this.remove()">`;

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

const mini = (heroe, puntos, clase = tono(puntos)) => `
  <span class="mini ${clase}">
    <span class="cuadro">
      ${retrato(heroe)}
      ${puntos === undefined ? "" : `<b>${signo(puntos)}</b>`}
    </span>
    ${heroe}
  </span>`;

const minisConPuntaje = (heroes) =>
  heroes.map((heroe) => mini(heroe, puntaje(heroe))).join("");

const filaMinis = (inicio, contenido) =>
  `<div class="enfrentamiento">${inicio}<div class="minis">${contenido}</div></div>`;

const aviso = (texto) => `<p class="aviso">${texto}</p>`;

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
  selectores.forEach((selector) => (selector.innerHTML = html));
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
    selector.querySelectorAll("button").forEach((boton) => {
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
  const reemplazar = grupo === "equipo" && convieneReemplazar(heroe);
  const consejo = reemplazar ? "Conviene reemplazarlo. " : "";
  const accion =
    marcando === listas[grupo] ? `Clic: quitar a ${heroe}` : "Clic: armar este equipo";
  return `
    <button class="puesto ${clase}" data-quitar="${heroe}" title="${consejo}${detalle}${accion}">
      <span class="hexagono">${retrato(heroe)}${reemplazar ? ICONO_REEMPLAZAR : ""}</span>
      <span class="nombre">${heroe}</span>
      <span class="puntos">${puntos}</span>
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
  return caja("Contra cada enemigo", lineas.join(""));
}

function consejosDeEquipo() {
  if (!equipo.size) return "";

  const lineas = [...equipo].map((propio) => {
    const amenazas = amenazasDe(propio);
    const cambios = ordenar(HEROES[rolDe(propio)])
      .filter((h) => !equipo.has(h) && puntaje(h) > puntaje(propio))
      .slice(0, 3);
    const estado = amenazas.length
      ? `<span class="contra">Lo counterea</span>${amenazas.map((h) => mini(h, undefined, "contra")).join("")}`
      : `<span class="favor">Sin counters al frente.</span>`;
    const sugerencia = cambios.length
      ? `<span>Opciones</span>${minisConPuntaje(cambios)}`
      : "<span>Puede quedarse.</span>";
    return filaMinis(
      mini(propio, puntaje(propio)),
      `<div class="minis">${estado}</div><div class="minis">${sugerencia}</div>`,
    );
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

function equipoRecomendado() {
  const grupos = Object.entries(CUPOS).map(
    ([rol, cupo]) =>
      `<div class="minis" role="group" aria-label="${rol}">${icono(rol)}${minisConPuntaje(ordenar(HEROES[rol]).slice(0, cupo))}</div>`,
  );
  return caja(
    "Equipo recomendado",
    `<div class="grupos">${grupos.join("")}</div>`,
    "destacada",
  );
}

function pintarResultado() {
  if (!enemigos.size) {
    recomendado.innerHTML = "";
    resultado.innerHTML = aviso(
      equipo.size
        ? "Ahora marca al equipo enemigo."
        : "Marca un enemigo para ver sus counters.",
    );
    return;
  }

  recomendado.innerHTML = miRol ? mejoresPicks() : equipoRecomendado();
  resultado.innerHTML =
    (miRol ? "" : consejosDeEquipo()) + consejosPorEnemigo();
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
}

// En celular se ve un rol a la vez: lleva cada selector al rol del primer resultado
function mostrarPrimerResultado() {
  selectores.forEach((selector) => {
    const rol = selector.querySelector("button:not(.apagado)")?.closest(".rol");
    if (!rol) return;
    selector.scrollTop +=
      rol.getBoundingClientRect().top - selector.getBoundingClientRect().top;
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
    if (enCelular.matches) irAPagina(pagina, "instant");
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

function irAPagina(nombre, behavior = "auto") {
  const destino = paginas.querySelector(`[data-pagina=${nombre}]`);
  paginas.scrollTo({ left: destino.offsetLeft - paginas.offsetLeft, behavior });
}

// La página a la vista decide a qué equipo se marcan los héroes
function leerPagina() {
  if (!enCelular.matches) return;
  const visibles = paginas.querySelectorAll(".pagina:not([hidden])");
  const actual = Math.round(paginas.scrollLeft / paginas.clientWidth);
  const nombre = visibles[actual]?.dataset.pagina;
  if (!nombre || nombre === pagina) return;
  pagina = nombre;
  marcando = listas[pagina] || marcando;
  pintarControles();
}

verEstadisticas.addEventListener("click", () => irAPagina("estadisticas"));
paginas.addEventListener("scroll", leerPagina, { passive: true });
enCelular.addEventListener("change", () => {
  pagina = enemigos === marcando ? "enemigos" : "equipo";
  actualizar();
  if (enCelular.matches) irAPagina(pagina, "instant");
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
  const encontrado = document.querySelector(".selector button:not(.apagado)");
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

pintarHeroes();
mostrarVista();
actualizar();

// Si el servidor tiene una versión distinta a la guardada en caché, recarga una vez.
// Con héroes ya marcados no recarga: la versión nueva se verá la próxima vez.
async function buscarCambios() {
  const leer = (archivo, cache) =>
    fetch(archivo, { cache }).then((respuesta) => respuesta.text());
  const archivos = [location.pathname, "style.css", "counters.js", "app.js"];
  const cambios = await Promise.all(
    archivos.map(async (archivo) => {
      const guardado = await leer(archivo, "force-cache");
      return guardado !== (await leer(archivo, "no-cache"));
    }),
  );
  if (cambios.includes(true) && !enemigos.size && !equipo.size) location.reload();
}
buscarCambios().catch(() => {});
