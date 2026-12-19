// AIRON Group — menú de celular, filtros, visor de imágenes, formulario y animaciones
document.documentElement.classList.add('js');

// Las animaciones se ven siempre, aunque el teléfono tenga «reducir movimiento» o ahorro de batería
// (pedido del usuario 2026-12-13: en el celular no se veían). Para volver a respetarlo:
// const MOVIMIENTO_REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOVIMIENTO_REDUCIDO = false;

const EN = document.documentElement.lang.startsWith('en');
const MSG = EN
  ? { abrir: 'Open menu', cerrar: 'Close menu', temaOscuro: 'Switch to dark mode', temaClaro: 'Switch to light mode', enviando: 'Sending…', error: "It could not be sent. Please try again later or reach us on Instagram." }
  : { abrir: 'Abrir menú', cerrar: 'Cerrar menú', temaOscuro: 'Cambiar a modo oscuro', temaClaro: 'Cambiar a modo claro', enviando: 'Enviando…', error: 'No se pudo enviar. Probá de nuevo en un rato o escribinos por Instagram.' };

// Hasta 2026-12-19 las áreas, Diseño web y los muros estaban en el inicio: esos enlaces viejos siguen en AIRON Design
if (/^\/(en\/)?$/.test(location.pathname) && /^#(design|areas|diseno-web|muro-.+)$/.test(location.hash)) {
  location.replace(`${location.pathname}design/${location.hash === '#design' ? '' : location.hash}`);
}

document.addEventListener('DOMContentLoaded', () => {
  // Cada parte arranca por separado: si una falla, las demás siguen funcionando
  [menu, tema, apariciones, contadores, textosQueSeArman, cursorEstrella, calculadora, tarifarioDiseno, textosUnicode, mayusculasMinusculas, convertidorPng, visor, tiras, videosLoop, escenas, formulario, filtros, areasInicio, carrusel, sponsors, vitrinaWeb, focoInicio, botonesMagneticos].forEach((iniciar) => {
    try { iniciar(); } catch (e) { console.error(e); }
  });
});

// ----- Modo claro / oscuro -----
// Si el visitante nunca tocó el botón, la web sigue el modo de su compu o celular.
function tema() {
  const html = document.documentElement;
  const boton = document.querySelector('.tema-btn');
  if (!boton) return;
  const sistema = matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name="theme-color"]');
  const oscuro = () => (html.dataset.tema ? html.dataset.tema === 'oscuro' : sistema.matches);
  const pintar = () => {
    const texto = oscuro() ? MSG.temaClaro : MSG.temaOscuro;
    boton.setAttribute('aria-label', texto);
    boton.title = texto;
    if (meta) meta.content = getComputedStyle(html).getPropertyValue('--bg').trim();
  };
  boton.addEventListener('click', () => {
    const nuevo = oscuro() ? 'claro' : 'oscuro';
    html.dataset.tema = nuevo;
    try {
      localStorage.setItem('tema', nuevo);
    } catch (e) {}
    pintar();
  });
  sistema.addEventListener('change', pintar);
  pintar();
}

// ----- Menú de celular -----
function menu() {
  const html = document.documentElement;
  const boton = document.querySelector('.menu-btn');
  const nav = document.getElementById('menu');
  if (!boton || !nav) return;

  const cambiar = (abierto) => {
    html.classList.toggle('menu-open', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? MSG.cerrar : MSG.abrir);
    if (abierto) nav.querySelector('a')?.focus();
  };

  boton.addEventListener('click', () => cambiar(!html.classList.contains('menu-open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) cambiar(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && html.classList.contains('menu-open')) {
      cambiar(false);
      boton.focus();
    }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (e) => e.matches && cambiar(false));
}

// ----- Aparición suave de los elementos al bajar -----
function apariciones() {
  // Los títulos de sección (no los de arriba de todo) se revelan desde abajo, como una línea que sube
  if (!MOVIMIENTO_REDUCIDO) {
    document.querySelectorAll('.h2, .h3, .cta-title').forEach((t) => {
      if (t.closest('.reveal') || t.getBoundingClientRect().top <= innerHeight) return;
      const linea = document.createElement('span');
      linea.className = 'titulo-linea';
      linea.append(...t.childNodes);
      t.append(linea);
      t.classList.add('titulo-revela', 'reveal');
    });
  }
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          obs.unobserve(en.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px' }
  );
  items.forEach((el) => obs.observe(el));
}

// ----- Números que cuentan hacia arriba al aparecer -----
function contadores() {
  const nums = document.querySelectorAll('[data-contar]');
  if (!nums.length || !('IntersectionObserver' in window) || MOVIMIENTO_REDUCIDO) return;
  const animar = (el) => {
    const fin = Number(el.dataset.contar);
    const inicio = performance.now();
    const paso = (t) => {
      const p = Math.min((t - inicio) / 1400, 1);
      el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          animar(en.target);
          obs.unobserve(en.target);
        }
      }),
    { threshold: 0.6 }
  );
  nums.forEach((el) => obs.observe(el));
}

// ----- Textos chicos que se "arman" como un código al aparecer -----
function textosQueSeArman() {
  const items = document.querySelectorAll('.kicker');
  if (!items.length || !('IntersectionObserver' in window) || MOVIMIENTO_REDUCIDO) return;
  const signos = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+<>';
  const armar = (el) => {
    const final = el.textContent;
    const inicio = performance.now();
    el.classList.add('armando');
    // Los lectores de pantalla leen el texto real; las letras al azar son solo visuales
    el.textContent = '';
    const real = document.createElement('span');
    real.className = 'oculto';
    real.textContent = final;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    el.append(real, visual);
    const paso = (t) => {
      const p = Math.min((t - inicio) / 700, 1);
      const fijos = Math.floor(final.length * p);
      visual.textContent = [...final]
        .map((c, i) => (i < fijos || c === ' ' || c === '·' ? c : signos[Math.floor(Math.random() * signos.length)]))
        .join('');
      if (p < 1) requestAnimationFrame(paso);
      else {
        el.textContent = final;
        el.classList.remove('armando');
      }
    };
    requestAnimationFrame(paso);
  };
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          armar(en.target);
          obs.unobserve(en.target);
        }
      }),
    { threshold: 1 }
  );
  items.forEach((el) => obs.observe(el));
}

// ----- Luz roja que sigue al mouse en el carrusel de arriba del inicio (.foco) -----
// Le pasa al CSS la posición del mouse (--mx, --my) una vez por cuadro. Sin mouse queda quieta arriba a la derecha.
function focoInicio() {
  const foco = document.querySelector('.foco');
  if (!foco || !matchMedia('(pointer: fine)').matches || MOVIMIENTO_REDUCIDO) return;
  const zona = foco.parentElement;
  let x = 0, y = 0, pendiente = false;
  zona.addEventListener('pointermove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      const r = foco.getBoundingClientRect();
      foco.style.setProperty('--mx', `${x - r.left}px`);
      foco.style.setProperty('--my', `${y - r.top}px`);
    });
  });
}

// ----- Botones magnéticos: los que tienen data-magnetic se acercan un poco al mouse y vuelven al salir -----
// Sin librerías: cada cuadro el botón recorre una parte del camino hasta su destino (movimiento suave).
function botonesMagneticos() {
  if (!matchMedia('(pointer: fine)').matches || MOVIMIENTO_REDUCIDO) return;
  const FUERZA = 0.3; // qué tanto sigue al mouse (0.3 = un 30 % de la distancia al centro)
  document.querySelectorAll('[data-magnetic]').forEach((b) => {
    let tx = 0, ty = 0, x = 0, y = 0, andando = false;
    const paso = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      const quieto = Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1;
      if (quieto) { x = tx; y = ty; }
      b.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
      andando = !quieto;
      if (andando) requestAnimationFrame(paso);
    };
    const mover = (nx, ny) => {
      tx = nx;
      ty = ny;
      if (!andando) { andando = true; requestAnimationFrame(paso); }
    };
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      mover((e.clientX - (r.left + r.width / 2)) * FUERZA, (e.clientY - (r.top + r.height / 2)) * FUERZA);
    });
    b.addEventListener('pointerleave', () => mover(0, 0));
  });
}

// ----- Cursor con la estrella del logo (solo en computadora) -----
function cursorEstrella() {
  if (!matchMedia('(pointer: fine)').matches || MOVIMIENTO_REDUCIDO) return;
  const html = document.documentElement;
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML =
    '<svg viewBox="731.8 70.7 352.3 352.3" fill="currentColor"><path d="M1084.08,246.8c-158.73,9.62-166.53,17.42-176.15,176.15-9.62-158.73-17.42-166.53-176.15-176.15,158.73-9.62,166.53-17.42,176.15-176.15,9.62,158.73,17.42,166.53,176.15,176.15Z"/></svg><span></span>';
  document.body.appendChild(cursor);
  const etiqueta = cursor.querySelector('span');
  html.classList.add('cursor-activo');

  let x = -100, y = -100, sobreUltimo = null, pendiente = false;
  const actualizar = (sobre) => {
    if (!sobre || !sobre.closest) return;
    const tarjeta = sobre.closest('[data-cursor]');
    const enlace = sobre.closest('a, button, [role="button"], label, summary');
    cursor.classList.toggle('ver', !!tarjeta);
    cursor.classList.toggle('enlace', !tarjeta && !!enlace);
    // Sobre fondos negros o rojos la estrella se pone clara para que no se pierda
    cursor.classList.toggle('oscuro', !!sobre.closest('.site-footer, .numeros, .franja, .menu-open .nav, .cta, .btn-accent'));
    if (tarjeta) etiqueta.textContent = tarjeta.dataset.cursor;
  };
  // La estrella va pegada al mouse y solo se redibuja cuando el mouse se mueve (una vez por cuadro)
  const dibujar = () => {
    pendiente = false;
    cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    actualizar(sobreUltimo);
  };
  addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
    sobreUltimo = e.target;
    cursor.classList.add('visible');
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(dibujar);
    }
  }, { passive: true });
  // Al bajar con la rueda, el contenido se mueve debajo del mouse: se vuelve a revisar qué hay debajo
  addEventListener('scroll', () => actualizar(document.elementFromPoint(x, y)), { passive: true });
  document.addEventListener('mouseleave', () => cursor.classList.remove('visible'));
  // Dentro del visor de imágenes se usa el cursor normal
  const visor = document.querySelector('.visor');
  if (visor) {
    new MutationObserver(() => html.classList.toggle('cursor-activo', !visor.open)).observe(visor, { attributes: true, attributeFilter: ['open'] });
  }
}

