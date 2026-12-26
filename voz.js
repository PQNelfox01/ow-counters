// Marcar héroes dictando sus nombres. Usa alternarHeroe, listas y marcando de app.js.
(() => {
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconocimiento) return;

  const GUARDADO = "ow-apodos";
  const HEROES_TODOS = Object.values(HEROES).flat();
  // Palabras comunes que nunca deben confundirse con un héroe
  const IGNORAR = new Set("el la los las un una y e o de del con contra que hay tienen tenemos esta estan mi su al en por para ahora tambien otro otra equipo rivales rival enemigos enemigo aliados nosotros ellos".split(" "));

  const limpiar = (texto) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  // Reduce cada nombre a cómo suena en español, para que "güinston" y "winston" se parezcan
  const sonido = (texto) =>
    limpiar(texto)
      .replace(/ /g, "")
      .replace(/ph/g, "f")
      .replace(/sh|ch/g, "s")
      .replace(/gu(?=[aio])/g, "u")
      .replace(/w/g, "u")
      .replace(/h/g, "")
      .replace(/c(?=[ei])|z|x/g, "s")
      .replace(/qu|c|q/g, "k")
      .replace(/ll|y/g, "i")
      .replace(/v/g, "b")
      .replace(/(.)\1+/g, "$1");

  // Cantidad de letras que hay que cambiar para pasar de una palabra a la otra
  function distancia(a, b) {
    let fila = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const nueva = [i];
      for (let j = 1; j <= b.length; j++) {
        nueva[j] = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      fila = nueva;
    }
    return fila[b.length];
  }

  function aprendidos() {
    try {
      return JSON.parse(localStorage.getItem(GUARDADO)) || {};
    } catch {
      return {};
    }
  }

  function nombres() {
    const lista = [];
    for (const heroe of HEROES_TODOS) {
      for (const nombre of [heroe, ...(window.APODOS?.[heroe] || [])]) {
        lista.push({ heroe, texto: limpiar(nombre), sonido: sonido(nombre) });
      }
    }
    for (const [texto, heroe] of Object.entries(aprendidos())) {
      if (HEROES_TODOS.includes(heroe)) lista.unshift({ heroe, texto, sonido: sonido(texto) });
    }
    return lista;
  }

  // Devuelve qué tan lejos está el trozo del nombre (0 = igual), o null si no se parece
  function parecido(trozo, todos) {
    const exacto = todos.find((n) => n.texto === trozo);
    if (exacto) return { heroe: exacto.heroe, error: 0 };
    if (trozo.split(" ").every((p) => IGNORAR.has(p))) return null;
    const suena = sonido(trozo);
    let mejor = null;
    for (const n of todos) {
      // Los nombres cortos deben sonar igual; a los largos se les perdonan una o dos letras
      const tolerancia = n.sonido.length < 5 ? 0 : n.sonido.length < 8 ? 1 : 2;
      const error = distancia(suena, n.sonido);
      if (error <= tolerancia && (!mejor || error < mejor.error)) mejor = { heroe: n.heroe, error: error + 0.5 };
    }
    return mejor;
  }

  // Recorre la frase probando trozos de 3, 2 y 1 palabras
  function interpretar(frase) {
    const todos = nombres();
    const palabras = limpiar(frase).split(" ").filter(Boolean);
    const hallados = [];
    const sobrantes = [];
    let grupo = null;
    for (let i = 0; i < palabras.length; ) {
      if (/^(rivales|rival|enemigos|enemigo)$/.test(palabras[i])) grupo = "enemigos";
      if (/^(equipo|aliados|nosotros)$/.test(palabras[i])) grupo = "equipo";
      let mejor = null;
      for (const largo of [3, 2, 1]) {
        if (i + largo > palabras.length) continue;
        const hallado = parecido(palabras.slice(i, i + largo).join(" "), todos);
        if (hallado && (!mejor || hallado.error < mejor.error)) mejor = { ...hallado, largo };
      }
      if (mejor) {
        hallados.push({ heroe: mejor.heroe, grupo });
        i += mejor.largo;
      } else {
        if (!IGNORAR.has(palabras[i])) sobrantes.push(palabras[i]);
        i++;
      }
    }
    return Object.assign(hallados, { sobrantes });
  }
  window.interpretarVoz = interpretar;

  const boton = document.createElement("button");
  boton.id = "voz";
  boton.textContent = "Voz";
  boton.setAttribute("aria-label", "Dictar héroes");
  const aviso = document.createElement("div");
  aviso.id = "voz-aviso";
  aviso.setAttribute("role", "status");
  aviso.hidden = true;
  document.querySelector("#limpiar").before(boton);
  document.body.append(aviso);

  let temporizador;
  function informar(texto, duracion = 4000) {
    clearTimeout(temporizador);
    aviso.textContent = texto;
    aviso.hidden = false;
    if (duracion) temporizador = setTimeout(() => (aviso.hidden = true), duracion);
  }

  const marcar = (heroe, grupo) => {
    const lista = grupo ? listas[grupo] : marcando;
    if (!lista.has(heroe)) alternarHeroe(heroe, lista);
  };

  // Si algo no se entendió, la persona dice quién era y queda aprendido en este dispositivo
  function ofrecerEnsenar(palabras, grupo) {
    const texto = palabras.join(" ");
    const lista = document.createElement("select");
    lista.add(new Option(`¿Quién es «${texto}»?`, ""));
    HEROES_TODOS.forEach((h) => lista.add(new Option(h, h)));
    lista.addEventListener("change", () => {
      try {
        localStorage.setItem(GUARDADO, JSON.stringify({ ...aprendidos(), [texto]: lista.value }));
      } catch {}
      marcar(lista.value, grupo);
      informar(`Aprendido: «${texto}» es ${lista.value}`);
    });
    const cerrar = document.createElement("button");
    cerrar.textContent = "✕";
    cerrar.addEventListener("click", () => (aviso.hidden = true));
    clearTimeout(temporizador);
    aviso.append(lista, cerrar);
  }

  const oido = new Reconocimiento();
  oido.lang = "es-CL";
  oido.continuous = true; // no se corta en la primera pausa
  oido.maxAlternatives = 5; // el navegador propone varias lecturas de lo mismo
  let escuchando = false;

  boton.addEventListener("click", () => {
    if (escuchando) return oido.stop();
    oido.start();
    escuchando = true;
    boton.classList.add("activo");
    informar("Escuchando… toca Voz para terminar", 0);
  });

  oido.addEventListener("result", ({ results, resultIndex }) => {
    for (let r = resultIndex ?? 0; r < results.length; r++) {
      // Se elige la lectura donde aparecen más héroes con menos palabras sin entender
      const lecturas = Array.from(results[r], (a) => interpretar(a.transcript));
      const mejor = lecturas.sort((a, b) => b.length - a.length || a.sobrantes.length - b.sobrantes.length)[0];
      mejor.forEach(({ heroe, grupo }) => marcar(heroe, grupo));
      informar(mejor.length ? `Marcados: ${mejor.map((h) => h.heroe).join(", ")}` : `Escuché «${results[r][0].transcript.trim()}»`, 0);
      if (mejor.sobrantes.length && mejor.sobrantes.length <= 3) ofrecerEnsenar(mejor.sobrantes, mejor.at(-1)?.grupo);
    }
  });
  oido.addEventListener("error", ({ error }) =>
    informar(error === "not-allowed" ? "Permite el micrófono para usar la voz" : "No te escuché, intenta otra vez"),
  );
  oido.addEventListener("end", () => {
    escuchando = false;
    boton.classList.remove("activo");
    if (!aviso.querySelector("select")) temporizador = setTimeout(() => (aviso.hidden = true), 3000);
  });
})();