// Lee una captura del marcador: ubica las dos tablas y reconoce los 10 retratos.
// Todo ocurre en el dispositivo. Lo corregido se recuerda para la próxima vez.
(() => {
  const ROLES = ["Tank", "Damage", "Damage", "Support", "Support"];
  const CELDA = 32;
  const GUARDADO = "ow-retratos";

  const lienzo = (ancho, alto) => {
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = alto;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    return [c, ctx];
  };

  // Matiz en 12 grupos; -1 si el píxel no es de color intenso
  function matiz(r, g, b) {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (max < 60 || d / max < 0.45) return -1;
    const h = max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d;
    return Math.round((h + 6) * 2) % 12;
  }

  // Las tablas son las dos franjas anchas de un mismo color
  function ubicarTablas(foto) {
    const ancho = Math.min(foto.width, 1280), escala = foto.width / ancho, alto = Math.round(foto.height / escala);
    const [, ctx] = lienzo(ancho, alto);
    ctx.drawImage(foto, 0, 0, ancho, alto);
    const datos = ctx.getImageData(0, 0, ancho, alto).data;

    const tonos = new Int8Array(ancho * alto);
    for (let i = 0; i < tonos.length; i++) tonos[i] = matiz(datos[i * 4], datos[i * 4 + 1], datos[i * 4 + 2]);

    // Para cada color: se engrosa la mancha (cierra las líneas entre filas) y se miden sus bloques
    const bloques = [];
    const R = Math.round(ancho / 220);
    for (let tono = 0; tono < 12; tono++) {
      const mapa = new Uint8Array(ancho * alto);
      for (let y = R; y < alto - R; y++) {
        for (let x = R; x < ancho - R; x++) {
          const t = tonos[y * ancho + x];
          if (t < 0 || ![0, 1, 11].includes((t - tono + 12) % 12)) continue;
          for (let j = -R; j <= R; j++) mapa.fill(1, (y + j) * ancho + x - R, (y + j) * ancho + x + R + 1);
        }
      }
      for (let inicio = 0; inicio < mapa.length; inicio++) {
        if (!mapa[inicio]) continue;
        mapa[inicio] = 0;
        const pila = [inicio];
        let x0 = ancho, x1 = 0, y0 = alto, y1 = 0;
        while (pila.length) {
          const i = pila.pop(), x = i % ancho, y = (i - x) / ancho;
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          for (const j of [i - 1, i + 1, i - ancho, i + ancho]) {
            if (mapa[j]) {
              mapa[j] = 0;
              pila.push(j);
            }
          }
        }
        const w = x1 - x0 + 1 - 2 * R, h = y1 - y0 + 1 - 2 * R;
        if (w > ancho * 0.3 && h > ancho * 0.09 && w / h > 1.8 && w / h < 3.6) bloques.push({ x: x0 + R, fin: x1 - R, y: y0 + R, alto: h, area: w * h });
      }
    }

    // Las dos manchas más grandes, sin contar la misma dos veces
    const tablas = [];
    for (const bloque of bloques.sort((a, b) => b.area - a.area)) {
      if (tablas.every((t) => Math.abs(t.y - bloque.y) > t.alto / 2)) tablas.push(bloque);
      if (tablas.length === 2) break;
    }
    tablas.sort((a, b) => a.y - b.y);

    // Las dos tablas miden lo mismo y terminan en la misma columna. A veces una mancha
    // parte después de la franja del rol, así que se usa el borde izquierdo más a la izquierda
    const [a, b] = tablas;
    if (!b || Math.abs(a.alto - b.alto) > a.alto * 0.1 || Math.abs(a.fin - b.fin) > ancho * 0.025) return null;
    const x = Math.min(a.x, b.x);
    return tablas.map((t) => ({ x: x * escala, y: t.y * escala, fila: (t.alto * escala) / 5 }));
  }

  // Cada retrato, llevado al mismo tamaño
  function recortar(foto, tablas) {
    return tablas.flatMap((tabla) =>
      ROLES.map((rol, i) => {
        const [c, ctx] = lienzo(CELDA, CELDA);
        ctx.drawImage(foto, tabla.x + tabla.fila * 0.42, tabla.y + tabla.fila * i, tabla.fila * 0.98, tabla.fila * 0.98, 0, 0, CELDA, CELDA);
        return { rol, lienzo: c };
      }),
    );
  }

  const archivoDe = (heroe) =>
    heroe.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const retratos = new Map();
  function retrato(heroe) {
    if (!retratos.has(heroe)) {
      const imagen = new Image();
      imagen.src = `img/${archivoDe(heroe)}.png`;
      retratos.set(heroe, imagen.decode().then(() => imagen));
    }
    return retratos.get(heroe);
  }

  function suavizar(datos, ancho) {
    const salida = new Float32Array(datos.length);
    for (let i = 0; i < datos.length; i += 4) {
      const x = (i / 4) % ancho, y = (i / 4 - x) / ancho;
      for (let c = 0; c < 3; c++) {
        let suma = 0, peso = 0;
        for (let j = -1; j <= 1; j++) {
          for (let k = -1; k <= 1; k++) {
            if (x + k < 0 || x + k >= ancho || y + j < 0 || (y + j) * ancho >= datos.length / 4) continue;
            const p = (2 - Math.abs(j)) * (2 - Math.abs(k));
            suma += p * p * datos[i + (j * ancho + k) * 4 + c];
            peso += p * p;
          }
        }
        salida[i + c] = suma / peso;
      }
    }
    return salida;
  }

  // Zonas de la celda que se comparan: [izquierda, arriba, ancho, alto]
  const ZONAS = [[8, 8, 16, 20], [5, 2, 22, 19], [5, 5, 22, 24]];

  function normalizar(datos, ancho, x, y, w, h) {
    const v = new Float32Array(w * h * 3);
    let n = 0;
    for (let canal = 0; canal < 3; canal++) {
      const desde = n;
      let suma = 0;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) suma += v[n++] = datos[((y + j) * ancho + x + i) * 4 + canal];
      const media = suma / (w * h);
      let norma = 0;
      for (let k = desde; k < n; k++) norma += (v[k] -= media) ** 2;
      norma = Math.sqrt(norma) || 1;
      for (let k = desde; k < n; k++) v[k] /= norma;
    }
    return v;
  }

  const plantillas = new Map();
  async function plantilla(heroe, lado, fondo) {
    const clave = `${heroe}|${lado}|${fondo}`;
    if (!plantillas.has(clave)) {
      const imagen = await retrato(heroe);
      const [, ctx] = lienzo(lado, lado);
      ctx.fillStyle = fondo;
      ctx.fillRect(0, 0, lado, lado);
      ctx.drawImage(imagen, 0, 0, lado, lado);
      plantillas.set(clave, suavizar(ctx.getImageData(0, 0, lado, lado).data, lado));
    }
    return plantillas.get(clave);
  }

  // Busca cada zona de la celda dentro del retrato original, a distintos tamaños.
  // El paso salta tamaños y posiciones: primero se descarta rápido y luego se afina.
  async function puntaje(heroe, zonas, fondo, paso) {
    const mejores = ZONAS.map(() => -1);
    for (let lado = 26; lado <= 52; lado += paso) {
      const datos = await plantilla(heroe, lado, fondo);
      ZONAS.forEach(([, , w, h], z) => {
        for (let y = 0; y + h <= lado; y += paso) {
          for (let x = 0; x + w <= lado; x += paso) {
            const v = normalizar(datos, lado, x, y, w, h);
            let p = 0;
            for (let k = 0; k < v.length; k++) p += v[k] * zonas[z][k];
            if (p / 3 > mejores[z]) mejores[z] = p / 3;
          }
        }
      });
    }
    return mejores.reduce((a, b) => a + b) / ZONAS.length;
  }

  const pixeles = (c) => c.getContext("2d").getImageData(0, 0, CELDA, CELDA).data;
  const firma = (datos, x, y) => normalizar(datos, CELDA, x, y, 24, 24);

  function memoria() {
    try {
      return JSON.parse(localStorage.getItem(GUARDADO)) || {};
    } catch {
      return {};
    }
  }

  function recordar(heroe, celda) {
    const datos = memoria();
    datos[heroe] = celda.toDataURL();
    try {
      localStorage.setItem(GUARDADO, JSON.stringify(datos));
    } catch {}
  }

  // Primero compara con lo ya corregido por la persona
  async function conocidos() {
    return Promise.all(
      // Primero las referencias incluidas y luego lo corregido en este dispositivo
      [...(window.REFERENCIAS || []), ...Object.entries(memoria())].map(async ([heroe, url]) => {
        const imagen = new Image();
        imagen.src = url;
        await imagen.decode();
        const [c, ctx] = lienzo(CELDA, CELDA);
        ctx.drawImage(imagen, 0, 0);
        return { heroe, firma: firma(suavizar(pixeles(c), CELDA), 4, 4) };
      }),
    );
  }

  async function reconocer({ rol, lienzo: celda }, vistos) {
    const datos = suavizar(pixeles(celda), CELDA);
    // La captura puede venir corrida unos píxeles: se prueba en varias posiciones
    const corridas = [];
    for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) corridas.push(firma(datos, x, y));
    const igual = vistos
      .filter((v) => HEROES[rol].includes(v.heroe))
      .map((v) => ({ heroe: v.heroe, p: Math.max(...corridas.map((c) => v.firma.reduce((s, n, i) => s + n * c[i], 0) / 3)) }))
      .sort((a, b) => b.p - a.p)[0];
    if (igual?.p > 0.8) return igual.heroe;

    const zonas = ZONAS.map(([x, y, w, h]) => normalizar(datos, CELDA, x, y, w, h));
    const [r, g, b] = datos.slice((2 * CELDA + 1) * 4);
    const color = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
    const ordenar = async (heroes, paso) => {
      const notas = [];
      for (const heroe of heroes) notas.push({ heroe, p: await puntaje(heroe, zonas, color, paso) });
      return notas.sort((x, y) => y.p - x.p).map((n) => n.heroe);
    };
    const finalistas = (await ordenar(HEROES[rol], 3)).slice(0, 4);
    return (await ordenar(finalistas, 1))[0];
  }

  // Devuelve 10 lecturas (5 de tu equipo y 5 rivales) o null si no hay marcador
  async function leerMarcador(foto, avance = () => {}) {
    const tablas = ubicarTablas(foto);
    if (!tablas) return null;
    const vistos = await conocidos();
    const lecturas = [];
    for (const [i, celda] of recortar(foto, tablas).entries()) {
      avance(i + 1);
      await new Promise((seguir) => setTimeout(seguir));
      lecturas.push({ ...celda, grupo: i < 5 ? "equipo" : "enemigos", heroe: await reconocer(celda, vistos) });
    }
    return lecturas;
  }

  window.marcador = { leer: leerMarcador, recordar };
})();