// ----- Calculadora de murales (Tarifario Mural) -----
function calculadora() {
  const form = document.querySelector('form.calc');
  if (!form) return;
  const T = JSON.parse(form.dataset.tarifario);
  const X = JSON.parse(form.dataset.textos);
  const idioma = EN ? 'en-US' : 'es-AR';
  const pesos = (v) => new Intl.NumberFormat(idioma, { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(Math.round(v));
  const numero = (v) => new Intl.NumberFormat(idioma, { maximumFractionDigits: 2 }).format(v);
  const plantilla = (t, datos) => t.replace(/\{(\w+)\}/g, (_, k) => datos[k]);
  const salida = form.querySelector('.calc-salida');
  const superficie = form.querySelector('output[name="m2"]');
  const pedir = form.querySelector('.calc-pedir');
  const base = pedir.getAttribute('href');
  // Valor por m² de un tramo; si la tabla dice "B" o "A", esa categoría se cotiza como la indicada
  const valor = (tramo, diseno, cat) => {
    let c = cat;
    while (typeof tramo[diseno][c] === 'string') c = tramo[diseno][c];
    return { valor: tramo[diseno][c], cat: c };
  };
  const fila = (nombre, monto, extra = '') => `<div class="calc-fila${extra}"><dt>${nombre}</dt><dd>${monto}</dd></div>`;
  const descarga = form.querySelector('.calc-descarga');
  // Último resultado calculado: es lo que va al PDF o a la imagen
  let estado = null;

  const calcular = () => {
    const f = new FormData(form);
    const ancho = parseFloat(f.get('ancho'));
    const alto = parseFloat(f.get('alto'));
    const m2 = ancho > 0 && alto > 0 ? Math.round(ancho * alto * 100) / 100 : 0;
    superficie.textContent = m2 ? `${numero(m2)} m²` : '—';
    if (!m2) {
      salida.innerHTML = `<p class="calc-vacio">${X.vacio}</p>`;
      pedir.href = base;
      estado = null;
      descarga.hidden = true;
      return;
    }
    const cliente = f.get('cliente');
    const diseno = f.get('diseno');
    const boceto = f.get('boceto');
    const evento = f.get('evento') === 'on';
    // Viáticos: jornadas de obra × personas × monto por persona y jornada
    const diasObra = Math.max(0, parseInt(f.get('jornadasObra'), 10) || 0);
    const personas = Math.max(1, parseInt(f.get('personas'), 10) || 1);
    const porDia = Math.max(0, parseFloat(f.get('viatico')) || 0);
    const viaticos = diasObra * personas * porDia;
    const detalleViaticos = plantilla(X.viaticoDetalle, { j: plantilla(diasObra === 1 ? X.jornada : X.jornadas, { n: diasObra }), p: plantilla(personas === 1 ? X.personaUna : X.personaVarias, { n: personas }), m: pesos(porDia) });
    form.querySelector('.calc-noincluye').textContent = viaticos ? X.noIncluyeConViaticos : X.noIncluye;
    const datos = [`${X.superficie}: ${numero(ancho)} × ${numero(alto)} m = ${numero(m2)} m²`, `${X.clientes[cliente]} (${cliente})`, X.disenos[diseno], X.bocetos[boceto]];
    if (evento) datos.push(X.eventoCheck);
    if (viaticos) datos.push(`${X.viaticosTitulo}: ${detalleViaticos}`);

    let html;
    let resumen;
    if (m2 > T.megamural.desde) {
      html = `<p class="calc-mega">${X.mega}</p>`;
      resumen = '';
      estado = null;
    } else {
      const i = T.tramos.findIndex((t) => m2 <= t.hasta);
      const tramo = T.tramos[i];
      const { valor: porM2, cat } = valor(tramo, diseno, cliente);
      let pintura = m2 * porM2;
      // Una pared más grande nunca cuesta menos que la más grande del tramo anterior
      let minimo = false;
      if (i > 0) {
        const anterior = T.tramos[i - 1];
        const piso = anterior.hasta * valor(anterior, diseno, cliente).valor;
        if (pintura < piso) {
          pintura = piso;
          minimo = true;
        }
      }
      const recargo = evento ? pintura * T.evento : 0;
      const honorarios = pintura + recargo;
      const disenoMin = boceto === 'propio' ? honorarios * T.boceto.min : boceto === 'adaptar' ? honorarios * T.adaptacion : 0;
      const disenoMax = boceto === 'propio' ? honorarios * T.boceto.max : disenoMin;
      const min = honorarios + disenoMin + viaticos;
      const max = honorarios + disenoMax + viaticos;
      const desde = i > 0 ? T.tramos[i - 1].hasta : 0;
      const total = min === max ? pesos(min) : `${pesos(min)} – ${pesos(max)}`;
      const extras = [evento ? X.evento : '', viaticos ? `${X.viaticosTitulo}: ${detalleViaticos}` : ''].filter(Boolean);
      estado = {
        medidas: `${numero(ancho)} × ${numero(alto)} m`,
        superficie: `${numero(m2)} m²`,
        cliente: `${cat} · ${X.clientes[cat]}`,
        diseno: X.disenos[diseno],
        boceto: X.bocetos[boceto],
        extras,
        filas: [],
        total,
        avisos: [],
        noIncluye: viaticos ? X.noIncluyeConViaticos : X.noIncluye,
      };
      html = '<dl class="calc-filas">';
      html += fila(X.tramo, desde ? plantilla(X.tramoDesde, { d: desde, h: tramo.hasta }) : plantilla(X.tramoHasta, { h: tramo.hasta }));
      html += fila(X.categoria, cat);
      html += fila(X.valorM2, pesos(porM2));
      html += fila(X.pintura, pesos(pintura));
      if (recargo) html += fila(X.evento, pesos(recargo));
      if (boceto === 'propio') html += fila(X.boceto, `${pesos(disenoMin)} – ${pesos(disenoMax)}`);
      if (boceto === 'adaptar') html += fila(X.adaptacion, pesos(disenoMin));
      // Cuánto pesan los viáticos en el total (sobre el total mínimo si hay rango)
      if (viaticos) html += fila(`${X.viaticos} (${detalleViaticos} · ${plantilla(X.delTotal, { p: numero(Math.round((viaticos / min) * 1000) / 10) })})`, pesos(viaticos));
      html += fila(X.total, total, ' calc-total');
      html += '</dl>';
      // Las mismas filas (sin el total) para el documento descargable
      estado.filas = [...html.matchAll(/<div class="calc-fila"><dt>(.*?)<\/dt><dd>(.*?)<\/dd><\/div>/g)].map((m) => [m[1], m[2]]);
      const avisos = [];
      if (cat !== cliente) avisos.push(plantilla(X.pasaA, { de: cliente, a: cat }));
      if (minimo) avisos.push(X.minimo);
      avisos.push(X.pago);
      html += avisos.map((a) => `<p class="calc-aviso">${a}</p>`).join('');
      estado.avisos = avisos;
      resumen = `${X.total}: ${total}`;
    }
    salida.innerHTML = html;
    descarga.hidden = !estado;
    // El botón lleva los datos al formulario de contacto
    const mensaje = [X.mensaje, '', ...datos, resumen].filter((l, k) => l || k === 1).join('\n');
    pedir.href = `${base}&mensaje=${encodeURIComponent(mensaje)}`;
  };
  form.addEventListener('input', (e) => e.target.name !== 'proyecto' && calcular());
  form.addEventListener('change', (e) => e.target.name !== 'proyecto' && calcular());
  form.addEventListener('submit', (e) => e.preventDefault());
  calcular();

  // Descargar el presupuesto como PDF o como imagen
  form.querySelectorAll('.calc-bajar').forEach((boton) =>
    boton.addEventListener('click', async () => {
      if (!estado) return;
      const texto = boton.textContent;
      boton.disabled = true;
      boton.textContent = X.generando;
      try {
        const ahora = new Date();
        const dos = (n) => String(n).padStart(2, '0');
        const dia = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
        const datos = {
          ...estado,
          proyecto: form.querySelector('#calc-proyecto').value.trim(),
          fecha: new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'long', year: 'numeric' }).format(ahora),
          numero: `AIRON-${dia.replace(/-/g, '')}-${dos(ahora.getHours())}${dos(ahora.getMinutes())}`,
        };
        const lienzo = await dibujarPresupuesto(datos, X);
        const nombre = `${X.doc.archivo}-${dia}`;
        if (boton.dataset.formato === 'pdf') {
          const jpeg = await new Promise((r) => lienzo.toBlob(r, 'image/jpeg', 0.92));
          bajarArchivo(pdfConImagen(new Uint8Array(await jpeg.arrayBuffer()), lienzo.width, lienzo.height, datos.numero), `${nombre}.pdf`);
        } else {
          bajarArchivo(await new Promise((r) => lienzo.toBlob(r, 'image/png')), `${nombre}.png`);
        }
      } finally {
        boton.disabled = false;
        boton.textContent = texto;
      }
    })
  );
}

function bajarArchivo(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// Dibuja el presupuesto en una hoja A4 (1240 × 1754 px, 150 ppp) con la identidad de AIRON.
// Si el contenido no entra, se vuelve a dibujar un poco más chico.
async function dibujarPresupuesto(d, X) {
  await Promise.all(['400 40px Anton', '400 20px "Instrument Sans"', '600 20px "Instrument Sans"', '400 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"'].map((f) => document.fonts.load(f)));
  const svgLogo = document.querySelector('.subnav .logo-svg') || document.querySelector('.site-header .logo-svg'); // el de AIRON Design
  const [, , vw, vh] = svgLogo.getAttribute('viewBox').split(' ').map(Number);
  const logo = new Image();
  logo.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgLogo.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace(/currentColor/g, '#111111'));
  await logo.decode();
  for (let escala = 1; ; escala -= 0.05) {
    const { lienzo, fin, limite } = hojaPresupuesto(d, X, logo, vw, vh, escala);
    if (fin <= limite || escala <= 0.7) return lienzo;
  }
}

function hojaPresupuesto(d, X, logo, vw, vh, e) {
  const W = 1240, H = 1754, M = 96, PIE = 110;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const TINTA = '#111111', FONDO = '#F2F0EB', GRIS = '#5A5750', ROJO = '#FF0000';
  const px = (n) => Math.round(n * e);
  const letra = (peso, tam, familia, color = TINTA, espacio = 0) => {
    x.font = `${peso} ${px(tam)}px ${familia}`;
    x.fillStyle = color;
    if ('letterSpacing' in x) x.letterSpacing = `${espacio}px`;
  };
  const MONO = '"IBM Plex Mono"', SANS = '"Instrument Sans"';
  const envolver = (t, ancho) => {
    const lineas = [];
    let l = '';
    for (const p of t.split(' ')) {
      const prueba = l ? `${l} ${p}` : p;
      if (x.measureText(prueba).width > ancho && l) {
        lineas.push(l);
        l = p;
      } else l = prueba;
    }
    if (l) lineas.push(l);
    return lineas;
  };
  const raya = (y, color = TINTA, grosor = 2) => {
    x.fillStyle = color;
    x.fillRect(M, y, W - M * 2, grosor);
  };
  x.fillStyle = FONDO;
  x.fillRect(0, 0, W, H);

  // Logo y, a la derecha, tipo de documento, fecha y número
  x.drawImage(logo, M, M, 380, (380 * vh) / vw);
  x.textAlign = 'right';
  letra(500, 22, MONO, ROJO, 2);
  x.fillText(X.doc.titulo.toUpperCase(), W - M, M + 22);
  letra(400, 22, MONO, GRIS, 1);
  x.fillText(`${X.doc.fecha}: ${d.fecha}`, W - M, M + 56);
  x.fillText(`${X.doc.numero} ${d.numero}`, W - M, M + 88);
  x.textAlign = 'left';
  raya(M + 124);

  // Título
  let y = M + 124 + px(140);
  letra(400, 120, 'Anton');
  x.fillText(X.doc.mural.toUpperCase(), M - 3, y);
  if (d.proyecto) {
    letra(600, 34, SANS);
    for (const l of envolver(`${X.doc.para}: ${d.proyecto}`, W - M * 2)) {
      y += px(46);
      x.fillText(l, M, y);
    }
  }

  // Datos del mural en dos columnas
  y += px(64);
  letra(500, 19, MONO, GRIS, 2);
  x.fillText(X.doc.datos.toUpperCase(), M, y);
  y += px(18);
  raya(y);
  const datos = [
    [X.doc.medidas, d.medidas],
    [X.doc.superficie, d.superficie],
    [X.doc.cliente, d.cliente],
    [X.doc.diseno, d.diseno],
    [X.doc.boceto, d.boceto],
    [X.doc.extras, d.extras.length ? d.extras.join(' · ') : X.doc.ninguno],
  ];
  const col = (W - M * 2 - 48) / 2;
  y += px(42);
  for (let i = 0; i < datos.length; i += 2) {
    let alto = 0;
    for (const k of [0, 1]) {
      const [nombre, valor] = datos[i + k];
      const cx = M + k * (col + 48);
      letra(400, 18, MONO, GRIS, 1);
      x.fillText(nombre.toUpperCase(), cx, y);
      letra(400, 26, SANS);
      const lineas = envolver(valor, col);
      lineas.forEach((l, j) => x.fillText(l, cx, y + px(36) + j * px(33)));
      alto = Math.max(alto, px(36) + lineas.length * px(33));
    }
    y += alto + px(24);
  }

  // Detalle de honorarios (sin tramo ni categoría, que ya están en los datos)
  y += px(16);
  letra(500, 19, MONO, GRIS, 2);
  x.fillText(X.doc.detalle.toUpperCase(), M, y);
  y += px(18);
  raya(y);
  for (const [nombre, monto] of d.filas.filter(([n]) => n !== X.tramo && n !== X.categoria)) {
    y += px(48);
    letra(400, 26, SANS, GRIS);
    x.fillText(nombre, M, y);
    x.textAlign = 'right';
    letra(600, 26, SANS);
    x.fillText(monto, W - M, y);
    x.textAlign = 'left';
    raya(y + px(19), '#D5D1C8', 1);
  }

  // Total
  y += px(84);
  letra(500, 22, MONO, TINTA, 2);
  x.fillText(X.total.toUpperCase(), M, y);
  let tamano = 96;
  letra(400, tamano, 'Anton', ROJO);
  while (x.measureText(d.total).width > W - M * 2 && tamano > 44) {
    tamano -= 4;
    letra(400, tamano, 'Anton', ROJO);
  }
  y += px(tamano) + 4;
  x.fillText(d.total, M - 2, y);

  // Avisos (forma de pago, categoría, mínimo) y aclaraciones
  y += px(48);
  for (const aviso of [...d.avisos, d.noIncluye, X.doc.validez]) {
    letra(400, 22, SANS);
    const lineas = envolver(aviso, W - M * 2 - 28);
    x.fillStyle = ROJO;
    x.fillRect(M, y - px(12), 9, 9);
    letra(400, 22, SANS);
    lineas.forEach((l, j) => x.fillText(l, M + 28, y + j * px(29)));
    y += lineas.length * px(29) + px(12);
  }
  letra(400, 17, MONO, GRIS, 0.5);
  for (const l of envolver(X.fuente, W - M * 2)) {
    y += px(26);
    x.fillText(l, M, y);
  }

  // Pie negro con los datos de contacto
  x.fillStyle = TINTA;
  x.fillRect(0, H - PIE, W, PIE);
  x.fillStyle = ROJO;
  x.fillRect(M, H - PIE / 2 - 7, 14, 14);
  x.font = '500 24px "IBM Plex Mono"';
  if ('letterSpacing' in x) x.letterSpacing = '2px';
  x.fillStyle = FONDO;
  x.fillText('AIRONSTUDIO.COM.AR', M + 34, H - PIE / 2 + 8);
  x.textAlign = 'right';
  x.fillText('@_AIRONSTUDIO', W - M, H - PIE / 2 + 8);
  return { lienzo: c, fin: y, limite: H - PIE - 40 };
}

// Arma un PDF de una página A4 con la imagen (JPEG) del presupuesto, sin librerías
function pdfConImagen(jpeg, ancho, alto, titulo) {
  return pdfConImagenes([{ jpeg, ancho, alto }], titulo);
}

