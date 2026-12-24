const CUPOS = { Tank: 1, Damage: 2, Support: 2 };

const ICONOS = {
  Tank: '<path d="M4 3h16v9c0 5-4 8-8 10-4-2-8-5-8-10z"/>',
  Damage:
    '<path d="M3 8c0-3 1-5 2.5-6C7 3 8 5 8 8v10H3zM9.5 8c0-3 1-5 2.5-6 1.5 1 2.5 3 2.5 6v10h-5zM16 8c0-3 1-5 2.5-6C20 3 21 5 21 8v10h-5zM3 19.5h5V22H3zM9.5 19.5h5V22h-5zM16 19.5h5V22h-5z"/>',
  Support: '<path d="M8.5 2h7v6.5H22v7h-6.5V22h-7v-6.5H2v-7h6.5z"/>',
};

const zonaHeroes = document.querySelector("#heroes");
const resultado = document.querySelector("#resultado");
const recomendado = document.querySelector("#recomendado");
const elegidos = document.querySelector("#elegidos");
const vista = document.querySelector("#vista");
const buscar = document.querySelector("#buscar");
const botonesRol = document.querySelectorAll("[data-rol]");
const botonesModo = document.querySelectorAll("[data-modo]");

const enemigos = new Set();
const equipo = new Set();
const listas = { enemigos, equipo };
let marcando = enemigos;
let miRol = "";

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
  zonaHeroes.innerHTML = Object.entries(SUBROLES)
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
}

function mostrarVista(heroe) {
  vista.innerHTML = heroe
    ? `<b>${heroe}</b><span>${subrolDe(heroe)} ${icono(rolDe(heroe))}</span>`
    : "<i>VS</i>";
}

function pintarControles() {
  botonesRol.forEach((boton) => {
    boton.classList.toggle("activo", boton.dataset.rol === miRol);
  });

  botonesModo.forEach((boton) => {
    const lista = listas[boton.dataset.modo];
    boton.hidden = lista === equipo && miRol !== "";
    boton.classList.toggle("activo", lista === marcando);
    boton.querySelector("b").textContent = lista.size;
  });

  zonaHeroes.querySelectorAll("button").forEach((boton) => {
    const activo = marcando.has(boton.dataset.heroe);
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

// Compara a un héroe marcado con los del otro equipo
function duelos(heroe, grupo) {
  const otros = [...listas[grupo === "equipo" ? "enemigos" : "equipo"]];
  const vence = otros.filter((otro) => countersDe(otro).includes(heroe));
  const pierde = otros.filter((otro) => countersDe(heroe).includes(otro));
  const esMio = grupo === "equipo";
  const texto = (inicio, heroes, clase) =>
    heroes.length
      ? `<small class="${clase}">${inicio} ${heroes.join(", ")}</small>`
      : "";
  return {
    clase: tono((vence.length - pierde.length) * (esMio ? 1 : -1)),
    textos:
      texto("Counterea a", vence, esMio ? "favor" : "contra") +
      texto("Lo counterea", pierde, esMio ? "contra" : "favor"),
  };
}

function puestoOcupado(heroe, grupo) {
  const { clase, textos } = miRol
    ? { clase: "", textos: "" }
    : duelos(heroe, grupo);
  return `
    <button class="puesto ${clase}" data-quitar="${heroe}" title="${marcando === listas[grupo] ? `Quitar a ${heroe}` : "Armar este equipo"}">
      <span class="hexagono">${retrato(heroe)}</span>
      ${heroe}
      ${textos}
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
    const zona = elegidos.querySelector(`.${grupo}`);
    zona.classList.toggle("activa", marcando === listas[grupo]);
    zona.innerHTML = `<h2>${titulo}</h2>${puestos(grupo).join("")}`;
  };

  pintar("Rivales", "enemigos");
  pintar("Tu equipo", "equipo");
  elegidos.querySelector(".equipo").hidden = miRol !== "";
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
    resultado.innerHTML = equipo.size
      ? "<p>Ahora marca al equipo enemigo.</p>"
      : "";
    return;
  }

  recomendado.innerHTML = miRol ? mejoresPicks() : equipoRecomendado();
  resultado.innerHTML =
    consejosPorEnemigo() + (miRol ? "" : consejosDeEquipo());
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

function filtrarHeroes() {
  const texto = normalizar(buscar.value);
  zonaHeroes.querySelectorAll("button").forEach((boton) => {
    const coincide = normalizar(boton.dataset.heroe).includes(texto);
    boton.classList.toggle("apagado", !coincide);
  });
}

botonesRol.forEach((boton) => {
  boton.addEventListener("click", () => {
    miRol = boton.dataset.rol;
    if (miRol) marcando = enemigos;
    actualizar();
  });
});

botonesModo.forEach((boton) => {
  boton.addEventListener("click", () => {
    marcando = listas[boton.dataset.modo];
    actualizar();
  });
});

zonaHeroes.addEventListener("click", (evento) => {
  const heroe = evento.target.closest("button")?.dataset.heroe;
  if (!heroe) return;
  if (marcando.has(heroe)) {
    marcando.delete(heroe);
  } else {
    const rol = rolDe(heroe);
    const delMismoRol = [...marcando].filter((h) => rolDe(h) === rol);
    if (delMismoRol.length === CUPOS[rol]) marcando.delete(delMismoRol[0]);
    marcando.add(heroe);
  }
  actualizar();
});

for (const evento of ["mouseover", "focusin"]) {
  zonaHeroes.addEventListener(evento, ({ target }) => {
    const heroe = target.closest("button")?.dataset.heroe;
    if (heroe) mostrarVista(heroe);
  });
}
zonaHeroes.addEventListener("mouseleave", () => mostrarVista());

// Clic en una alineación: pasa a armar ese equipo. Si ya se estaba armando, quita al héroe.
elegidos.addEventListener("click", (evento) => {
  const grupo = evento.target.closest("[data-alineacion]")?.dataset.alineacion;
  if (!grupo) return;
  const heroe = evento.target.closest("[data-quitar]")?.dataset.quitar;
  if (marcando !== listas[grupo]) marcando = listas[grupo];
  else if (heroe) marcando.delete(heroe);
  else return;
  actualizar();
});

document.querySelector("#limpiar").addEventListener("click", () => {
  enemigos.clear();
  equipo.clear();
  actualizar();
});

buscar.addEventListener("input", filtrarHeroes);
buscar.addEventListener("keydown", (evento) => {
  if (evento.key !== "Enter" || !buscar.value.trim()) return;
  zonaHeroes.querySelector("button:not(.apagado)")?.click();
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
