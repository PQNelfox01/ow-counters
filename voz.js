// Marcar héroes dictando sus nombres. Usa alternarHeroe, listas y marcando de app.js.
(() => {
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconocimiento) return;

  // Cómo suelen sonar o llamarse algunos héroes en español
  const APODOS = {
    DVa: ["diva", "di va", "de va"],
    DMon: ["di mon", "demon", "dimon"],
    Soldier76: ["soldado", "soldier", "soldado 76"],
    "Wrecking Ball": ["bola", "hamster", "ball"],
    "Junker Queen": ["reina", "junker", "queen"],
    "Jetpack Cat": ["gato", "gata", "jetpack"],
    Reinhardt: ["rein", "reinhart"],
    Torbjörn: ["torb", "torvion"],
    Widowmaker: ["widow", "viuda"],
    Mercy: ["mersi"],
    Pharah: ["fara"],
    Cassidy: ["casidy", "casidi"],
    Brigitte: ["brigida", "brigit"],
    Zenyatta: ["zen"],
    Symmetra: ["simetra"],
  };

  const limpiar = (texto) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  const nombres = new Map();
  for (const heroe of Object.values(HEROES).flat()) {
    for (const nombre of [heroe, ...(APODOS[heroe] || [])]) nombres.set(limpiar(nombre), heroe);
  }

  // Busca de izquierda a derecha, probando primero los nombres de dos palabras
  function interpretar(frase) {
    const palabras = limpiar(frase).split(" ");
    const hallados = [];
    let grupo = null;
    for (let i = 0; i < palabras.length; i++) {
      if (/^(rivales|rival|enemigos|enemigo)$/.test(palabras[i])) grupo = "enemigos";
      if (/^(equipo|aliados|nosotros)$/.test(palabras[i])) grupo = "equipo";
      for (const largo of [2, 1]) {
        const heroe = nombres.get(palabras.slice(i, i + largo).join(" "));
        if (!heroe) continue;
        hallados.push({ heroe, grupo });
        i += largo - 1;
        break;
      }
    }
    return hallados;
  }
  window.interpretarVoz = interpretar;

  const boton = document.createElement("button");
  boton.id = "voz";
  boton.textContent = "Voz";
  boton.setAttribute("aria-label", "Dictar héroes");
  const aviso = document.createElement("p");
  aviso.id = "voz-aviso";
  aviso.setAttribute("role", "status");
  aviso.hidden = true;
  document.querySelector("#limpiar").before(boton);
  document.body.append(aviso);

  let temporizador;
  function informar(texto) {
    clearTimeout(temporizador);
    aviso.textContent = texto;
    aviso.hidden = false;
    temporizador = setTimeout(() => (aviso.hidden = true), 4000);
  }

  const oido = new Reconocimiento();
  oido.lang = "es-CL";
  let escuchando = false;

  boton.addEventListener("click", () => {
    if (escuchando) return oido.stop();
    oido.start();
    escuchando = true;
    boton.classList.add("activo");
    informar("Escuchando… di los héroes");
  });

  oido.addEventListener("result", ({ results }) => {
    const frase = results[0][0].transcript;
    const hallados = interpretar(frase);
    for (const { heroe, grupo } of hallados) {
      const lista = grupo ? listas[grupo] : marcando;
      if (!lista.has(heroe)) alternarHeroe(heroe, lista);
    }
    informar(hallados.length ? `Marcados: ${hallados.map((h) => h.heroe).join(", ")}` : `No reconocí héroes en «${frase}»`);
  });
  oido.addEventListener("error", ({ error }) =>
    informar(error === "not-allowed" ? "Permite el micrófono para usar la voz" : "No te escuché, intenta otra vez"),
  );
  oido.addEventListener("end", () => {
    escuchando = false;
    boton.classList.remove("activo");
  });
})();