// Arma un PDF A4 con una imagen JPEG por página
function pdfConImagenes(paginas, titulo) {
  const cod = new TextEncoder();
  const partes = [];
  const pos = [];
  let largo = 0;
  const sumar = (d) => {
    const b = typeof d === 'string' ? cod.encode(d) : d;
    partes.push(b);
    largo += b.length;
  };
  const objeto = (n, cuerpo) => {
    pos[n] = largo;
    sumar(`${n} 0 obj\n${cuerpo}\nendobj\n`);
  };
  const PW = 595.28, PH = 841.89;
  // Objetos: 1 catálogo, 2 lista de páginas, y por cada página: hoja, imagen y dibujo; al final, los datos del documento
  const n = paginas.length;
  const hoja = (i) => 3 + i * 3;
  const info = 3 + n * 3;
  sumar('%PDF-1.4\n%âãÏÓ\n');
  objeto(1, '<< /Type /Catalog /Pages 2 0 R >>');
  objeto(2, `<< /Type /Pages /Kids [${paginas.map((_, i) => `${hoja(i)} 0 R`).join(' ')}] /Count ${n} >>`);
  paginas.forEach(({ jpeg, ancho, alto }, i) => {
    const h = hoja(i);
    objeto(h, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${h + 1} 0 R >> >> /Contents ${h + 2} 0 R >>`);
    pos[h + 1] = largo;
    sumar(`${h + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${ancho} /Height ${alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    sumar(jpeg);
    sumar('\nendstream\nendobj\n');
    const dibujo = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
    objeto(h + 2, `<< /Length ${dibujo.length} >>\nstream\n${dibujo}\nendstream`);
  });
  objeto(info, `<< /Title (${titulo}) /Producer (AIRON Design) >>`);
  const xref = largo;
  let fin = `xref\n0 ${info + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= info; i++) fin += `${String(pos[i]).padStart(10, '0')} 00000 n \n`;
  fin += `trailer\n<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  sumar(fin);
  return new Blob(partes, { type: 'application/pdf' });
}

// ----- Tarifario de diseño: precios por tipo de cliente y generador de presupuesto -----
function tarifarioDiseno() {
  const raiz = document.querySelector('.tar');
  if (!raiz) return;
  const C = JSON.parse(raiz.dataset.tarifario);
  const X = JSON.parse(raiz.dataset.textos);
  const idioma = EN ? 'en-US' : 'es-AR';
  const plantilla = (t, datos) => t.replace(/\{(\w+)\}/g, (_, k) => datos[k]);
  const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // Los servicios se leen de la lista de la página
  const catalogo = {};
  raiz.querySelectorAll('.tar-servicio').forEach((li) => {
    const precio = li.querySelector('.tar-precio');
    catalogo[li.dataset.id] = {
      id: li.dataset.id,
      nombre: li.querySelector('.tar-nombre').textContent,
      desc: li.querySelector('.tar-desc')?.textContent || '',
      unidad: li.querySelector('.tar-unidad').textContent,
      rubro: li.closest('.tar-rubro').dataset.rubro,
      precios: precio.dataset.precios ? precio.dataset.precios.split(',').map(Number) : null,
      pct: precio.dataset.pct ? Number(precio.dataset.pct) : 0,
      li,
    };
  });

  // Estado del presupuesto (se guarda en este navegador)
  const CLAVE = 'airon-presupuesto-diseno';
  const estado = { cliente: 1, moneda: 'ARS', items: [], gremio: false, descuento: 0, titulo: '', clienteNombre: '', notas: '', descripciones: true };
  try {
    Object.assign(estado, JSON.parse(localStorage.getItem(CLAVE)) || {});
  } catch (e) {}
  estado.items = (estado.items || []).filter((it) => catalogo[it.id]);
  const guardar = () => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (e) {}
  };

  const redondear = (v) => Math.ceil(v / C.redondeo) * C.redondeo;
  const dinero = (v) =>
    estado.moneda === 'USD'
      ? new Intl.NumberFormat(idioma, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Math.round(v / C.dolar))
      : new Intl.NumberFormat(idioma, { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(v);
  const fijo = (it) => redondear(catalogo[it.id].precios[estado.cliente] * (it.adaptacion ? C.adaptacion : 1)) * it.cantidad;
  // Los servicios en porcentaje (desarrollo a medida, multi lenguaje) se calculan sobre los servicios web del presupuesto
  const baseWeb = () => estado.items.filter((it) => !catalogo[it.id].pct && catalogo[it.id].rubro === 'web').reduce((s, it) => s + fijo(it), 0);
  const monto = (it) => (catalogo[it.id].pct ? redondear(baseWeb() * catalogo[it.id].pct) * it.cantidad : fijo(it));
  const cuentas = () => {
    const lineas = estado.items.map((it) => ({ it, s: catalogo[it.id], monto: monto(it) }));
    const subtotal = lineas.reduce((s, l) => s + l.monto, 0);
    const gremio = estado.gremio ? Math.round((subtotal * C.gremio) / C.redondeo) * C.redondeo : 0;
    const descuento = estado.descuento ? Math.round(((subtotal - gremio) * estado.descuento) / 100 / C.redondeo) * C.redondeo : 0;
    const total = subtotal - gremio - descuento;
    return { lineas, subtotal, gremio, descuento, total, anticipo: redondear(total * C.anticipo) };
  };

  const lista = raiz.querySelector('.tar-items');
  const totales = raiz.querySelector('.tar-totales');
  const contador = raiz.querySelector('.tar-contador');
  const botones = raiz.querySelectorAll('.tar-bajar, .tar-vaciar');

  const pintar = () => {
    // Precios de la lista y hora de trabajo según cliente y moneda
    raiz.querySelectorAll('.tar-precio[data-precios]').forEach((p) => {
      p.textContent = dinero(Number(p.dataset.precios.split(',')[estado.cliente]));
    });
    raiz.querySelector('[data-ref="hora"]').textContent = dinero(C.horaTrabajo);
    // Marcar en la lista lo que ya está en el presupuesto
    const cantidades = Object.fromEntries(estado.items.map((it) => [it.id, it.cantidad]));
    Object.values(catalogo).forEach((s) => {
      const n = cantidades[s.id];
      s.li.classList.toggle('en-presupuesto', !!n);
      const b = s.li.querySelector('.tar-agregar');
      b.textContent = n ? `${X.agregado} · ${n}` : X.agregar;
    });
    const c = cuentas();
    contador.textContent = estado.items.length;
    lista.innerHTML = c.lineas.length
      ? `<ul class="tar-lineas">${c.lineas
          .map(
            ({ it, s, monto: m }) => `<li class="tar-linea" data-id="${s.id}">
            <div class="tar-linea-cabeza"><span class="tar-linea-nombre">${escapar(s.nombre)}</span><span class="tar-linea-monto">${dinero(m)}</span><button type="button" class="tar-quitar" data-accion="quitar" aria-label="${X.quitar}: ${escapar(s.nombre)}">×</button></div>
            <div class="tar-linea-controles">
              <span class="tar-cantidad" role="group" aria-label="${X.cantidad}"><button type="button" data-accion="menos" aria-label="−1">−</button><span>${it.cantidad}</span><button type="button" data-accion="mas" aria-label="+1">+</button></span>
              <span class="mono tar-linea-unidad">${escapar(s.unidad)}</span>
              ${s.pct ? '' : `<label class="tar-adapt"><input type="checkbox" data-accion="adaptacion"${it.adaptacion ? ' checked' : ''}> ${X.adaptacion}</label>`}
            </div>
          </li>`
          )
          .join('')}</ul>`
      : `<p class="tar-vacio">${X.vacio}</p>`;
    const fila = (t, v, clase = '') => `<div class="calc-fila${clase}"><dt>${t}</dt><dd>${v}</dd></div>`;
    totales.innerHTML = c.lineas.length
      ? fila(X.subtotal, dinero(c.subtotal)) +
        (c.gremio ? fila(X.gremioFila, `− ${dinero(c.gremio)}`) : '') +
        (c.descuento ? fila(plantilla(X.descuentoFila, { p: estado.descuento }), `− ${dinero(c.descuento)}`) : '') +
        fila(X.total, dinero(c.total), ' calc-total') +
        fila(X.anticipoFila, dinero(c.anticipo))
      : '';
    botones.forEach((b) => (b.disabled = !c.lineas.length));
    guardar();
  };

  // Cargar en los campos lo que estaba guardado
  const campo = (n) => raiz.querySelector(`[name="${n}"]`);
  raiz.querySelector(`input[name="cliente"][value="${estado.cliente}"]`).checked = true;
  raiz.querySelector(`input[name="moneda"][value="${estado.moneda}"]`).checked = true;
  campo('gremio').checked = estado.gremio;
  campo('descuento').value = estado.descuento;
  campo('titulo').value = estado.titulo;
  campo('clienteNombre').value = estado.clienteNombre;
  campo('notas').value = estado.notas;
  campo('descripciones').checked = estado.descripciones;

  raiz.addEventListener('click', (e) => {
    const agregar = e.target.closest('.tar-agregar');
    if (agregar) {
      const it = estado.items.find((i) => i.id === agregar.dataset.id);
      if (it) it.cantidad += 1;
      else estado.items.push({ id: agregar.dataset.id, cantidad: 1, adaptacion: false });
      pintar();
      return;
    }
    const accion = e.target.closest('[data-accion]');
    const linea = e.target.closest('.tar-linea');
    if (accion && linea && accion.dataset.accion !== 'adaptacion') {
      const i = estado.items.findIndex((it) => it.id === linea.dataset.id);
      if (accion.dataset.accion === 'mas') estado.items[i].cantidad += 1;
      if (accion.dataset.accion === 'menos') estado.items[i].cantidad = Math.max(1, estado.items[i].cantidad - 1);
      if (accion.dataset.accion === 'quitar') estado.items.splice(i, 1);
      pintar();
    }
    if (e.target.closest('.tar-vaciar')) {
      estado.items = [];
      pintar();
    }
  });
  raiz.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.accion === 'adaptacion') {
      estado.items.find((it) => it.id === t.closest('.tar-linea').dataset.id).adaptacion = t.checked;
    } else if (t.name === 'cliente') estado.cliente = Number(t.value);
    else if (t.name === 'moneda') estado.moneda = t.value;
    else if (t.name === 'gremio') estado.gremio = t.checked;
    else if (t.name === 'descripciones') estado.descripciones = t.checked;
    else return;
    pintar();
  });
  raiz.addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'descuento') {
      estado.descuento = Math.min(100, Math.max(0, parseFloat(t.value) || 0));
      pintar();
    } else if (['titulo', 'clienteNombre', 'notas'].includes(t.name)) {
      estado[t.name] = t.value;
      guardar();
    }
  });

  // Filtro por rubro y buscador
  let rubro = 'todos';
  const buscador = raiz.querySelector('#tar-buscar');
  const filtrar = () => {
    const q = buscador.value.trim().toLowerCase();
    let visibles = 0;
    raiz.querySelectorAll('.tar-rubro').forEach((sec) => {
      let n = 0;
      sec.querySelectorAll('.tar-servicio').forEach((li) => {
        const ok = (rubro === 'todos' || sec.dataset.rubro === rubro) && (!q || li.dataset.texto.includes(q));
        li.hidden = !ok;
        if (ok) n++;
      });
      sec.hidden = !n;
      visibles += n;
    });
    raiz.querySelector('.tar-sin').hidden = visibles > 0;
  };
  raiz.querySelectorAll('.tar-rubros .pill').forEach((b) =>
    b.addEventListener('click', () => {
      rubro = b.dataset.rubro;
      raiz.querySelectorAll('.tar-rubros .pill').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      filtrar();
    })
  );
  buscador.addEventListener('input', filtrar);

  // Descargas
  raiz.querySelectorAll('.tar-bajar').forEach((boton) =>
    boton.addEventListener('click', async () => {
      const c = cuentas();
      if (!c.lineas.length) return;
      const texto = boton.textContent;
      boton.disabled = true;
      boton.textContent = X.generando || '…';
      try {
        const ahora = new Date();
        const dos = (n) => String(n).padStart(2, '0');
        const dia = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
        const datos = {
          ...c,
          dinero,
          titulo: estado.titulo.trim(),
          cliente: estado.clienteNombre.trim(),
          notas: estado.notas.trim(),
          descripciones: estado.descripciones,
          tipo: X.clientes[estado.cliente],
          moneda: estado.moneda,
          gremioAplicado: estado.gremio,
          descuentoPct: estado.descuento,
          fecha: new Intl.DateTimeFormat(idioma, { day: 'numeric', month: 'long', year: 'numeric' }).format(ahora),
          numero: `AIRON-D-${dia.replace(/-/g, '')}-${dos(ahora.getHours())}${dos(ahora.getMinutes())}`,
          fuente: plantilla(X.doc.fuente, { version: C.version }),
        };
        const hojas = await hojasPresupuestoDiseno(datos, X, C);
        const nombre = `${X.doc.archivo}-${dia}`;
        if (boton.dataset.formato === 'pdf') {
          const paginas = [];
          for (const h of hojas) paginas.push({ jpeg: new Uint8Array(await (await new Promise((r) => h.toBlob(r, 'image/jpeg', 0.92))).arrayBuffer()), ancho: h.width, alto: h.height });
          bajarArchivo(pdfConImagenes(paginas, datos.numero), `${nombre}.pdf`);
        } else {
          // Una sola imagen con todas las hojas una debajo de la otra
          const junta = document.createElement('canvas');
          junta.width = hojas[0].width;
          junta.height = hojas.reduce((s, h) => s + h.height, 0);
          let y = 0;
          for (const h of hojas) {
            junta.getContext('2d').drawImage(h, 0, y);
            y += h.height;
          }
          bajarArchivo(await new Promise((r) => junta.toBlob(r, 'image/png')), `${nombre}.png`);
        }
      } finally {
        boton.disabled = false;
        boton.textContent = texto;
      }
    })
  );

  pintar();
}

