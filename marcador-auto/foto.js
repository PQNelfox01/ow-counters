// Marcar héroes desde una foto del marcador: se toca cada retrato y se confirma una sugerencia.
// Todo se procesa en el dispositivo. Usa alternarHeroe, listas y marcando de app.js.
(() => {
  const LADO = 24;
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = LADO;
  const ctx = lienzo.getContext("2d", { willReadFrequently: true });

  function pixeles(imagen, x, y, lado) {
    ctx.clearRect(0, 0, LADO, LADO);
    ctx.drawImage(imagen, x, y, lado, lado, 0, 0, LADO, LADO);
    return ctx.getImageData(0, 0, LADO, LADO).data;
  }

  // Correlación por color, ignorando el fondo transparente del retrato original
  function parecido(plantilla, foto) {
    let total = 0;
    for (let canal = 0; canal < 3; canal++) {
      let n = 0, a = 0, b = 0, aa = 0, bb = 0, ab = 0;
      for (let i = 0; i < plantilla.length; i += 4) {
        if (plantilla[i + 3] < 200) continue;
        const p = plantilla[i + canal], f = foto[i + canal];
        n++; a += p; b += f; aa += p * p; bb += f * f; ab += p * f;
      }
      total += (ab - (a * b) / n) / Math.sqrt((aa - (a * a) / n) * (bb - (b * b) / n) || 1);
    }
    return total / 3;
  }

  const archivoDe = (heroe) =>
    heroe.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

  let plantillas;
  function cargarPlantillas() {
    plantillas ??= Promise.all(
      Object.values(HEROES).flat().map(
        (heroe) =>
          new Promise((listo) => {
            const imagen = new Image();
            imagen.onload = () => listo({ heroe, datos: pixeles(imagen, 0, 0, imagen.width) });
            imagen.onerror = () => listo(null);
            imagen.src = `img/${archivoDe(heroe)}.png`;
          }),
      ),
    ).then((todas) => todas.filter(Boolean));
    return plantillas;
  }

  // Prueba varios tamaños y posiciones, porque el toque nunca queda justo al centro
  async function reconocer(imagen, centroX, centroY, lado) {
    const recortes = [];
    for (const escala of [0.8, 0.9, 1, 1.15, 1.3]) {
      for (const dx of [-0.14, -0.07, 0, 0.07, 0.14]) {
        for (const dy of [-0.14, -0.07, 0, 0.07, 0.14]) {
          const l = lado * escala;
          recortes.push(pixeles(imagen, centroX - l / 2 + dx * lado, centroY - l / 2 + dy * lado, l));
        }
      }
    }
    return (await cargarPlantillas())
      .map(({ heroe, datos }) => ({ heroe, puntos: Math.max(...recortes.map((r) => parecido(datos, r))) }))
      .sort((a, b) => b.puntos - a.puntos)
      .slice(0, 3);
  }
  window.reconocerRetrato = reconocer;

  const boton = document.createElement("button");
  boton.id = "foto";
  boton.textContent = "Foto";
  boton.setAttribute("aria-label", "Marcar desde una foto");
  document.querySelector("#limpiar").before(boton);

  document.body.insertAdjacentHTML(
    "beforeend",
    `<input id="foto-archivo" type="file" accept="image/*" hidden>
     <dialog id="foto-dialogo">
       <div class="foto-barra">
         <button data-grupo="enemigos">Rivales</button>
         <button data-grupo="equipo">Mi equipo</button>
         <label>Tamaño <input type="range" min="3" max="20" value="8"></label>
         <button data-cerrar>Listo</button>
       </div>
       <p role="status"></p>
       <div class="foto-opciones"></div>
       <canvas></canvas>
     </dialog>`,
  );
  const entrada = document.querySelector("#foto-archivo");
  const dialogo = document.querySelector("#foto-dialogo");
  const vistaFoto = dialogo.querySelector("canvas");
  const pintura = vistaFoto.getContext("2d");
  const mensaje = dialogo.querySelector("p");
  const opciones = dialogo.querySelector(".foto-opciones");
  const tamano = dialogo.querySelector("input[type=range]");
  const foto = document.createElement("canvas");
  let grupo = "enemigos";

  function elegirGrupo(nuevo) {
    grupo = nuevo;
    dialogo.querySelectorAll("[data-grupo]").forEach((b) => b.classList.toggle("activo", b.dataset.grupo === grupo));
  }

  // Carga los dos equipos de una vez; después se puede corregir cualquiera
  const panel = document.createElement("div");
  panel.id = "foto-panel";
  panel.hidden = true;
  document.body.append(panel);

  function aplicar(lecturas) {
    for (const [grupo, lista] of Object.entries(listas)) {
      lista.clear();
      lecturas.filter((l) => l.grupo === grupo).forEach((l) => lista.add(l.heroe));
    }
    actualizar();
  }

  async function automatico(imagen) {
    panel.textContent = "Leyendo héroes…";
    panel.hidden = false;
    let lecturas = null;
    try {
      lecturas = await marcador.leer(imagen, (n) => (panel.textContent = `Leyendo héroes… ${n}/10`));
    } catch {}
    panel.hidden = true;
    if (!lecturas) return false;

    aplicar(lecturas);
    if (enCelular.matches) irAPagina("estadisticas");
    panel.innerHTML = `<span>¿Alguno está mal? Cámbialo:</span><button data-cerrar>Listo</button><div></div>`;
    lecturas.forEach((lectura) => {
      const fila = document.createElement("label");
      const lista = document.createElement("select");
      HEROES[lectura.rol].forEach((h) => lista.add(new Option(h, h, false, h === lectura.heroe)));
      lista.addEventListener("change", () => {
        lectura.heroe = lista.value;
        marcador.recordar(lista.value, lectura.lienzo);
        aplicar(lecturas);
      });
      fila.className = lectura.grupo;
      fila.append(lectura.lienzo, lista);
      panel.querySelector("div").append(fila);
    });
    panel.querySelector("button").addEventListener("click", () => (panel.hidden = true));
    panel.hidden = false;
    return true;
  }

  boton.addEventListener("click", () => entrada.click());
  entrada.addEventListener("change", () => {
    const archivo = entrada.files[0];
    entrada.value = "";
    if (!archivo) return;
    const imagen = new Image();
    imagen.onload = async () => {
      if (await automatico(imagen)) return;
      // Se reduce la foto para que responda rápido
      const escala = Math.min(1, 1800 / imagen.width);
      foto.width = vistaFoto.width = imagen.width * escala;
      foto.height = vistaFoto.height = imagen.height * escala;
      foto.getContext("2d").drawImage(imagen, 0, 0, foto.width, foto.height);
      pintura.drawImage(foto, 0, 0);
      URL.revokeObjectURL(imagen.src);
      mensaje.textContent = "No encontré el marcador. Toca el centro de cada retrato.";
      opciones.innerHTML = "";
      elegirGrupo(marcando === equipo ? "equipo" : "enemigos");
      dialogo.showModal();
    };
    imagen.src = URL.createObjectURL(archivo);
  });

  vistaFoto.addEventListener("click", async (evento) => {
    const marco = vistaFoto.getBoundingClientRect();
    const escala = vistaFoto.width / marco.width;
    const x = (evento.clientX - marco.left) * escala;
    const y = (evento.clientY - marco.top) * escala;
    const lado = (foto.width * tamano.value) / 100;
    pintura.drawImage(foto, 0, 0);
    pintura.strokeStyle = "#ff8ae2";
    pintura.lineWidth = 3 * escala;
    pintura.strokeRect(x - lado / 2, y - lado / 2, lado, lado);
    mensaje.textContent = "Comparando…";
    try {
      const sugeridos = await reconocer(foto, x, y, lado);
      mensaje.textContent = "¿Quién es? Si no aparece, ajusta el tamaño y toca de nuevo.";
      opciones.innerHTML = sugeridos
        .map(({ heroe }) => `<button data-sugerido="${heroe}"><img src="img/${archivoDe(heroe)}.png" alt=""> ${heroe}</button>`)
        .join("");
    } catch {
      mensaje.textContent = "La foto solo funciona en la página publicada, no abriendo el archivo local.";
    }
  });

  dialogo.addEventListener("click", ({ target }) => {
    const elegido = target.closest("button");
    if (!elegido) return;
    if (elegido.hasAttribute("data-cerrar")) return dialogo.close();
    if (elegido.dataset.grupo) return elegirGrupo(elegido.dataset.grupo);
    const { sugerido } = elegido.dataset;
    if (!sugerido) return;
    if (!listas[grupo].has(sugerido)) alternarHeroe(sugerido, listas[grupo]);
    mensaje.textContent = `${sugerido} marcado. Toca el siguiente retrato.`;
    opciones.innerHTML = "";
  });
})();