// Dibuja el presupuesto de diseño en hojas A4; si no entra, sigue en otra hoja
async function hojasPresupuestoDiseno(d, X, C) {
  const plantilla = (t, datos) => t.replace(/\{(\w+)\}/g, (_, k) => datos[k]);
  await Promise.all(['400 40px Anton', '400 20px "Instrument Sans"', '600 20px "Instrument Sans"', '400 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"'].map((f) => document.fonts.load(f)));
  const svgLogo = document.querySelector('.subnav .logo-svg') || document.querySelector('.site-header .logo-svg'); // el de AIRON Design
  const [, , vw, vh] = svgLogo.getAttribute('viewBox').split(' ').map(Number);
  const logo = new Image();
  logo.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgLogo.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace(/currentColor/g, '#111111'));
  await logo.decode();

  const W = 1240, H = 1754, M = 96, PIE = 110, LIMITE = H - PIE - 50;
  const TINTA = '#111111', FONDO = '#F2F0EB', GRIS = '#5A5750', ROJO = '#FF0000', LINEA = '#D5D1C8';
  const MONO = '"IBM Plex Mono"', SANS = '"Instrument Sans"';
  const hojas = [];
  let x, y;
  let enTabla = false; // si la tabla sigue en la hoja nueva, se repite su encabezado
  const letra = (peso, tam, familia, color = TINTA, espacio = 0) => {
    x.font = `${peso} ${tam}px ${familia}`;
    x.fillStyle = color;
    if ('letterSpacing' in x) x.letterSpacing = `${espacio}px`;
  };
  const envolver = (t, ancho) => {
    const lineas = [];
    let l = '';
    for (const p of String(t).split(' ')) {
      const prueba = l ? `${l} ${p}` : p;
      if (x.measureText(prueba).width > ancho && l) {
        lineas.push(l);
        l = p;
      } else l = prueba;
    }
    if (l) lineas.push(l);
    return lineas;
  };
  const raya = (yy, color = TINTA, grosor = 2) => {
    x.fillStyle = color;
    x.fillRect(M, yy, W - M * 2, grosor);
  };
  const nuevaHoja = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    hojas.push(c);
    x = c.getContext('2d');
    x.fillStyle = FONDO;
    x.fillRect(0, 0, W, H);
    const primera = hojas.length === 1;
    const ancho = primera ? 380 : 260;
    x.drawImage(logo, M, M, ancho, (ancho * vh) / vw);
    x.textAlign = 'right';
    letra(500, 22, MONO, ROJO, 2);
    x.fillText(X.doc.titulo.toUpperCase(), W - M, M + 22);
    letra(400, 22, MONO, GRIS, 1);
    x.fillText(`${X.doc.fecha}: ${d.fecha}`, W - M, M + 56);
    x.fillText(`${X.doc.numero} ${d.numero}`, W - M, M + 88);
    x.textAlign = 'left';
    raya(M + 124);
    y = M + 124;
  };
  const espacio = (alto) => {
    if (y + alto > LIMITE) {
      nuevaHoja();
      y += 40;
      if (enTabla) encabezadoTabla();
    }
  };
  const encabezadoTabla = () => {
    letra(500, 19, MONO, GRIS, 2);
    x.fillText(X.doc.servicio.toUpperCase(), M, y + 30);
    x.textAlign = 'right';
    x.fillText(X.doc.importe.toUpperCase(), W - M, y + 30);
    x.textAlign = 'left';
    y += 44;
    raya(y);
  };

  nuevaHoja();
  // Título, cliente y datos generales
  y += 130;
  letra(400, 104, 'Anton');
  const titulo = (d.titulo || X.doc.titulo).toUpperCase();
  let tam = 104;
  while (x.measureText(titulo).width > W - M * 2 && tam > 56) {
    tam -= 4;
    letra(400, tam, 'Anton');
  }
  for (const l of envolver(titulo, W - M * 2).slice(0, 2)) {
    x.fillText(l, M - 3, y);
    y += tam * 0.95;
  }
  y += 6;
  if (d.cliente) {
    letra(600, 32, SANS);
    for (const l of envolver(`${X.doc.para}: ${d.cliente}`, W - M * 2)) {
      x.fillText(l, M, y);
      y += 42;
    }
  }
  letra(400, 20, MONO, GRIS, 1);
  x.fillText(`${X.cliente.toUpperCase()}: ${d.tipo.toUpperCase()}   ·   ${X.moneda.toUpperCase()}: ${d.moneda}`, M, y + 4);
  y += 36;

  // Tabla de servicios
  encabezadoTabla();
  enTabla = true;
  for (const { it, s, monto } of d.lineas) {
    letra(600, 26, SANS);
    const nombre = envolver(s.nombre, W - M * 2 - 260);
    letra(400, 18, MONO, GRIS, 0.5);
    const meta = `${s.unidad.toUpperCase()} × ${it.cantidad}${it.adaptacion ? ` · ${X.adaptacion.toUpperCase()}` : ''}${s.pct ? ` · ${plantilla(X.adicional, { p: Math.round(s.pct * 100) }).toUpperCase()}` : ''}`;
    letra(400, 20, SANS, GRIS);
    const desc = d.descripciones && s.desc ? envolver(s.desc, W - M * 2 - 260) : [];
    const alto = 24 + nombre.length * 34 + 30 + desc.length * 27 + 22;
    espacio(alto);
    y += 24;
    letra(600, 26, SANS);
    nombre.forEach((l, j) => x.fillText(l, M, y + 26 + j * 34));
    x.textAlign = 'right';
    x.fillText(d.dinero(monto), W - M, y + 26);
    x.textAlign = 'left';
    y += nombre.length * 34;
    letra(400, 18, MONO, GRIS, 0.5);
    x.fillText(meta, M, y + 22);
    y += 30;
    letra(400, 20, SANS, GRIS);
    desc.forEach((l, j) => x.fillText(l, M, y + 22 + j * 27));
    y += desc.length * 27 + 22;
    raya(y, LINEA, 1);
  }

  enTabla = false;
  // Totales
  const filaTotal = (t, v) => {
    espacio(46);
    y += 42;
    letra(400, 24, SANS, GRIS);
    x.fillText(t, M, y);
    x.textAlign = 'right';
    letra(600, 24, SANS);
    x.fillText(v, W - M, y);
    x.textAlign = 'left';
  };
  filaTotal(X.subtotal, d.dinero(d.subtotal));
  if (d.gremio) filaTotal(X.gremioFila, `− ${d.dinero(d.gremio)}`);
  if (d.descuento) filaTotal(plantilla(X.descuentoFila, { p: d.descuentoPct }), `− ${d.dinero(d.descuento)}`);
  espacio(150);
  y += 70;
  letra(500, 22, MONO, TINTA, 2);
  x.fillText(X.total.toUpperCase(), M, y);
  tam = 96;
  letra(400, tam, 'Anton', ROJO);
  while (x.measureText(d.dinero(d.total)).width > W - M * 2 && tam > 44) {
    tam -= 4;
    letra(400, tam, 'Anton', ROJO);
  }
  y += tam + 4;
  x.fillText(d.dinero(d.total), M - 2, y);
  filaTotal(X.anticipoFila, d.dinero(d.anticipo));

  // Notas, aclaraciones y fuente
  y += 30;
  const parrafo = (t, cuadro = true) => {
    letra(400, 22, SANS);
    const lineas = envolver(t, W - M * 2 - 28);
    espacio(lineas.length * 29 + 14);
    y += 14;
    if (cuadro) {
      x.fillStyle = ROJO;
      x.fillRect(M, y + 10, 9, 9);
    }
    letra(400, 22, SANS);
    lineas.forEach((l, j) => x.fillText(l, M + 28, y + 22 + j * 29));
    y += lineas.length * 29;
  };
  if (d.notas) parrafo(`${X.doc.notas}: ${d.notas}`);
  parrafo(X.nota);
  parrafo(X.doc.validez);
  letra(400, 17, MONO, GRIS, 0.5);
  for (const l of envolver(d.fuente, W - M * 2)) {
    espacio(26);
    y += 26;
    x.fillText(l, M, y + 8);
  }

  // Pie con contacto y número de página en cada hoja
  hojas.forEach((h, i) => {
    const c = h.getContext('2d');
    c.fillStyle = TINTA;
    c.fillRect(0, H - PIE, W, PIE);
    c.fillStyle = ROJO;
    c.fillRect(M, H - PIE / 2 - 7, 14, 14);
    c.font = '500 22px "IBM Plex Mono"';
    if ('letterSpacing' in c) c.letterSpacing = '2px';
    c.fillStyle = FONDO;
    c.textAlign = 'left';
    c.fillText('AIRONSTUDIO.COM.AR', M + 34, H - PIE / 2 + 8);
    c.textAlign = 'right';
    c.fillText(hojas.length > 1 ? `${plantilla(X.doc.pagina, { n: i + 1, t: hojas.length }).toUpperCase()}   ·   @_AIRONSTUDIO` : '@_AIRONSTUDIO', W - M, H - PIE / 2 + 8);
  });
  return hojas;
}

// ----- Letras Unicode: el mismo texto en estilos de caracteres especiales -----
const ESTILOS_UNICODE = (() => {
  // Letras matemáticas de Unicode: A-Z, a-z y 0-9 empiezan en un código fijo; algunas letras están en otro lugar
  const mat = (A, a, d = 0, excepciones = {}) => (c) => {
    if (excepciones[c]) return excepciones[c];
    const k = c.codePointAt(0);
    if (k >= 65 && k <= 90 && A) return String.fromCodePoint(A + k - 65);
    if (k >= 97 && k <= 122 && a) return String.fromCodePoint(a + k - 97);
    if (k >= 48 && k <= 57 && d) return String.fromCodePoint(d + k - 48);
    return c;
  };
  const tabla = (de, a) => {
    const m = {};
    const hacia = [...a];
    [...de].forEach((c, i) => (m[c] = hacia[i]));
    return (c) => m[c] ?? c;
  };
  const mayus = (base, cero, uno) => (c) => {
    const k = c.toUpperCase().codePointAt(0);
    if (k >= 65 && k <= 90) return String.fromCodePoint(base + k - 65);
    if (cero && k === 48) return cero;
    if (uno && k >= 49 && k <= 57) return String.fromCodePoint(uno + k - 49);
    return c;
  };
  const combinar = (marca) => (c) => (/\s/.test(c) ? c : c + marca);
  const volteo = tabla(
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?¡¿\'"()[]{}<>&_;',
    'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ꓭƆꓷƎℲ⅁HIſꓘ⅂WNOԀꝹꓤS⊥∩ΛMX⅄Z0ƖᄅƐㄣϛ9ㄥ86˙\'¡¿!?,„)(][}{><⅋‾؛'
  );
  const superindice = tabla('abcdefghijklmnoprstuvwxyzABDEGHIJKLMNOPRTUVW0123456789+-=()', 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾');
  const estilos = {
    negrita: mat(0x1d400, 0x1d41a, 0x1d7ce),
    cursiva: mat(0x1d434, 0x1d44e, 0, { h: 'ℎ' }),
    negritaCursiva: mat(0x1d468, 0x1d482, 0x1d7ce),
    sans: mat(0x1d5a0, 0x1d5ba, 0x1d7e2),
    sansNegrita: mat(0x1d5d4, 0x1d5ee, 0x1d7ec),
    sansCursiva: mat(0x1d608, 0x1d622),
    sansNegritaCursiva: mat(0x1d63c, 0x1d656, 0x1d7ec),
    escritura: mat(0x1d49c, 0x1d4b6, 0, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }),
    escrituraNegrita: mat(0x1d4d0, 0x1d4ea),
    gotica: mat(0x1d504, 0x1d51e, 0, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }),
    goticaNegrita: mat(0x1d56c, 0x1d586),
    doble: mat(0x1d538, 0x1d552, 0x1d7d8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }),
    mono: mat(0x1d670, 0x1d68a, 0x1d7f6),
    ancha: (c) => {
      const k = c.codePointAt(0);
      if (c === ' ') return '\u3000';
      return k >= 0x21 && k <= 0x7e ? String.fromCodePoint(k + 0xfee0) : c;
    },
    circulos: (c) => {
      const k = c.codePointAt(0);
      if (k >= 65 && k <= 90) return String.fromCodePoint(0x24b6 + k - 65);
      if (k >= 97 && k <= 122) return String.fromCodePoint(0x24d0 + k - 97);
      if (k === 48) return '⓪';
      if (k >= 49 && k <= 57) return String.fromCodePoint(0x2460 + k - 49);
      return c;
    },
    circulosNegros: mayus(0x1f150, '⓿', 0x2776),
    cuadros: mayus(0x1f130),
    cuadrosNegros: mayus(0x1f170),
    versalitas: tabla('abcdefghijklmnopqrstuvwxyz', 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'),
    superindice,
    invertida: volteo,
    tachada: combinar('\u0336'),
    subrayada: combinar('\u0332'),
    dobleSubrayado: combinar('\u0333'),
    barrada: combinar('\u0338'),
  };
  // Las tildes se separan de la letra (á = a + ´) para que la letra tome el estilo y la tilde quede encima
  return (id, texto) => {
    const f = estilos[id];
    if (!f) return texto;
    if (id === 'invertida') return [...texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].map(f).reverse().join('');
    // Tachada y subrayadas: la marca va después de cada letra completa (con su tilde)
    if (['tachada', 'subrayada', 'dobleSubrayado', 'barrada'].includes(id)) return [...texto.normalize('NFC')].map(f).join('');
    return [...texto.normalize('NFD')].map((c) => (/[\u0300-\u036f]/.test(c) ? c : f(c))).join('');
  };
})();

function textosUnicode() {
  const raiz = document.querySelector('.uni:not(.may)');
  if (!raiz) return;
  const campo = raiz.querySelector('#uni-texto');
  const pintar = () => {
    const texto = campo.value || campo.placeholder;
    raiz.querySelectorAll('.uni-estilo').forEach((li) => {
      li.querySelector('.uni-resultado').textContent = ESTILOS_UNICODE(li.dataset.estilo, texto);
    });
  };
  raiz.addEventListener('click', async (e) => {
    const boton = e.target.closest('.uni-copiar');
    if (boton) {
      await copiarTexto(boton.closest('.uni-estilo').querySelector('.uni-resultado').textContent);
      boton.textContent = raiz.dataset.copiado;
      boton.classList.add('copiado');
      setTimeout(() => {
        boton.textContent = raiz.dataset.copiar;
        boton.classList.remove('copiado');
      }, 1600);
    }
    if (e.target.closest('.uni-limpiar')) {
      campo.value = '';
      campo.focus();
      pintar();
    }
  });
  campo.addEventListener('input', pintar);
  // La primera vez que se toca el campo, el ejemplo queda seleccionado: al escribir se reemplaza
  campo.addEventListener('focus', () => { if (campo.value === campo.defaultValue) setTimeout(() => campo.select(), 0); }, { once: true });
  pintar();
}

// Copia al portapapeles (lo usan las herramientas de texto)
async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch (e) {
    // Navegadores sin permiso de portapapeles: se copia seleccionando un campo oculto
    const t = document.createElement('textarea');
    t.value = texto;
    t.setAttribute('readonly', '');
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.append(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
}

// ----- Mayúsculas y minúsculas: el mismo texto en distintos formatos -----
const MAYUS = (() => {
  const letra = /\p{L}/u;
  // Palabras cortas que en "tipo título" van en minúscula (salvo al empezar)
  const menores = {
    es: new Set('a al ante con de del e el en entre la las lo los o para por que se sin sobre su sus u un una unos unas y'.split(' ')),
    en: new Set('a an and as at but by for from in into nor of on or over per the to up via vs with'.split(' ')),
  };
  const oracion = (t, lang) => {
    let mayus = true;
    let r = '';
    for (const c of t.toLocaleLowerCase(lang)) {
      if (letra.test(c)) {
        r += mayus ? c.toLocaleUpperCase(lang) : c;
        mayus = false;
      } else {
        r += c;
        if ('.!?…\n'.includes(c)) mayus = true;
      }
    }
    return r;
  };
  const palabras = (t, lang) =>
    t.toLocaleLowerCase(lang).replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase(lang));
  const titulo = (t, lang) => {
    const chicas = menores[lang.slice(0, 2)] || menores.es;
    let inicio = true;
    return t
      .toLocaleLowerCase(lang)
      .split(/([^\p{L}\p{N}'’]+)/u)
      .map((parte) => {
        if (!/\p{L}/u.test(parte)) {
          if (/[.!?:…\n]/.test(parte)) inicio = true;
          return parte;
        }
        const r = inicio || !chicas.has(parte) ? parte.charAt(0).toLocaleUpperCase(lang) + parte.slice(1) : parte;
        inicio = false;
        return r;
      })
      .join('');
  };
  const invertir = (t, lang) =>
    [...t].map((c) => (c === c.toLocaleUpperCase(lang) ? c.toLocaleLowerCase(lang) : c.toLocaleUpperCase(lang))).join('');
  const alternar = (t, lang) => {
    let i = 0;
    return [...t].map((c) => (letra.test(c) ? (i++ % 2 ? c.toLocaleUpperCase(lang) : c.toLocaleLowerCase(lang)) : c)).join('');
  };
  // Quita tildes y diéresis pero conserva la ñ
  const sinTildes = (t) => t.normalize('NFD').replace(/(?<![nN])\u0303|[\u0300-\u0302\u0304-\u036f]/g, '').normalize('NFC');
  return {
    oracion,
    minusculas: (t, lang) => t.toLocaleLowerCase(lang),
    mayusculas: (t, lang) => t.toLocaleUpperCase(lang),
    palabras,
    titulo,
    invertir,
    alternar,
    sinTildes,
  };
})();

function mayusculasMinusculas() {
  const raiz = document.querySelector('.uni.may');
  if (!raiz) return;
  const campo = raiz.querySelector('#may-texto');
  const cuenta = raiz.querySelector('.may-cuenta');
  const T = JSON.parse(raiz.dataset.cuenta);
  const lang = raiz.lang || 'es';
  const pintar = () => {
    const texto = campo.value || campo.placeholder;
    raiz.querySelectorAll('.uni-estilo').forEach((li) => {
      li.querySelector('.uni-resultado').textContent = MAYUS[li.dataset.modo](texto, lang);
    });
    const v = campo.value;
    const n = (x) => x.toLocaleString(lang);
    const palabras = (v.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
    const lineas = v ? v.split('\n').length : 0;
    cuenta.textContent = `${n([...v].length)} ${T.caracteres} · ${n(palabras)} ${T.palabras} · ${n(lineas)} ${T.lineas}`;
  };
  raiz.addEventListener('click', async (e) => {
    const boton = e.target.closest('.uni-copiar');
    if (boton) {
      await copiarTexto(boton.closest('.uni-estilo').querySelector('.uni-resultado').textContent);
      boton.textContent = raiz.dataset.copiado;
      boton.classList.add('copiado');
      setTimeout(() => {
        boton.textContent = raiz.dataset.copiar;
        boton.classList.remove('copiado');
      }, 1600);
    }
    if (e.target.closest('.uni-limpiar')) {
      campo.value = '';
      campo.focus();
      pintar();
    }
  });
  campo.addEventListener('input', pintar);
  pintar();
}

// ----- Convertir a PNG: todo se procesa en el navegador, nada se sube -----
// Quitar fondo con IA: el motor (ONNX Runtime Web, de Microsoft) y el modelo (U²-Net chico, licencia Apache 2.0)
// están guardados en /ia/ dentro de la misma web y se descargan solo cuando alguien activa la opción.
// Todo corre en el navegador: la imagen nunca sale del dispositivo.
let motorIa;
const cargarIa = () =>
  (motorIa ||= (async () => {
    const ort = await import('/ia/ort.wasm.min.mjs');
    ort.env.wasm.wasmPaths = '/ia/';
    ort.env.wasm.numThreads = 1;
    const sesion = await ort.InferenceSession.create('/ia/u2netp.onnx', { executionProviders: ['wasm'] });
    return { ort, sesion };
  })().catch((e) => {
    motorIa = null; // si falló (por ejemplo, sin conexión), se puede volver a intentar
    throw e;
  }));

// Devuelve una máscara de 320×320: opaca donde está el sujeto, transparente donde está el fondo
const LADO_IA = 320;
const mascaraIa = async (original) => {
  const { ort, sesion } = await cargarIa();
  const L = LADO_IA, N = L * L;
  const c = document.createElement('canvas');
  c.width = c.height = L;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high';
  x.drawImage(original, 0, 0, L, L);
  const d = x.getImageData(0, 0, L, L).data;
  // Preparar la imagen como la espera el modelo: valores de 0 a 1 y normalizados por canal
  let max = 1;
  for (let i = 0; i < d.length; i += 4) max = Math.max(max, d[i], d[i + 1], d[i + 2]);
  const media = [0.485, 0.456, 0.406], desvio = [0.229, 0.224, 0.225];
  const t = new Float32Array(3 * N);
  for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) t[k * N + i] = (d[i * 4 + k] / max - media[k]) / desvio[k];
  const salida = await sesion.run({ [sesion.inputNames[0]]: new ort.Tensor('float32', t, [1, 3, L, L]) });
  const o = salida[sesion.outputNames[0]].data;
  let mi = Infinity, ma = -Infinity;
  for (let i = 0; i < N; i++) {
    if (o[i] < mi) mi = o[i];
    if (o[i] > ma) ma = o[i];
  }
  const m = x.createImageData(L, L);
  for (let i = 0; i < N; i++) {
    // Un poco de contraste en el borde: menos halo del fondo sin cortar pelos ni sombras suaves
    const v = ((o[i] - mi) / (ma - mi || 1) - 0.1) / 0.8;
    m.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, v)) * 255);
  }
  x.putImageData(m, 0, 0);
  return c;
};

function convertidorPng() {
  const raiz = document.querySelector('.png');
  if (!raiz) return;
  const X = JSON.parse(raiz.dataset.textos);
  const entrada = raiz.querySelector('#png-archivos');
  const zona = raiz.querySelector('.png-zona');
  const lista = raiz.querySelector('.png-lista');
  const barra = raiz.querySelector('.png-barra');
  const aviso = raiz.querySelector('.png-cuadros');
  const campo = (n) => raiz.querySelector(`[name="${n}"]`);
  const imagenes = []; // { id, nombre, original (canvas), resultado (canvas), blob, li }
  let siguiente = 0;

  const ajustes = () => ({
    ancho: raiz.querySelector('input[name="tamano"]:checked').value === 'ancho' ? Math.max(16, parseInt(campo('ancho').value, 10) || 1080) : 0,
    ia: campo('ia').checked,
    fondo: campo('fondo').checked,
    color: campo('color').value,
    tolerancia: Number(campo('tolerancia').value),
    suavizado: Number(campo('suavizado').value),
    recortar: campo('recortar').checked,
  });
  const peso = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

  // Abrir cualquier imagen que entienda el navegador; los SVG se dibujan con su tamaño (o 1024 px si no lo tienen)
  const abrir = async (archivo) => {
    let fuente;
    if (archivo.type === 'image/svg+xml' || /\.svg$/i.test(archivo.name)) {
      const texto = await archivo.text();
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(texto);
      await img.decode();
      // Si el SVG no dice su ancho (solo tiene viewBox), se dibuja a 1024 px manteniendo la proporción
      const tieneAncho = /<svg[^>]*\swidth=["']?\d/i.test(texto);
      const proporcion = img.naturalWidth && img.naturalHeight ? img.naturalHeight / img.naturalWidth : 1;
      const w = tieneAncho && img.naturalWidth ? img.naturalWidth : 1024;
      const h = tieneAncho && img.naturalHeight ? img.naturalHeight : Math.round(1024 * proporcion);
      fuente = { dibujo: img, w, h };
    } else {
      const bmp = await createImageBitmap(archivo);
      fuente = { dibujo: bmp, w: bmp.width, h: bmp.height };
    }
    const c = document.createElement('canvas');
    c.width = fuente.w;
    c.height = fuente.h;
    c.getContext('2d').drawImage(fuente.dibujo, 0, 0, fuente.w, fuente.h);
    return c;
  };

  const procesar = (original, a, mascara) => {
    // 1. Tamaño
    let w = original.width, h = original.height;
    if (a.ancho && w > a.ancho) {
      h = Math.max(1, Math.round((h * a.ancho) / w));
      w = a.ancho;
    }
    let c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    let x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';
    x.drawImage(original, 0, 0, w, h);
    // 2. Quitar el fondo con IA: la máscara se estira al tamaño final y deja ver solo el sujeto
    if (a.ia && mascara) {
      x.globalCompositeOperation = 'destination-in';
      x.drawImage(mascara, 0, 0, w, h);
      x.globalCompositeOperation = 'source-over';
    }
    // 3. Quitar el fondo de un color: lo parecido al color elegido se vuelve transparente, con borde suave
    if (a.fondo) {
      const r0 = parseInt(a.color.slice(1, 3), 16), g0 = parseInt(a.color.slice(3, 5), 16), b0 = parseInt(a.color.slice(5, 7), 16);
      const datos = x.getImageData(0, 0, w, h);
      const p = datos.data;
      const max = Math.sqrt(3 * 255 * 255);
      const tol = (a.tolerancia / 100) * max, suave = (a.suavizado / 100) * max;
      for (let i = 0; i < p.length; i += 4) {
        const d = Math.hypot(p[i] - r0, p[i + 1] - g0, p[i + 2] - b0);
        if (d <= tol) p[i + 3] = 0;
        else if (suave && d < tol + suave) p[i + 3] = Math.round(p[i + 3] * ((d - tol) / suave));
      }
      x.putImageData(datos, 0, 0);
    }
    // 4. Recortar los bordes que quedaron transparentes
    if (a.recortar) {
      const p = x.getImageData(0, 0, w, h).data;
      let arriba = h, abajo = -1, izq = w, der = -1;
      for (let y = 0; y < h; y++) {
        for (let xx = 0; xx < w; xx++) {
          if (p[(y * w + xx) * 4 + 3] > 8) {
            if (y < arriba) arriba = y;
            if (y > abajo) abajo = y;
            if (xx < izq) izq = xx;
            if (xx > der) der = xx;
          }
        }
      }
      if (abajo >= 0 && (der - izq + 1 < w || abajo - arriba + 1 < h)) {
        const r = document.createElement('canvas');
        r.width = der - izq + 1;
        r.height = abajo - arriba + 1;
        r.getContext('2d').drawImage(c, izq, arriba, r.width, r.height, 0, 0, r.width, r.height);
        c = r;
        c.corte = [izq, arriba];
      }
    }
    // Para ubicar en el original un punto de la vista previa: cuánto se recortó y a qué escala quedó
    c.corte = c.corte || [0, 0];
    c.escala = w / original.width;
    return c;
  };

  // La IA se prepara una sola vez por imagen y de a una por vez (así no se traba el navegador)
  const estadoIa = raiz.querySelector('.png-ia-estado');
  const avisarIa = (texto) => {
    estadoIa.hidden = !texto;
    estadoIa.textContent = texto || '';
  };
  let colaIa = Promise.resolve();
  const prepararMascara = (item) =>
    (item.mascara ||= (colaIa = colaIa.catch(() => {}).then(async () => {
      if (!motorIa) avisarIa(X.iaDescargando);
      await cargarIa();
      avisarIa('');
      item.li.querySelector('.png-datos').textContent = X.iaTrabajando;
      await new Promise((r) => setTimeout(r, 30)); // deja que se vea el aviso antes de que la IA ocupe el procesador
      const m = await mascaraIa(item.original);
      avisarIa(X.iaLista);
      return m;
    })));

  const pintar = async (item) => {
    const a = ajustes();
    let mascara;
    if (a.ia) {
      try {
        mascara = await prepararMascara(item);
      } catch (e) {
        item.mascara = null;
        campo('ia').checked = false;
        avisarIa(X.iaError);
        a.ia = false;
      }
    }
    if (!imagenes.includes(item)) return; // la quitaron mientras la IA trabajaba
    item.resultado = procesar(item.original, a, mascara);
    const vista = item.li.querySelector('.png-vista');
    // La vista previa se dibuja en un canvas (no hace falta subir ni enlazar la imagen)
    const escala = Math.min(1, 720 / item.resultado.width);
    vista.width = Math.max(1, Math.round(item.resultado.width * escala));
    vista.height = Math.max(1, Math.round(item.resultado.height * escala));
    const vx = vista.getContext('2d');
    vx.clearRect(0, 0, vista.width, vista.height);
    vx.drawImage(item.resultado, 0, 0, vista.width, vista.height);
    item.blob = await new Promise((r) => item.resultado.toBlob(r, 'image/png'));
    item.li.querySelector('.png-datos').textContent = `${X.original}: ${item.original.width}×${item.original.height} px · ${peso(item.tamano)}  →  ${X.resultado}: ${item.resultado.width}×${item.resultado.height} px · ${peso(item.blob.size)}`;
    item.li.querySelector('.png-bajar').disabled = false;
  };
  let pendiente;
  const pintarTodas = () => {
    clearTimeout(pendiente);
    pendiente = setTimeout(() => imagenes.forEach(pintar), 120);
  };
  const actualizarBarra = () => {
    barra.hidden = !imagenes.length;
    aviso.hidden = !imagenes.length;
  };
  const nombrePng = (n) => `${n.replace(/\.[^.]+$/, '') || 'imagen'}.png`;

  const agregar = async (archivos) => {
    for (const archivo of archivos) {
      const li = document.createElement('li');
      li.className = 'png-item';
      li.innerHTML = `<canvas class="png-vista" width="1" height="1"></canvas>
        <div class="png-info"><span class="png-nombre"></span><span class="png-datos mono">${X.procesando}</span>
        <div class="png-botones"><button type="button" class="btn btn-dark png-bajar" disabled>${X.descargar}</button><button type="button" class="tar-vaciar png-quitar">${X.quitar}</button></div></div>`;
      li.querySelector('.png-nombre').textContent = archivo.name;
      lista.append(li);
      try {
        const item = { id: siguiente++, nombre: archivo.name, tamano: archivo.size, original: await abrir(archivo), li };
        li.dataset.id = item.id;
        imagenes.push(item);
        await pintar(item);
      } catch (e) {
        li.classList.add('png-error');
        li.querySelector('.png-datos').textContent = X.error;
        li.querySelector('.png-bajar').remove();
      }
      actualizarBarra();
    }
  };

  entrada.addEventListener('change', () => {
    agregar([...entrada.files]);
    entrada.value = '';
  });
  ['dragenter', 'dragover'].forEach((t) =>
    zona.addEventListener(t, (e) => {
      e.preventDefault();
      zona.classList.add('encima');
    })
  );
  ['dragleave', 'drop'].forEach((t) => zona.addEventListener(t, () => zona.classList.remove('encima')));
  zona.addEventListener('drop', (e) => {
    e.preventDefault();
    agregar([...e.dataTransfer.files].filter((f) => f.type.startsWith('image/') || /\.svg$/i.test(f.name)));
  });

  // Ajustes
  raiz.querySelector('.png-ajustes').addEventListener('input', (e) => {
    const t = e.target;
    if (t.name === 'tamano') campo('ancho').disabled = t.value !== 'ancho';
    if (t.name === 'fondo') raiz.querySelector('.png-fondo').hidden = !t.checked;
    if (t.name === 'ia') {
      avisarIa('');
      // Al activarla se empieza a descargar la IA aunque todavía no haya imágenes
      if (t.checked && !imagenes.length && !motorIa) {
        avisarIa(X.iaDescargando);
        cargarIa().then(() => avisarIa(X.iaLista), () => {
          campo('ia').checked = false;
          avisarIa(X.iaError);
        });
      }
    }
    if (t.type === 'range') raiz.querySelector(`output[for="${t.id}"]`).textContent = t.value;
    pintarTodas();
  });

  lista.addEventListener('click', (e) => {
    const li = e.target.closest('.png-item');
    if (!li) return;
    const i = imagenes.findIndex((it) => String(it.id) === li.dataset.id);
    if (e.target.closest('.png-bajar') && i >= 0) bajarArchivo(imagenes[i].blob, nombrePng(imagenes[i].nombre));
    if (e.target.closest('.png-quitar')) {
      if (i >= 0) imagenes.splice(i, 1);
      li.remove();
      actualizarBarra();
    }
    // Tocar la vista previa elige el color a quitar (del original, en ese punto)
    const vista = e.target.closest('.png-vista');
    if (vista && i >= 0) {
      const r = vista.getBoundingClientRect();
      const { original: o, resultado: res } = imagenes[i];
      const px = Math.floor((((e.clientX - r.left) / r.width) * res.width + res.corte[0]) / res.escala);
      const py = Math.floor((((e.clientY - r.top) / r.height) * res.height + res.corte[1]) / res.escala);
      const [cr, cg, cb] = o.getContext('2d').getImageData(Math.min(o.width - 1, Math.max(0, px)), Math.min(o.height - 1, Math.max(0, py)), 1, 1).data;
      campo('color').value = `#${[cr, cg, cb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
      campo('fondo').checked = true;
      raiz.querySelector('.png-fondo').hidden = false;
      pintarTodas();
    }
  });
  raiz.querySelector('.png-todas').addEventListener('click', async () => {
    for (const it of imagenes) {
      if (!it.blob) continue;
      bajarArchivo(it.blob, nombrePng(it.nombre));
      await new Promise((r) => setTimeout(r, 400));
    }
  });
  raiz.querySelector('.png-vaciar').addEventListener('click', () => {
    imagenes.length = 0;
    lista.innerHTML = '';
    actualizarBarra();
  });
}

// ----- Visor de imágenes a pantalla completa -----
function visor() {
  const dialogo = document.querySelector('.visor');
  const todos = [...document.querySelectorAll('.zoom')];
  if (!dialogo || !todos.length || typeof dialogo.showModal !== 'function') return;
  // La cabecera repite piezas de la galería: el visor recorre cada imagen una sola vez, en el orden de la galería
  // Con varios muros en la página (Trabajos, Inicio), el visor recorre solo las piezas del muro que se tocó
  let enlaces = [];
  const armar = (desde) => {
    const muro = desde.closest('.muro-logos');
    const grupo = muro ? todos.filter((a) => muro.contains(a)) : todos.filter((a) => !a.closest('.muro-logos'));
    enlaces = [];
    [...grupo.filter((a) => !a.closest('.tira--hero')), ...grupo].forEach((a) => {
      if (!enlaces.some((b) => b.href === a.href)) enlaces.push(a);
    });
  };

  const imagen = dialogo.querySelector('.visor-img');
  const contador = dialogo.querySelector('.visor-contador');
  let actual = 0;
  let origen = null;

  const mostrar = (i) => {
    actual = (i + enlaces.length) % enlaces.length;
    const miniatura = enlaces[actual].querySelector('img');
    imagen.src = enlaces[actual].href;
    imagen.alt = miniatura?.alt || '';
    contador.textContent = `${actual + 1} / ${enlaces.length}`;
  };

  todos.forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      origen = a;
      armar(a);
      mostrar(enlaces.findIndex((b) => b.href === a.href));
      dialogo.showModal();
    })
  );
  dialogo.querySelector('.visor-cerrar').addEventListener('click', () => dialogo.close());
  dialogo.querySelector('.visor-ant').addEventListener('click', () => mostrar(actual - 1));
  dialogo.querySelector('.visor-sig').addEventListener('click', () => mostrar(actual + 1));
  dialogo.addEventListener('click', (e) => {
    if (e.target === dialogo) dialogo.close();
  });
  dialogo.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
  dialogo.addEventListener('close', () => {
    imagen.removeAttribute('src');
    origen?.focus();
  });

  // Deslizar con el dedo en el celular
  let inicioX = null;
  dialogo.addEventListener('touchstart', (e) => (inicioX = e.touches[0].clientX), { passive: true });
  dialogo.addEventListener('touchend', (e) => {
    if (inicioX === null) return;
    const dx = e.changedTouches[0].clientX - inicioX;
    if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
    inicioX = null;
  });
}

// ----- Tiras deslizables: arrastre con el mouse, flechas, teclado, contador, progreso y avance automático en la cabecera -----
// ----- Video en loop sin sonido que encabeza un caso -----
// Marca la etapa que se está viendo, llena la barra, se frena fuera de pantalla y respeta "reducir movimiento".
function videosLoop() {
  const reducir = MOVIMIENTO_REDUCIDO;
  document.querySelectorAll('[data-video-loop]').forEach((fig) => {
    const v = fig.querySelector('video');
    const boton = fig.querySelector('.video-loop-btn');
    const barra = fig.querySelector('.video-loop-barra i');
    const etapas = [...fig.querySelectorAll('.video-loop-etapas li')];
    v.muted = true;
    let quiere = !reducir; // lo que eligió el visitante con el botón
    let visible = !('IntersectionObserver' in window);
    const pintar = () => {
      const t = v.currentTime;
      if (v.duration) barra.style.transform = `scaleX(${t / v.duration})`;
      let k = 0;
      etapas.forEach((li, i) => { if (t >= Number(li.dataset.desde)) k = i; });
      etapas.forEach((li, i) => li.classList.toggle('activa', i === k));
    };
    const cuadro = () => { pintar(); if (!v.paused) requestAnimationFrame(cuadro); };
    // El servidor no entrega el video por partes (iPhone lo necesita para reproducir y saltar):
    // se baja entero una sola vez, cuando se va a ver, y se reproduce desde la memoria.
    let carga = null;
    const cargar = () =>
      (carga ||= fetch(v.dataset.src)
        .then((r) => r.blob())
        .then((b) => {
          v.src = URL.createObjectURL(b);
          return new Promise((ok) => v.addEventListener('loadeddata', ok, { once: true }));
        })
        .catch(() => { v.src = v.dataset.src; }));
    const aplicar = () => {
      if (quiere && visible) cargar().then(() => { if (quiere && visible) v.play().catch(() => {}); });
      else v.pause();
    };
    const estadoBoton = () => {
      fig.classList.toggle('en-pausa', !quiere);
      boton.setAttribute('aria-label', quiere ? boton.dataset.pausar : boton.dataset.seguir);
    };
    v.addEventListener('play', () => requestAnimationFrame(cuadro));
    v.addEventListener('seeked', pintar);
    boton.addEventListener('click', () => { quiere = !quiere; estadoBoton(); aplicar(); });
    // Tocar una etapa lleva el video a ese momento
    etapas.forEach((li) => li.addEventListener('click', () => cargar().then(() => { v.currentTime = Number(li.dataset.desde) + 0.05; pintar(); })));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; aplicar(); }, { threshold: 0.15 }).observe(fig);
    }
    estadoBoton();
    aplicar();
  });
}

function tiras() {
  const reducir = MOVIMIENTO_REDUCIDO;
  document.querySelectorAll('[data-tira]').forEach((t) => {
    const pista = t.querySelector('.tira-pista');
    const items = [...pista.children];
    const contador = t.querySelector('.tira-contador');
    const barra = t.querySelector('.tira-progreso i');
    const n = items.length;
    const dos = (x) => String(x).padStart(2, '0');
    const max = () => pista.scrollWidth - pista.clientWidth;
    const alFinal = () => max() - pista.scrollLeft < 4;
    const actual = () => {
      if (alFinal()) return n - 1;
      const i = items.findIndex((it) => it.offsetLeft - items[0].offsetLeft + it.offsetWidth / 2 > pista.scrollLeft);
      return i < 0 ? n - 1 : i;
    };
    const ir = (i) => pista.scrollTo({ left: items[(i + n) % n].offsetLeft - items[0].offsetLeft, behavior: reducir ? 'auto' : 'smooth' });
    const pintar = () => {
      barra.style.transform = `scaleX(${max() > 0 ? Math.max(0.04, pista.scrollLeft / max()) : 1})`;
      contador.textContent = `${dos(actual() + 1)} / ${dos(n)}`;
    };
    pista.addEventListener('scroll', () => requestAnimationFrame(pintar), { passive: true });
    addEventListener('resize', pintar);
    pintar();
    const siguiente = () => (alFinal() ? ir(0) : ir(actual() + 1));
    t.querySelector('.tira-ant').addEventListener('click', () => ir(actual() - 1));
    t.querySelector('.tira-sig').addEventListener('click', siguiente);
    pista.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); siguiente(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(actual() - 1); }
    });

    // Arrastrar con el mouse (en el celular el desplazamiento ya es táctil)
    let x0 = null, s0 = 0, movio = false;
    pista.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      x0 = e.clientX; s0 = pista.scrollLeft; movio = false;
    });
    addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (!movio && Math.abs(dx) > 6) { movio = true; pista.classList.add('arrastrando'); }
      if (movio) pista.scrollLeft = s0 - dx;
    });
    addEventListener('pointerup', () => {
      if (x0 === null) return;
      x0 = null;
      if (movio) { pista.classList.remove('arrastrando'); ir(actual()); }
    });
    // Si se arrastró, el clic no abre el visor
    pista.addEventListener('click', (e) => { if (movio) { e.preventDefault(); e.stopPropagation(); movio = false; } }, true);
    pista.addEventListener('dragstart', (e) => e.preventDefault());

    // Avance automático en la cabecera (se pausa al pasar el mouse, al tocar o si la pestaña no está visible)
    if (t.hasAttribute('data-auto') && !reducir) {
      let pausa = false;
      ['pointerenter', 'focusin', 'touchstart'].forEach((ev) => t.addEventListener(ev, () => (pausa = true), { passive: true }));
      ['pointerleave', 'focusout'].forEach((ev) => t.addEventListener(ev, () => (pausa = false)));
      setInterval(() => { if (!pausa && !document.hidden && t.classList.contains('visible')) siguiente(); }, 3800);
    }
  });
}

// ----- Formulario de contacto (2026-11-23, mismo que Laionbeats) -----
// Se manda sin recargar y avisa ahí mismo si llegó; lo recibe worker/index.mjs (POST /api/contacto).
// Sin JavaScript también funciona: el envío común lleva a una página mínima, y las tarjetas abren el correo.
function formulario() {
  // Los enlaces viejos a /contacto/?tipo=… son del formulario, que desde 2026-12-19 está en AIRON Design
  const marcas = document.querySelector('[data-contacto-design]');
  if (marcas && new URLSearchParams(location.search).has('tipo')) { location.replace(marcas.dataset.contactoDesign + location.search); return; }
  const form = document.querySelector('[data-form-contacto]');
  if (!form || !window.fetch || !window.FormData) return;
  const inicio = Date.now();
  const el = form.elements;
  const select = el.area;
  const boton = form.querySelector('[type="submit"]');
  const textoBoton = boton.textContent;
  const estado = form.querySelector('[data-form-estado]');
  const tarjetas = [...document.querySelectorAll('.area-contacto[data-area]')];
  const marcar = () => tarjetas.forEach((t) => t.classList.toggle('elegida', t.dataset.area === select.value));
  const avisar = (txt, ok) => {
    estado.textContent = txt;
    estado.classList.toggle('ok', !!txt && ok);
    estado.classList.toggle('error', !!txt && !ok);
  };
  // Si se llega desde un enlace como /design/contacto/?tipo=mural, se elige esa área
  const q = new URLSearchParams(location.search);
  let tipos = {};
  try { tipos = JSON.parse(form.dataset.tipos || '{}'); } catch {}
  const tipo = q.get('tipo');
  if (tipo) { select.value = tipos[tipo] || tipos.otro || ''; marcar(); }
  // Y si viene desde la calculadora de murales o la publicidad, el mensaje llega ya escrito
  const mensaje = q.get('mensaje');
  if (mensaje && !el.mensaje.value) el.mensaje.value = mensaje.slice(0, 5000);
  // Tocar un área la elige en el formulario y lleva a escribir (Ctrl/Cmd/Shift: abre el correo igual)
  tarjetas.forEach((t) =>
    t.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      select.value = t.dataset.area;
      marcar();
      const campo = !el.nombre.value ? el.nombre : !el.correo.value ? el.correo : el.mensaje;
      const caja = form.getBoundingClientRect();
      if (caja.top < 0 || caja.bottom > innerHeight) {
        form.scrollIntoView({ block: 'center', behavior: MOVIMIENTO_REDUCIDO ? 'auto' : 'smooth' });
      }
      campo.focus({ preventScroll: true });
    })
  );
  select.addEventListener('change', marcar);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = new FormData(form);
    datos.set('d', String(Date.now() - inicio)); // cuánto tardó (los robots tardan menos de 3 s)
    boton.disabled = true;
    boton.textContent = boton.dataset.enviando;
    avisar('', true);
    try {
      const r = await fetch(form.action, { method: 'POST', body: datos, headers: { Accept: 'application/json' } });
      const j = await r.json();
      const ok = r.ok && j.ok;
      avisar(j.texto || MSG.error, ok);
      if (ok) { form.reset(); marcar(); }
    } catch {
      avisar(MSG.error, false);
    }
    boton.disabled = false;
    boton.textContent = textoBoton;
  });
}

// ----- Áreas del inicio: la vista previa sigue al área elegida -----
function areasInicio() {
  const enlaces = [...document.querySelectorAll('[data-area]:not(.carrusel)')];
  const vistas = [...document.querySelectorAll('[data-vista]')];
  if (!enlaces.length) return;
  const ver = (id) => vistas.forEach((v) => v.classList.toggle('activa', v.dataset.vista === id));
  let actual = '';
  const elegir = (id) => {
    actual = id;
    enlaces.forEach((a) => a.classList.toggle('activa', a.dataset.area === id));
    ver(id);
  };
  // Dentro de una fila abierta, cada trabajo muestra su propia portada; al salir vuelve la del área o cliente
  document.querySelectorAll('[data-ver]').forEach((t) => {
    t.addEventListener('mouseenter', () => ver(t.dataset.ver));
    t.addEventListener('focus', () => ver(t.dataset.ver));
    t.addEventListener('mouseleave', () => ver(actual));
    t.addEventListener('blur', () => ver(actual));
  });
  enlaces.forEach((a) => {
    a.addEventListener('mouseenter', () => elegir(a.dataset.area));
    a.addEventListener('focus', () => elegir(a.dataset.area));
    // Al desplegar una fila, su vista previa queda elegida
    a.parentElement.addEventListener('toggle', (e) => { if (e.target.open) elegir(a.dataset.area); });
  });
  elegir(enlaces[0].dataset.area);

  // Pestañas "Por área / Por cliente": sin JavaScript se ven las dos listas, una debajo de la otra
  const tabs = document.querySelector('.vista-tabs');
  if (!tabs) return;
  const botones = [...tabs.querySelectorAll('[role="tab"]')];
  const mostrar = (b, foco = false) => {
    botones.forEach((x) => {
      const activa = x === b;
      x.setAttribute('aria-selected', String(activa));
      x.tabIndex = activa ? 0 : -1;
      const panel = document.getElementById(x.getAttribute('aria-controls'));
      panel.hidden = !activa;
      if (activa) {
        panel.querySelectorAll('.reveal').forEach((r) => r.classList.add('visible'));
        const primera = panel.querySelector('[data-area]');
        if (primera) elegir(primera.dataset.area);
      }
    });
    if (foco) b.focus();
  };
  tabs.hidden = false;
  botones.forEach((b, i) => {
    b.addEventListener('click', () => mostrar(b));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); mostrar(botones[(i + d + botones.length) % botones.length], true); }
    });
  });
  mostrar(botones[0]);
}

// ----- Filtros de proyectos -----
// Columnas de una grilla de trabajos según cuántos se ven: 4 van en 2 filas de 2, y con más se elige
// 3 o 4 columnas para que la última fila quede lo más completa posible (empate: 3)
function columnasPara(n) {
  if (n <= 2) return 2;
  if (n === 3) return 3;
  if (n === 4) return 2;
  const vacios = (c) => (c - (n % c)) % c;
  return vacios(4) < vacios(3) ? 4 : 3;
}
function ajustarGrilla(grilla) {
  const n = [...grilla.children].filter((c) => !c.hidden).length;
  grilla.dataset.cols = columnasPara(n);
}

function filtros() {
  // Barra de filtros de proyectos (si la página la tiene)
  // Toda grilla de trabajos se ajusta, aunque la página no tenga filtros (relacionados, más del cliente)
  document.querySelectorAll('.grid-proyectos').forEach(ajustarGrilla);
  const barra = document.querySelector('.filtros:not(.filtros--clientes)');
  if (!barra || !barra.querySelector('[data-filter]')) return;
  barra.hidden = false;

  const pills = [...barra.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.grid-proyectos .card')];
  const contador = barra.querySelector('[data-count]');

  function filtrar(cat, porClic = false) {
    if (!pills.some((p) => p.dataset.filter === cat)) cat = 'todos';
    let visibles = 0;
    cards.forEach((card) => {
      const mostrar = cat === 'todos' || card.dataset.cats.split(' ').includes(cat);
      card.hidden = !mostrar;
      if (mostrar) {
        visibles++;
        if (porClic) card.classList.add('visible');
      }
    });
    pills.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.filter === cat)));
    // En pantallas chicas la fila de categorías se desliza: centrar la elegida para que se vea
    const fila = pills[0].parentElement, activa = pills.find((p) => p.dataset.filter === cat);
    if (fila.scrollWidth > fila.clientWidth) {
      const r = activa.getBoundingClientRect(), f = fila.getBoundingClientRect();
      fila.scrollLeft += r.left - f.left - (f.width - r.width) / 2;
    }
    contador.textContent = visibles;
    document.querySelectorAll('.grid-proyectos').forEach(ajustarGrilla);
    // Categoría sin proyectos todavía: aviso con enlace a Contacto (con ese tipo de proyecto elegido)
    const vacio = document.querySelector('.sin-proyectos');
    if (vacio) {
      vacio.hidden = visibles > 0;
      const enlace = vacio.querySelector('a');
      enlace.href = `${enlace.dataset.contacto}?tipo=${{ aplicada: 'grafica', urbano: 'mural' }[cat] || cat}`;
    }
    const url = new URL(location.href);
    if (cat === 'todos') url.searchParams.delete('categoria');
    else url.searchParams.set('categoria', cat);
    history.replaceState(null, '', url);
  }

  pills.forEach((p) => p.addEventListener('click', () => filtrar(p.dataset.filter, true)));
  filtrar(new URLSearchParams(location.search).get('categoria') || 'todos');
}

// ----- Carrusel por área -----
// La pieza del centro va grande y derecha; las de los costados, más chicas, giradas y oscuras.
// Avanza solo (se frena al pasar el mouse, al usar el teclado, fuera de pantalla o con "reducir movimiento").
// Se mueve con las flechas, deslizando o tocando una pieza del costado. Los filtros limitan qué piezas recorre.
function carrusel() {
  // Enlaces viejos a /proyectos/?categoria=x: bajan directo al carrusel de esa área
  const cat = new URLSearchParams(location.search).get('categoria');
  const destino = cat && document.getElementById(`area-${cat}`);
  if (destino) requestAnimationFrame(() => destino.scrollIntoView());
  // Logos con fondo propio: alternar blanco / negro también al filtrar (mismo criterio que intercalarFondos en build.mjs)
  const intercalar = (lista) => {
    if (!lista.length || !lista[0].dataset.fondo) return lista;
    const claros = lista.filter((it) => it.dataset.fondo === 'claro');
    const oscuros = lista.filter((it) => it.dataset.fondo !== 'claro');
    const [a, b] = lista[0].dataset.fondo === 'claro' ? [claros, oscuros] : [oscuros, claros];
    const out = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); }
    return out;
  };
  document.querySelectorAll('.carrusel').forEach((raiz) => {
    const escena = raiz.querySelector('.carrusel-escena');
    const items = [...raiz.querySelectorAll('.carrusel-item')];
    const contador = raiz.querySelector('.carrusel-contador');
    const pills = [...raiz.querySelectorAll('button[data-grupo]')];
    // Áreas del inicio: el botón del área que está en el centro del carrusel se marca (blanco, texto negro)
    const atajos = [...raiz.querySelectorAll('.carrusel-atajos a')];
    if (!escena || !items.length) return;
    const quieto = MOVIMIENTO_REDUCIDO;
    let visibles = items;
    let actual = 0;
    let timer = null;
    let enPantalla = false;
    let pausa = false;
    raiz.classList.add('carrusel--activo');

    function pintar() {
      const n = visibles.length;
      const ancho = visibles[0]?.offsetWidth || 300;
      items.forEach((it) => {
        const i = visibles.indexOf(it);
        if (i < 0) { it.hidden = true; return; }
        it.hidden = false;
        let d = i - actual;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        const a = Math.abs(d);
        const signo = Math.sign(d);
        const x = signo * (a === 0 ? 0 : ancho * (0.95 + (a - 1) * 0.66));
        const escala = a === 0 ? 1 : Math.max(0.6, 0.82 - (a - 1) * 0.08);
        it.style.transform = `translateX(calc(-50% + ${x}px)) scale(${escala}) rotateY(${-signo * Math.min(a, 1) * 14}deg)`;
        it.style.zIndex = String(100 - a);
        it.style.opacity = a > 3 ? '0' : '1';
        it.classList.toggle('es-actual', a === 0);
        it.style.setProperty('--sombra', a === 0 ? '0' : String(Math.min(0.35 + a * 0.15, 0.8)));
        it.setAttribute('aria-hidden', String(a !== 0));
        it.querySelectorAll('a').forEach((x) => (x.tabIndex = a === 0 ? 0 : -1));
      });
      if (contador) contador.innerHTML = `<b>${String(actual + 1).padStart(2, '0')}</b> / ${String(n).padStart(2, '0')}`;
      const enCentro = items.indexOf(visibles[actual]);
      atajos.forEach((a, i) => a.classList.toggle('es-actual', i === enCentro));
      // Alto de la escena y altura de las flechas según la pieza más alta (cuadrada, apaisada o vertical)
      const alto = Math.max(...visibles.map((it) => it.offsetHeight));
      const tile = visibles[0]?.querySelector('.carrusel-tile');
      escena.style.setProperty('--alto', `${alto + 8}px`);
      if (tile) escena.style.setProperty('--medio', `${tile.offsetHeight / 2}px`);
      raiz.classList.toggle('carrusel--solo', n < 2);
    }
    const ir = (i) => { actual = (i + visibles.length) % visibles.length; pintar(); reiniciar(); };

    function reiniciar() {
      clearInterval(timer);
      timer = null;
      if (quieto || pausa || !enPantalla || document.hidden || visibles.length < 2) return;
      timer = setInterval(() => ir(actual + 1), 3800);
    }

    raiz.querySelector('.carrusel-flecha--ant')?.addEventListener('click', () => ir(actual - 1));
    raiz.querySelector('.carrusel-flecha--sig')?.addEventListener('click', () => ir(actual + 1));
    // Tocar una pieza del costado la trae al centro (sin abrir el visor)
    escena.addEventListener('click', (e) => {
      const it = e.target.closest('.carrusel-item');
      if (arrastrado) { e.preventDefault(); e.stopPropagation(); return; }
      if (it && !it.classList.contains('es-actual')) {
        e.preventDefault();
        e.stopPropagation();
        ir(visibles.indexOf(it));
      }
    }, true);
    raiz.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') ir(actual - 1);
      if (e.key === 'ArrowRight') ir(actual + 1);
    });
    // Deslizar con el dedo o arrastrar con el mouse
    let x0 = null;
    let arrastrado = false;
    escena.addEventListener('pointerdown', (e) => { x0 = e.clientX; arrastrado = false; });
    escena.addEventListener('pointermove', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 10) arrastrado = true; });
    escena.addEventListener('pointerup', (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) ir(actual + (dx < 0 ? 1 : -1));
      setTimeout(() => (arrastrado = false), 0);
    });
    escena.addEventListener('pointercancel', () => (x0 = null));
    escena.addEventListener('dragstart', (e) => e.preventDefault());
    // Ruedita del mouse o trackpad: la ruedita normal (para abajo/arriba) SIEMPRE baja la página, así nunca
    // queda "pegada" en un carrusel (pedido del usuario 2026-11-21). El carrusel solo se mueve de a una con gestos
    // de costado: deslizar a los lados en el trackpad o Shift + ruedita. También con flechas, arrastre y dedo.
    let acumulado = 0;
    let bloqueo = 0;
    escena.addEventListener('wheel', (e) => {
      if (visibles.length < 2 || e.ctrlKey) return;
      const lateral = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!lateral && !e.shiftKey) return; // vertical: que baje la página
      const delta = lateral ? e.deltaX : e.deltaY;
      e.preventDefault();
      const ahora = Date.now();
      if (ahora < bloqueo) return;
      acumulado += e.deltaMode === 1 ? delta * 40 : delta;
      if (Math.abs(acumulado) < 40) return;
      ir(actual + (acumulado > 0 ? 1 : -1));
      acumulado = 0;
      bloqueo = ahora + 380;
    }, { passive: false });
    // Pausa mientras se mira o se usa con teclado
    raiz.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { pausa = true; reiniciar(); } });
    raiz.addEventListener('pointerleave', () => { pausa = false; reiniciar(); });
    raiz.addEventListener('focusin', () => { pausa = true; reiniciar(); });
    raiz.addEventListener('focusout', (e) => { if (!raiz.contains(e.relatedTarget)) { pausa = false; reiniciar(); } });
    document.addEventListener('visibilitychange', reiniciar);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { enPantalla = en.isIntersecting; reiniciar(); }, { threshold: 0.3 }).observe(escena);
    } else enPantalla = true;

    pills.forEach((pill) =>
      pill.addEventListener('click', () => {
        const g = pill.dataset.grupo;
        pills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));
        visibles = intercalar(items.filter((it) => g === 'todas' || it.dataset.grupo === g));
        // Muro de logos: el número de cada pieza sigue el orden que se ve
        if (items[0].dataset.fondo) visibles.forEach((it, i) => { const n = it.querySelector('.carrusel-num'); if (n) n.textContent = String(i + 1).padStart(2, '0'); });
        actual = 0;
        pintar();
        reiniciar();
      })
    );
    window.addEventListener('resize', pintar);
    pintar();
    // Las tarjetas aparecen ya en su lugar; la animación se usa recién al moverse
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('carrusel--listo')));
    reiniciar();
  });
}

// ----- Sponsors de la marquesina -----
// Oculta los sponsors que todavía no empezaron o ya vencieron (según la fecha de hoy del visitante).
// Si no queda ninguno, muestra los espacios de ejemplo. Si quedan pocos, repite la cinta para que no queden huecos.
function sponsors() {
  const d = new Date();
  const hoy = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  document.querySelectorAll('.anuncios').forEach((aviso) => {
    const marcas = aviso.querySelector('.anuncios-pista--marcas');
    if (!marcas) return;
    marcas.querySelectorAll('li').forEach((li) => {
      const { desde, hasta } = li.dataset;
      if ((desde && desde > hoy) || (hasta && hasta < hoy)) li.remove();
    });
    if (!marcas.querySelector('li')) {
      marcas.remove();
      aviso.querySelector('.anuncios-pista--ejemplos').hidden = false;
      return;
    }
    // La cinta son dos mitades iguales: duplicar todo mantiene el giro sin cortes
    const cinta = aviso.querySelector('.anuncios-cinta');
    for (let i = 0; i < 4 && marcas.scrollWidth < cinta.clientWidth * 2; i++) {
      [...marcas.children].forEach((li) => {
        const copia = li.cloneNode(true);
        copia.classList.add('eco');
        copia.setAttribute('aria-hidden', 'true');
        copia.querySelector('a').tabIndex = -1;
        copia.querySelector('img').alt = '';
        marcas.append(copia);
      });
    }
  });
}

// ----- Escenas con scroll (graffiti) -----
// La sección mide varias pantallas; mientras se recorre, cada escena se activa y el velo negro baja.
// Con mouse: el cursor es una lata de aerosol y la pieza aparece donde se pinta, además de descubrirse sola al bajar.
// En el celular: la pieza se pinta sola de izquierda a derecha al bajar, con la lata siguiendo el borde.
function escenas() {
  if (MOVIMIENTO_REDUCIDO) return;
  const conMouse = matchMedia('(pointer: fine)').matches;
  document.querySelectorAll('[data-graf]').forEach((sec) => {
    const fijo = sec.querySelector('.graf-fijo');
    const figs = [...sec.querySelectorAll('[data-escena]')];
    const textos = [...sec.querySelectorAll('.graf-textos li')];
    const lata = sec.querySelector('.graf-lata');
    const barra = sec.querySelector('.graf-barra');
    const n = figs.length;
    // La política de seguridad bloquea style="" en el HTML: las variables se cargan desde acá (CSSOM sí está permitido)
    sec.style.setProperty('--n', n);
    figs.forEach((f) => {
      const { z = 1, ox = 50, oy = 50 } = f.dataset;
      f.style.setProperty('--z', z);
      f.style.setProperty('--ox', ox + '%');
      f.style.setProperty('--oy', oy + '%');
      f.style.setProperty('--oyn', oy / 100);
    });
    const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    let actual = -1, pedido = false, t = 0;

    // Escala y origen reales del zoom de la escena activa (cambian entre compu y celular)
    const zoom = (fig) => {
      const cs = getComputedStyle(fig.querySelector('.graf-pieza'));
      const z = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform).a;
      const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
      return { z, ox, oy };
    };

    // ----- Con mouse: una máscara por escena donde se acumula la pintura -----
    const ESCALA = 0.25; // la máscara va a un cuarto de resolución: alcanza y es liviana
    const mascaras = figs.map((fig) => {
      const c = document.createElement('canvas');
      return { c, x: c.getContext('2d'), sucia: false, llena: false, pz: fig.querySelector('.graf-pieza') };
    });
    const medir = () => {
      mascaras.forEach((m) => {
        const w = Math.max(1, Math.round(fijo.clientWidth * ESCALA)), h = Math.max(1, Math.round(fijo.clientHeight * ESCALA));
        if (m.c.width === w && m.c.height === h) return;
        const viejo = m.c.width > 1 ? m.x.getImageData(0, 0, m.c.width, m.c.height) : null;
        m.c.width = w; m.c.height = h;
        if (viejo && m.llena) { m.x.fillStyle = '#000'; m.x.fillRect(0, 0, w, h); }
        m.sucia = true;
      });
    };
    let ultimo = 0;
    const volcar = (forzar) => {
      const ahora = performance.now();
      if (!forzar && ahora - ultimo < 60) return;
      ultimo = ahora;
      mascaras.forEach((m) => {
        if (!m.sucia) return;
        m.sucia = false;
        m.pz.style.setProperty('--m', `url(${m.c.toDataURL()})`);
      });
    };
    // Una pasada de aerosol: un centro suave y puntitos alrededor
    const rociar = (m, x, y) => {
      const r = Math.max(10, m.c.width * 0.05);
      const g = m.x.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,.55)');
      g.addColorStop(0.6, 'rgba(0,0,0,.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      m.x.fillStyle = g;
      m.x.beginPath(); m.x.arc(x, y, r, 0, Math.PI * 2); m.x.fill();
      m.x.fillStyle = 'rgba(0,0,0,.8)';
      for (let k = 0; k < 14; k++) {
        const a = Math.random() * Math.PI * 2, d = Math.random() ** 0.6 * r * 1.35, s = Math.random() * 1.4 + 0.4;
        m.x.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s);
      }
      m.sucia = true;
    };
    let px = null, py = null, quieto = 0, adentro = false;
    const pintarEn = (cx, cy) => {
      const fig = figs[actual];
      if (!fig) return;
      const m = mascaras[actual], caja = fijo.getBoundingClientRect();
      const { z, ox, oy } = zoom(fig);
      // Del punto en pantalla al punto en la imagen sin zoom (la máscara vive en ese espacio)
      const lx = ox + (cx - caja.left - ox) / z, ly = oy + (cy - caja.top - oy) / z;
      const x = lx * ESCALA, y = ly * ESCALA;
      if (px !== null) {
        const pasos = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 3));
        for (let k = 1; k <= pasos; k++) rociar(m, px + (x - px) * k / pasos, py + (y - py) * k / pasos);
      } else rociar(m, x, y);
      px = x; py = y;
      volcar();
    };
    if (conMouse) {
      sec.classList.add('graf--cursor');
      medir();
      addEventListener('resize', medir);
      fijo.addEventListener('pointermove', (e) => {
        adentro = true;
        document.documentElement.classList.add('en-graf');
        lata.style.setProperty('--lx', e.clientX - fijo.getBoundingClientRect().left + 'px');
        lata.style.setProperty('--ly', e.clientY - fijo.getBoundingClientRect().top + 'px');
        lata.classList.add('visible', 'pintando');
        clearTimeout(quieto);
        quieto = setTimeout(() => lata.classList.remove('pintando'), 140);
        pintarEn(e.clientX, e.clientY);
      });
      fijo.addEventListener('pointerleave', () => {
        adentro = false; px = py = null;
        document.documentElement.classList.remove('en-graf');
        lata.classList.remove('visible', 'pintando');
        volcar(true);
      });
    }

    const pintar = () => {
      pedido = false;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const total = sec.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const seg = Math.min(n - 0.0001, p * n);
      const i = Math.floor(seg);
      t = seg - i;
      if (i !== actual) {
        figs.forEach((f, k) => f.classList.toggle('activa', k === i));
        textos.forEach((li, k) => li.classList.toggle('activa', k === i));
        actual = i; px = py = null;
      }
      const fig = figs[i];
      fig.style.setProperty('--velo', (0.68 - 0.18 * tramo(t, 0, 0.2) - 0.35 * tramo(t, 0.72, 0.9)).toFixed(3));
      fig.style.setProperty('--k', (1 + 0.06 * t).toFixed(4));
      if (barra) barra.style.setProperty('--p', p.toFixed(4));
      // La pieza se descubre sola de izquierda a derecha al bajar (con mouse, además aparece donde se pinta)
      const pinta = tramo(t, 0.12, 0.72);
      const pz = fig.querySelector('.graf-pieza');
      pz.style.setProperty('--r', pinta.toFixed(4));
      if (conMouse) return;
      // Sin mouse: la lata sigue el borde de la pintura
      const y = (parseFloat(pz.dataset.y) || 50) / 100;
      const { z, ox, oy } = zoom(fig);
      const W = innerWidth, H = innerHeight;
      const contain = getComputedStyle(fig.querySelector('img')).objectFit === 'contain';
      const alto = contain ? Math.min(H, W / 1.5) : H, arriba = contain ? (H - alto) * 0.34 : 0;
      lata.style.setProperty('--lx', (ox + ((pinta * 1.3 - 0.15) * W - ox) * z).toFixed(1) + 'px');
      lata.style.setProperty('--ly', (oy + (arriba + alto * y - oy) * z - 40).toFixed(1) + 'px');
      lata.classList.toggle('visible', pinta > 0.02 && pinta < 0.98);
      lata.classList.toggle('pintando', pinta > 0.02 && pinta < 0.98);
    };
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    pintar();
  });
}

// ----- Vitrina de Diseño web (inicio) -----
// Cada web muestra un video real recorriéndola (se carga recién cuando le toca); al terminar pasa a la siguiente.
// Tocar una web de la lista la muestra; con el mouse encima de la pantalla se pausa.
// Si el video no carga, queda la captura que baja sola (animación CSS). Con "reducir movimiento", todo quieto.
function vitrinaWeb() {
  const v = document.querySelector('[data-vitrina]');
  if (!v) return;
  const items = [...v.querySelectorAll('.vitrina-item')];
  const sitios = [...v.querySelectorAll('.vitrina-sitio')];
  const url = v.querySelector('.vitrina-url');
  const pantalla = v.querySelector('.vitrina-pantalla');
  const quieto = MOVIMIENTO_REDUCIDO;
  const videos = quieto ? [] : sitios.map((s) => s.querySelector('video'));
  let actual = 0;
  let enVista = false;
  let encima = false;
  let vigia;

  if (!quieto && videos.every(Boolean)) v.classList.add('con-video');
  const conVideo = () => v.classList.contains('con-video');

  const barra = () => items[actual]?.querySelector('.vitrina-barra');
  const pararTodos = () => videos.forEach((vid) => { if (vid && !vid.paused) vid.pause(); });

  const reproducir = () => {
    if (!conVideo() || !enVista) return;
    const vid = videos[actual];
    if (!vid) return;
    if (!vid.src) { vid.src = vid.dataset.src; vid.load(); }
    if (!encima) vid.play().catch(() => {});
    // Respaldo: si en unos segundos no arrancó (por ejemplo, un navegador que no puede pedir el video por partes),
    // la vitrina vuelve a la captura que baja sola, para que nunca quede congelada
    clearTimeout(vigia);
    vigia = setTimeout(() => { if (enVista && !encima && vid.paused && !vid.classList.contains('listo')) { v.classList.remove('con-video'); pararTodos(); } }, 6000);
  };

  const mostrar = (i, desdeCero = true) => {
    actual = (i + sitios.length) % sitios.length;
    items.forEach((b, k) => { b.classList.toggle('activo', k === actual); b.setAttribute('aria-pressed', String(k === actual)); b.querySelector('.vitrina-barra')?.style.setProperty('--avance', '0'); });
    sitios.forEach((s, k) => {
      const si = k === actual;
      s.classList.toggle('activo', si);
      if (si) { s.removeAttribute('aria-hidden'); s.removeAttribute('tabindex'); } else { s.setAttribute('aria-hidden', 'true'); s.setAttribute('tabindex', '-1'); }
    });
    if (url) url.textContent = sitios[actual].dataset.url || '';
    pararTodos();
    const vid = videos[actual];
    if (vid && desdeCero && vid.readyState > 0) vid.currentTime = 0;
    reproducir();
  };

  items.forEach((b, k) => b.addEventListener('click', () => mostrar(k)));

  videos.forEach((vid, k) => {
    if (!vid) return;
    vid.addEventListener('playing', () => vid.classList.add('listo'));
    vid.addEventListener('timeupdate', () => {
      if (k === actual && vid.duration) barra()?.style.setProperty('--avance', String(Math.min(vid.currentTime / vid.duration, 1)));
    });
    vid.addEventListener('ended', () => { if (k === actual) mostrar(actual + 1); });
    // Si un video falla, la vitrina vuelve a la captura animada
    vid.addEventListener('error', () => v.classList.remove('con-video'));
  });

  // Sin video: al terminar de bajar la captura, sigue la próxima web
  if (!quieto) sitios.forEach((s) => s.querySelector('img')?.addEventListener('animationend', () => { if (!conVideo() && s.classList.contains('activo')) mostrar(actual + 1); }));

  if (pantalla) {
    pantalla.addEventListener('mouseenter', () => { encima = true; videos[actual]?.pause(); });
    pantalla.addEventListener('mouseleave', () => { encima = false; reproducir(); });
  }

  // Arranca recién cuando la vitrina se ve en pantalla y se pausa al salir
  const cambiarVista = (si) => {
    enVista = si;
    v.classList.toggle('en-vista', si);
    if (si) reproducir(); else pararTodos();
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entradas) => entradas.forEach((e) => cambiarVista(e.isIntersecting)), { threshold: 0.25 }).observe(v);
  } else {
    cambiarVista(true);
  }
}
