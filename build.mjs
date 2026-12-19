// Genera el sitio estático de AIRON Group (el grupo y su estudio, AIRON Design) en la carpeta dist/, en español (/) e inglés (/en/).
// Uso: node build.mjs   (no necesita instalar nada)

import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { LEGALES, FAQ_HERRAMIENTAS, ACTUALIZADO } from './src/data/legales.mjs';
import { AREAS_CONTACTO } from './src/data/contacto.mjs';

const OUT = 'dist';
const SITIO = {
  // Dirección pública de la web. Cambiarla cuando se conecte el dominio propio.
  url: 'https://aironstudio.com.ar',
  linkedin: 'https://www.linkedin.com/in/aironstudio/',
  instagram: 'https://www.instagram.com/_aironstudio/',
};

const IDIOMAS = ['es', 'en'];
const FUNDACION = 2015;
const anio = new Date().getFullYear();

// Direcciones de cada página en cada idioma
const RUTAS = {
  es: { inicio: '/', design: '/design/', proyectos: '/proyectos/', clientes: '/clientes/', murales: '/murales/', tarifarios: '/herramientas/', calculadora: '/calculadora-murales/', tarifarioDiseno: '/tarifario-diseno/', unicode: '/herramientas/textos-unicode/', mayusculas: '/herramientas/mayusculas-minusculas/', png: '/herramientas/convertir-a-png/', estudio: '/nosotros/', contacto: '/contacto/', contactoDesign: '/design/contacto/', gracias: '/gracias/', legales: '/legales/' },
  en: { inicio: '/en/', design: '/en/design/', proyectos: '/en/projects/', clientes: '/en/clients/', murales: '/en/murals/', tarifarios: '/en/tools/', calculadora: '/en/mural-calculator/', tarifarioDiseno: '/en/design-rates/', unicode: '/en/tools/unicode-text/', mayusculas: '/en/tools/case-converter/', png: '/en/tools/png-converter/', estudio: '/en/about/', contacto: '/en/contact/', contactoDesign: '/en/design/contact/', gracias: '/en/thanks/', legales: '/en/legal/' },
};
// Un proyecto con "externo" es un sitio publicado: su tarjeta abre la web en otra pestaña y no tiene página propia
// Los casos con muro (logos, flyers, portadas) tampoco tienen página propia desde 2026-11-21 (pedido del usuario):
// su carrusel y su texto se ven directo en Trabajos y en el Inicio; el enlace baja a ese carrusel (local: en la misma página)
const esMuro = (p) => !!(p.muroLogos || p.muro);
const anclaMuro = (p) => `muro-${p.slug}`;
const hrefP = (l, p, { local = false } = {}) =>
  p.externo || (esMuro(p) ? `${local ? '' : RUTAS[l].proyectos}#${anclaMuro(p)}` : rutaDe(l, 'proyecto', p.slug));
// Las webs de las marcas del grupo ("delGrupo" en proyectos.json) lo dicen en su bajada: no son trabajos para clientes
const conGrupo = (l, p) => (p.delGrupo ? `${p.subtitulo} · ${GRUPO.textos[l].delGrupo}` : p.subtitulo);
const abreAfuera = (p) => (p.externo ? ' target="_blank" rel="noopener"' : '');
const cursorP = (l, p) => (p.externo ? (l === 'es' ? 'Visitar ↗' : 'Visit ↗') : TXT[l].verCursor);
const rutaDe = (l, clave, slug) =>
  clave === 'proyecto' ? `${RUTAS[l].proyectos}${slug}/` : clave === 'cliente' ? `${RUTAS[l].clientes}${slug}/` : RUTAS[l][clave];

// ---------- textos de la interfaz ----------
const TXT = {
  es: {
    htmlLang: 'es-AR', ogLocale: 'es_AR', nombreIdioma: 'Español',
    lema: 'Diseño que construye marcas, ideas y experiencias',
    lemaLineas: ['Diseño que construye', 'marcas, ideas', 'y experiencias'],
    portadaAria: 'Trabajos del estudio',
    descripcion: 'Estudio de diseño multimedial en Buenos Aires desde 2015. Branding, diseño gráfico, diseño web, gráfica musical, motion, arte urbano y fotografía analógica.',
    heroKicker: ['Estudio de diseño multimedial', 'Buenos Aires · desde 2015'],
    saltar: 'Saltar al contenido', inicioAria: 'AIRON Group — Inicio', abrirMenu: 'Abrir menú', navPrincipal: 'Principal', redes: 'Redes',
    nav: { inicio: 'Inicio', proyectos: 'Trabajos', web: 'Diseño web', clientes: 'Clientes', estudio: 'Nosotros', contacto: 'Contacto' },
    // Sección Diseño web de AIRON Design (#diseno-web): muestra las webs publicadas y lleva al formulario con "web" elegido
    confian: {
      kicker: 'Clientes', titulo: 'Quiénes confían en nosotros',
      texto: (n) => `${n} marcas nos eligieron para su imagen: empresas, comercios, gastronomía, inmobiliarias, música y cultura.`,
    },
    webHome: {
      kicker: 'Webs a medida', titulo: 'Diseño <em>web</em>',
      lead: 'Es uno de nuestros fuertes. Diseñamos y programamos sitios a medida, con la identidad de tu marca: rápidos, seguros y pensados para el celular. Una web que se ve bien, se encuentra en Google y hace que te contacten.',
      puntos: ['Diseño a medida', 'Pensadas para el celular', 'Rápidas y seguras', 'Preparadas para Google', 'Sistemas de gestión'],
      cta: 'Quiero mi web →', verTodas: 'Ver todas las webs →', publicadas: 'Webs publicadas', visitar: 'Visitar', elegir: 'Elegí una web para verla', vistaDe: (t) => `Vista completa de la web de ${t}`,
    },
    // Dos formas de recorrer los trabajos: por área (disciplina) y por cliente
    cli: {
      titulo: 'Clientes', kicker: 'Explorá nuestros trabajos',
      lead: 'Las marcas, empresas y artistas con los que trabajamos. Cada cliente reúne todos sus trabajos, de todas las áreas.',
      desc: 'Clientes de AIRON Design: empresas, inmobiliarias, gastronomía, comercios y artistas, con todos sus trabajos de branding, redes, gráfica, web y murales.',
      todos: 'Todos', filtrar: 'Filtrar clientes por rubro', uno: 'cliente', varios: 'clientes', trabajo: 'trabajo', trabajos: 'trabajos',
      colecciones: 'Colecciones', enColecciones: 'También en las colecciones', coleccionesTexto: 'Series que reúnen piezas para muchos clientes: marcas, portadas, flyers y redes.',
      masMarcas: 'Más marcas que diseñamos', masMarcasTexto: 'Identidades que forman parte del muro de marcas.', verMuro: 'Ver el muro de marcas →',
      ordenar: 'Ordenar por', porAreas: 'Áreas', porClientes: 'Clientes',
      homeKicker: 'Elegí un área y mirá sus trabajos', homeTitulo: 'Áreas',
      homeTexto: (n) => `${n} áreas, un mismo estudio: de la identidad de marca al mural, de las redes a la web. Tocá un área para ver todos sus trabajos.`, tabsAria: 'Cómo ordenar los trabajos',
      tabAreas: 'Por área', tabClientes: 'Por cliente', verArea: 'Ver toda el área →', verMurales: 'Ver murales →', verWebs: 'Ver las webs ↑', verClientes: 'Ver todos los clientes →', verCliente: 'Ver cliente →',
      clienteUno: 'Cliente', clientesVarios: 'Clientes', areaUna: 'Área', areasVarias: 'Áreas',
      masDe: (n) => `Más trabajos para ${n}`,
    },
    idiomaAria: 'Idioma', temaOscuro: 'Cambiar a modo oscuro',
    // ---------- herramientas (página que las reúne), tarifario de diseño, textos Unicode y PNG ----------
    tarifarios: {
      nav: 'Herramientas',
      titulo: 'Herramientas gratuitas para creativos',
      desc: 'Herramientas gratuitas para creativos: tarifario mural y de diseño, letras Unicode, convertidor de mayúsculas y minúsculas y de imágenes a PNG.',
      kicker: 'Gratis · Sin registrarse',
      h1: 'Herramientas',
      lead: 'Gratis, sin registrarte y desde tu navegador.',
      herramientas: [
        ['calculadora', 'Tarifario mural', 'Calculá el costo de un mural por m² según el Tarifario Mural 2026 de la comunidad de muralistas: medidas, tipo de cliente, diseño, evento y viáticos.', 'Calcular un mural →'],
        ['tarifarioDiseno', 'Tarifario de diseño', '118 servicios de diseño en 15 rubros —identidad, web, redes, editorial, audiovisual y más— con valores por tipo de cliente. Armá el presupuesto sumando servicios.', 'Armar un presupuesto →'],
        ['unicode', 'Letras Unicode', 'Escribí un texto y copialo en negrita, cursiva, gótica, burbujas y más de 20 estilos para bios, posteos y nombres de Instagram, TikTok o WhatsApp.', 'Crear textos →'],
        ['mayusculas', 'Mayúsculas y minúsculas', 'Pegá un texto y pasalo a MAYÚSCULAS, minúsculas, tipo oración, tipo título o Cada Palabra, y copialo con un toque. También quita tildes para archivos y usuarios.', 'Convertir texto →'],
        ['png', 'Convertir a PNG', 'Pasá tus imágenes JPG, WEBP, GIF o SVG a PNG, cambiá el tamaño, quitá un fondo de color para dejarlo transparente y recortá los bordes. Sin subir nada.', 'Convertir imágenes →'],
      ],
      // Rediseño 2026-11-23: textos de las portadas del carrusel, beneficios y mini demo de cada herramienta
      etiqueta: 'Herramienta',
      abrir: 'Abrir',
      rubro: 'Gratis · Sin registro',
      carruselKicker: 'Gratis · Sin registrarse',
      beneficios: [
        ['gratis', 'Gratis', 'Sin pagos ni versiones pro.'],
        ['registro', 'Sin registrarte', 'Ni cuenta ni mail: entrás y usás.'],
        ['navegador', 'En tu navegador', 'Tus textos e imágenes no se suben.'],
        ['celular', 'Desde el celular', 'Pensadas para usar en cualquier pantalla.'],
      ],
      extra: {
        calculadora: { corto: 'Cuánto cobrar un mural, por m².', temas: ['m²', 'Clientes', 'Viáticos'], demo: ['12 m²', '× valor del m²', '= presupuesto'] },
        tarifarioDiseno: { corto: 'Presupuestos con 118 servicios de diseño.', temas: ['Identidad', 'Web', 'Redes'], demo: ['Logo', '+ papelería', '+ redes', '= presupuesto'] },
        unicode: { corto: 'Letras especiales para tus redes.', temas: ['Instagram', 'TikTok', 'WhatsApp'], demo: ['Hola', '𝐇𝐨𝐥𝐚', '𝓗𝓸𝓵𝓪', 'Ⓗⓞⓛⓐ'] },
        mayusculas: { corto: 'Mayúsculas y minúsculas con un toque.', temas: ['MAYÚS', 'minús', 'Sin tildes'], demo: ['hola mundo', 'HOLA MUNDO', 'Hola Mundo'] },
        png: { corto: 'Pasá imágenes a PNG sin subir nada.', temas: ['JPG', 'WEBP', 'SVG'], demo: ['foto.jpg', 'logo.svg', '→ .png'] },
      },
    },
    unicode: {
      titulo: 'Letras Unicode: generador de textos para Instagram y redes',
      desc: 'Generador gratuito de letras Unicode: escribí tu texto y copialo en negrita, cursiva, gótica, burbujas y más estilos para Instagram, TikTok y WhatsApp.',
      kicker: 'Herramienta gratuita',
      h1: 'Letras Unicode',
      lead: 'Escribí un texto y copialo en el estilo que quieras. Funciona en bios, posteos, nombres de perfil y mensajes de Instagram, TikTok, WhatsApp, X y más, porque no son tipografías: son caracteres especiales.',
      campo: 'Escribí tu texto',
      ayuda: 'Borrá el ejemplo, escribí lo que quieras y tocá «Copiar» en el estilo que más te guste.',
      ejemplo: 'Escribí acá tu texto',
      inicial: 'Escribí tu texto acá',
      copiar: 'Copiar',
      copiado: 'Copiado ✓',
      limpiar: 'Borrar',
      estilos: 'estilos',
      consejoTitulo: 'Tené en cuenta',
      consejos: [
        'Los lectores de pantalla (que usan las personas ciegas) pueden leer estos caracteres de forma rara: usalos para destacar, no para textos largos.',
        'Los buscadores de Instagram y Google no siempre los encuentran: dejá tu nombre en letras comunes en algún lado.',
        'Algunos estilos no tienen tildes ni números propios: se muestran lo más parecido posible.',
      ],
      nombres: {
        negrita: 'Negrita', cursiva: 'Cursiva', negritaCursiva: 'Negrita cursiva', sans: 'Sans', sansNegrita: 'Sans negrita', sansCursiva: 'Sans cursiva', sansNegritaCursiva: 'Sans negrita cursiva', escritura: 'Escritura', escrituraNegrita: 'Escritura negrita', gotica: 'Gótica', goticaNegrita: 'Gótica negrita', doble: 'Doble trazo', mono: 'Monoespaciada', ancha: 'Ancha', circulos: 'Círculos', circulosNegros: 'Círculos negros', cuadros: 'Cuadrados', cuadrosNegros: 'Cuadrados negros', versalitas: 'Versalitas', superindice: 'Superíndice', invertida: 'Al revés', tachada: 'Tachada', subrayada: 'Subrayada', dobleSubrayado: 'Doble subrayado', barrada: 'Con barra',
      },
    },
    mayusculas: {
      titulo: 'Convertir mayúsculas a minúsculas online — y al revés',
      desc: 'Convertidor gratuito: pasá tu texto a MAYÚSCULAS, minúsculas, tipo oración, tipo título o Cada Palabra, quitá tildes y copialo con un toque.',
      kicker: 'Herramienta gratuita',
      h1: 'Mayúsculas y minúsculas',
      lead: 'Pegá o escribí un texto y copialo en el formato que necesites: todo en mayúsculas, todo en minúsculas, con mayúscula después de cada punto o con mayúscula en cada palabra. Funciona en tu navegador: el texto no se envía a ningún lado.',
      campo: 'Tu texto',
      ejemplo: 'Pegá o escribí acá tu texto',
      inicial: 'hola. ESTE ES UN TEXTO de ejemplo para AIRON design.\n¿querés probar con el tuyo?',
      copiar: 'Copiar',
      copiado: 'Copiado ✓',
      limpiar: 'Borrar',
      cuenta: { caracteres: 'caracteres', palabras: 'palabras', lineas: 'líneas' },
      consejoTitulo: 'Cuándo usar cada una',
      consejos: [
        'Tipo oración: para textos corridos, descripciones y posteos. Revisá después los nombres propios, que quedan en minúscula.',
        'Tipo título: para títulos de notas, libros o canciones. Deja en minúscula palabras cortas como “de”, “la” o “y”.',
        'Sin tildes: para nombres de archivos, carpetas, usuarios o mails, donde las tildes y la ñ suelen dar problemas.',
      ],
      modos: {
        oracion: 'Tipo oración',
        minusculas: 'minúsculas',
        mayusculas: 'MAYÚSCULAS',
        palabras: 'Cada Palabra',
        titulo: 'Tipo Título',
        invertir: 'iNVERTIR',
        alternar: 'aLtErNaDo',
        sinTildes: 'Sin tildes',
      },
    },
    png: {
      titulo: 'Convertir imagen a PNG online gratis — quitar fondo con IA',
      desc: 'Convertí JPG, WEBP, GIF o SVG a PNG gratis, quitá el fondo con IA o un color liso, cambiá el tamaño y recortá bordes. Sin subir tus archivos.',
      kicker: 'Herramienta gratuita',
      h1: 'Convertir a PNG',
      lead: 'Pasá tus imágenes a PNG, con fondo transparente si lo necesitás. Todo se procesa en tu navegador: tus archivos no se suben a ningún servidor.',
      soltar: 'Arrastrá tus imágenes acá',
      o: 'o',
      elegir: 'Elegí archivos',
      formatos: 'JPG, WEBP, GIF, BMP, SVG o PNG · Podés subir varias a la vez.',
      ajustes: 'Ajustes',
      tamano: 'Tamaño',
      tamanos: [['original', 'Original'], ['ancho', 'Ancho máximo']],
      anchoMax: 'Ancho máximo (px)',
      ia: 'Quitar fondo con IA',
      iaAyuda: 'Para fotos de personas, animales u objetos. La IA funciona en tu navegador: la primera vez descarga unos 19 MB y después queda guardada.',
      iaDescargando: 'Descargando la IA (unos 19 MB, solo la primera vez)…',
      iaTrabajando: 'La IA está quitando el fondo…',
      iaLista: 'IA lista. Si el borde queda con restos, sumá “Quitar fondo de color”.',
      iaError: 'No se pudo usar la IA en este navegador. Probá con Chrome, Edge, Firefox o Safari actualizados.',
      fondo: 'Quitar fondo de color',
      fondoAyuda: 'Ideal para logos, firmas o dibujos sobre fondo blanco o liso. Tocá la imagen para elegir el color a quitar.',
      color: 'Color a quitar',
      tolerancia: 'Tolerancia',
      suavizado: 'Bordes suaves',
      recortar: 'Recortar bordes transparentes',
      vista: 'Vista previa',
      cuadros: 'Los cuadros grises son la parte transparente.',
      descargar: 'Descargar PNG',
      descargarTodo: 'Descargar todas',
      quitar: 'Quitar',
      vaciar: 'Quitar todas',
      procesando: 'Procesando…',
      original: 'Original',
      resultado: 'PNG',
      error: 'No se pudo abrir este archivo. Probá con JPG, PNG, WEBP, GIF, BMP o SVG.',
      privacidad: 'Privado: las imágenes se procesan en tu dispositivo y nunca salen de él.',
      limite: 'La IA trabaja mejor cuando el sujeto se distingue bien del fondo. En fotos con muchos elementos puede dejar restos o borrar de más: revisá la vista previa antes de descargar.',
    },
    diseno: {
      titulo: 'Tarifario de diseño 2026 — Aranceles de servicios creativos',
      desc: 'Tarifario de diseño 2026: 118 servicios creativos y digitales con valores por tipo de cliente. Armá tu presupuesto y descargalo en PDF.',
      kicker: 'Herramienta gratuita · Tarifario 2026',
      h1: 'Tarifario de diseño',
      lead: 'Aranceles de servicios creativos y digitales para Argentina. Elegí el tipo de cliente, sumá servicios al presupuesto y descargalo en PDF o imagen.',
      cliente: 'Tipo de cliente',
      clientes: [['0', 'A', 'Empresa'], ['1', 'B', 'PyME'], ['2', 'C', 'Particular']],
      moneda: 'Moneda',
      monedas: [['ARS', '$ ARS'], ['USD', 'US$ USD']],
      dolar: '1 USD = {v}',
      referencias: [
        ['hora', 'Hora de trabajo', 'Diseño, asesoramiento, consultoría o supervisión.'],
        ['adaptacion', 'Adaptaciones', 'Del valor de la pieza original.'],
        ['gremio', 'Gremio', 'Bonificación sugerida para colegas y agencias.'],
        ['anticipo', 'Anticipo', 'Mínimo sugerido para confirmar el trabajo.'],
      ],
      buscar: 'Buscar servicio',
      buscarEjemplo: 'Ej.: logotipo, flyer, web…',
      todos: 'Todos',
      servicios: 'servicios',
      agregar: '+ Agregar',
      agregado: 'Agregado',
      adicional: '{p} % adicional',
      adicionalAyuda: 'Se calcula sobre los servicios web del presupuesto.',
      sinResultados: 'No hay servicios con esa búsqueda.',
      unidades: { Proyecto: 'Proyecto', Pieza: 'Pieza', Unidad: 'Unidad', Mes: 'Mes', 'Página': 'Página', 'Sesión': 'Sesión', Hora: 'Hora' },
      presupuesto: 'Presupuesto',
      vacio: 'Agregá servicios desde el tarifario con "+ Agregar".',
      cantidad: 'Cantidad',
      quitar: 'Quitar',
      adaptacion: 'Adaptación (50 %)',
      gremioCheck: 'Precio de gremio (−20 %)',
      descuento: 'Descuento (%)',
      subtotal: 'Subtotal',
      gremioFila: 'Gremio (−20 %)',
      descuentoFila: 'Descuento ({p} %)',
      total: 'Total',
      anticipoFila: 'Anticipo sugerido (30 %)',
      tituloCampo: 'Título del presupuesto',
      tituloEjemplo: 'Ej.: Identidad y web para Kaizen',
      clienteCampo: 'Cliente',
      notasCampo: 'Notas',
      descripciones: 'Incluir las descripciones de los servicios en el PDF',
      vaciar: 'Vaciar presupuesto',
      sinJs: 'Para armar el presupuesto, activá JavaScript en tu navegador.',
      doc: {
        titulo: 'Presupuesto',
        numero: 'N.º',
        fecha: 'Fecha',
        para: 'Para',
        servicio: 'Servicio',
        importe: 'Importe',
        notas: 'Notas',
        pagina: 'Página {n} de {t}',
        validez: 'Validez: 30 días desde la fecha de emisión.',
        archivo: 'presupuesto-diseno-AIRON',
        fuente: 'Valores de referencia del Tarifario de la Cámara de Diseñadores (septiembre 2026).',
      },
      nota: 'Precios de referencia, estimados y con margen de negociación. No incluyen gastos de materialización (impresión, corte, bordado, colocación, etc.) ni la entrega de archivos editables u originales.',
      idiomaNota: '',
    },
    murales: {
      titulo: 'Murales para marcas y locales',
      desc: 'Murales para locales, oficinas y marcas en Buenos Aires y La Plata: fachadas, interiores, persianas y pintura en vivo, diseñados desde la identidad de cada cliente.',
      kicker: 'Arte urbano · Murales',
      h1: 'Murales con identidad',
      lead: 'Diseñamos y pintamos murales para locales, oficinas y marcas. Cada pieza parte de la identidad de quien la encarga —su logo, sus colores, su historia— para convertir una pared en el mejor cartel del lugar. Primero está la idea de cada cliente; después, la estética.',
      calcular: 'Calculá el costo ↓',
      verTrabajos: 'Ver trabajos ↓',
      serviciosKicker: 'Qué pintamos',
      serviciosTitulo: 'Del frente al salón',
      servicios: [
        ['Fachadas y exteriores', 'Frentes de locales, medianeras y paredes que se ven desde la calle, de día y de noche.'],
        ['Interiores', 'Salones, barras, oficinas, estudios y habitaciones: el mural como parte de la experiencia del lugar.'],
        ['Persianas y vidrieras', 'Persianas metálicas, vidrieras y carteles pintados a mano que comunican incluso con el local cerrado.'],
        ['Pintura en vivo', 'Live painting en lanzamientos, fiestas, ferias y activaciones de marca.'],
      ],
      trabajosKicker: 'Trabajos',
      trabajosTitulo: 'Cada cliente, su mural',
      trabajosLead: 'No trabajamos con un único estilo. Como estudio de diseño, cada mural parte del espacio, la identidad y el branding de la marca y las ideas del cliente; desde ahí desarrollamos la propuesta visual. Y si buscás energía urbana, también ofrecemos una estética graffiti.',
      esteticasKicker: 'Estéticas',
      esteticasTitulo: 'Un lenguaje para cada marca',
      esteticasLead: 'Cada marca pide un lenguaje distinto. Estas son algunas de las estéticas que trabajamos; todas se adaptan al logo, los colores y el espacio de cada cliente.',
      procesoKicker: 'Método',
      procesoTitulo: 'Cómo trabajamos',
      proceso: [
        ['Relevamiento', 'Visitamos el lugar, medimos, sacamos fotos y escuchamos qué querés transmitir.'],
        ['Boceto', 'Diseñamos desde tu identidad y te mostramos el boceto sobre una foto de tu pared. Pintamos recién cuando lo aprobás.'],
        ['Pintura', 'Coordinamos los días de obra con tu horario, con materiales para exterior o interior y una capa final de protección.'],
        ['Registro', 'Te entregamos fotos y video del proceso y del resultado, listos para tus redes.'],
      ],
      faqKicker: 'Preguntas frecuentes',
      faqTitulo: 'Lo que suelen preguntarnos',
      faq: [
        ['¿Cuánto cuesta un mural?', 'Depende de la superficie, el tipo de cliente y el nivel de detalle del diseño. Con la calculadora de esta página tenés una estimación orientativa al instante, según el Tarifario Mural 2026. El presupuesto final se arma después de ver la pared: ahí se suman materiales, elevación (andamio o plataforma) y seguros si hacen falta. Es sin compromiso.'],
        ['¿Cuánto tarda?', 'Depende del tamaño y de la complejidad. Como referencia, la fachada de Blend David —casi 47 m²— se pintó en 7 jornadas. El diseño y la aprobación del boceto se hacen antes.'],
        ['¿Tengo que cerrar el local?', 'No necesariamente. Coordinamos los días y horarios de obra con el funcionamiento del lugar.'],
        ['¿Puedo ver el diseño antes?', 'Sí. Siempre te mostramos un boceto sobre una foto de tu pared, y empezamos a pintar cuando lo aprobás.'],
        ['¿Qué materiales usan?', 'Pinturas para exterior o interior según el espacio —látex, aerosol, rodillo y pincel— y una capa final de protección para que el color resista mejor el sol y la lluvia. La calculadora no los incluye: se suman en el presupuesto final, después del relevamiento.'],
        ['¿Hacen graffiti?', 'Sí, como una estética más: letras con carácter, color y energía urbana, diseñadas a medida para tu marca y siempre en paredes con autorización de sus dueños.'],
        ['¿En qué zonas trabajan?', 'Tenemos base en Buenos Aires y pintamos en CABA, La Plata y alrededores. Para otras ciudades, escribinos y lo vemos.'],
      ],
      calc: {
        kicker: 'Calculadora',
        titulo: '¿Cuánto cuesta tu mural?',
        lead: 'Una estimación orientativa según el Tarifario Mural 2026 de la comunidad de muralistas de Argentina. Cargá las medidas, elegí las opciones y mirá el resultado al instante.',
        medidas: '1. Medidas de la pared',
        ancho: 'Ancho (m)',
        alto: 'Alto (m)',
        superficie: 'Superficie',
        cliente: '2. Tipo de cliente',
        clientes: [
          ['A', 'Grandes empresas', 'Más de 20 empleados, agencias publicitarias, instituciones o espacios de mayor impacto.'],
          ['B', 'Pymes y comercios', 'Pymes y pequeños comercios, particulares de medianos y grandes ingresos, ONG, instituciones de mediano impacto.'],
          ['C', 'Organizaciones y particulares', 'Organizaciones barriales sin fines de lucro, particulares de pocos y medianos ingresos, espacios de gestión independiente.'],
        ],
        diseno: '3. Tipo de diseño',
        disenos: [
          ['simple', 'Simple', 'Formas planas, pocos colores, letras o fondos.'],
          ['complejo', 'Complejo', 'Figuras, volumen, degradés, mucho detalle.'],
        ],
        boceto: '4. Diseño del mural',
        bocetos: [
          ['propio', 'Boceto propio del artista', 'El diseño se crea desde la identidad del cliente (+10 % a 15 %).'],
          ['adaptar', 'Adaptar un diseño que ya tengo', 'Ajustamos tu diseño al espacio (+3 %).'],
          ['listo', 'Pintar un diseño final que ya tengo', 'Sin costo de diseño.'],
        ],
        extras: '5. Extras',
        evento: 'Es para un evento o una acción publicitaria (+20 %)',
        viaticos: 'Viáticos',
        viaticosAyuda: 'Traslado y comida de quienes pintan. Valor sugerido: viático diario oficial para CABA y GBA (Decreto 208/2026). Podés cambiarlo.',
        jornadasObra: 'Jornadas de obra',
        personas: 'Personas en obra',
        porJornada: 'Viático por persona y jornada ($)',
        resultado: 'Estimación',
        filas: {
          tramo: 'Tramo',
          categoria: 'Categoría aplicada',
          valorM2: 'Valor por m²',
          pintura: 'Honorarios de pintura',
          minimo: 'Se aplica el mínimo del tramo anterior: una pared más grande no puede costar menos que la más grande del tramo previo.',
          evento: 'Evento (+20 %)',
          boceto: 'Boceto (10 % a 15 %)',
          adaptacion: 'Adaptación del diseño (3 %)',
          viaticos: 'Viáticos',
          total: 'Total estimado',
          pago: 'Forma de pago sugerida: 50 % de adelanto y 50 % al terminar.',
        },
        // {de}, {a}, {d}, {h} y {n} se reemplazan en el navegador
        pasaA: 'Para esta superficie, la categoría {de} se cotiza como {a}.',
        tramoDesde: 'de {d} a {h} m²',
        tramoHasta: 'hasta {h} m²',
        jornada: '{n} jornada',
        jornadas: '{n} jornadas',
        vacio: 'Cargá el ancho y el alto de la pared para ver la estimación.',
        mega: 'Más de 500 m² es un megamural: se presupuesta con equipo de producción (honorarios del artista 20 %, producción 15 % y boceto 10 % sobre el costo total de la obra). Escribinos y lo armamos juntos.',
        noIncluye: 'No incluye materiales, elevación (andamio o plataforma), viáticos ni seguros: se suman en el presupuesto final, después del relevamiento.',
        noIncluyeConViaticos: 'No incluye materiales, elevación (andamio o plataforma) ni seguros: se suman en el presupuesto final, después del relevamiento.',
        viaticoDetalle: '{j} × {p} × {m}',
        delTotal: '{p} % del total',
        personaUna: '{n} persona',
        personaVarias: '{n} personas',
        fuente: 'Valores orientativos del Tarifario Mural 2026 de la comunidad de muralistas de Argentina, en pesos argentinos.',
        pedir: 'Pedir presupuesto con estos datos →',
        sinJs: 'Para ver la estimación, activá JavaScript en tu navegador.',
        mensaje: 'Hola, quiero un presupuesto para un mural.',
        proyecto: 'Cliente o proyecto (opcional)',
        proyectoEjemplo: 'Ej.: Blend David — fachada',
        descargarPdf: 'Descargar PDF',
        descargarImagen: 'Descargar imagen',
        generando: 'Generando…',
        doc: {
          titulo: 'Presupuesto orientativo',
          mural: 'Mural',
          fecha: 'Fecha',
          numero: 'N.º',
          para: 'Para',
          datos: 'Datos del mural',
          detalle: 'Detalle de honorarios',
          medidas: 'Medidas',
          superficie: 'Superficie',
          cliente: 'Tipo de cliente',
          diseno: 'Tipo de diseño',
          boceto: 'Diseño',
          extras: 'Extras',
          ninguno: 'Ninguno',
          validez: 'Validez: 30 días desde la fecha de emisión.',
          archivo: 'presupuesto-mural-AIRON',
        },
      },
      pagina: {
        titulo: 'Calculadora de murales 2026 — Tarifario Mural Argentina',
        desc: 'Calculadora gratuita del costo de un mural según el Tarifario Mural 2026 de Argentina. Cargá medidas y opciones, y descargá el presupuesto en PDF.',
        kicker: 'Herramienta gratuita · Tarifario Mural 2026',
        h1: 'Calculadora de murales',
        lead: 'Calculá cuánto cobrar (o cuánto cuesta) un mural según el Tarifario Mural 2026 de la comunidad de muralistas de Argentina. Cargá las medidas, elegí las opciones y descargá el presupuesto en PDF o imagen.',
        compartir: 'Link directo para compartir la calculadora',
        muralesKicker: 'AIRON Design',
        muralesTitulo: '¿Buscás quién pinte tu mural?',
        muralesTexto: 'Diseñamos y pintamos murales para locales, oficinas y marcas, desde la identidad de cada cliente.',
        muralesBoton: 'Conocé nuestros murales →',
      },
      nav: 'Murales',
      ctaProyecto: '¿Querés un mural así para tu marca?',
      botonProyecto: 'Pedí tu mural',
    },
    pie: ['Buenos Aires, Argentina', 'Diseño multimedial desde 2015'],
    publicidad: {
      aria: 'Publicidad',
      kicker: 'Publicidad',
      titulo: 'Marcas que acompañan',
      cta: 'Anunciá tu marca acá',
      ejemplo: 'Espacio disponible para tu marca',
      abre: 'se abre en otra pestaña',
      mensaje: 'Hola, me interesa anunciar mi marca en la marquesina de aironstudio.com.ar. ¿Me pasan información?',
    },
    heroLead: 'Branding, diseño gráfico, diseño web, sistemas de gestión, gráfica musical, motion, arte urbano y fotografía analógica.',
    verProyectos: 'Explorá las áreas →', hablemos: 'Contacto', disciplinasAria: 'Disciplinas',
    areasKicker: 'Explorá nuestros trabajos', areasTitulo: 'Áreas', verTodos: 'Ver todas las áreas →', proyectoUno: 'proyecto',
    serviciosKicker: 'Servicios', queHacemos: 'Qué hacemos', ctaInicio: '¿Tenés un proyecto en mente?', escribinos: 'Escribinos →',
    numerosTitulo: 'El estudio en números',
    numeros: ['Años de estudio', 'Trabajos en el portafolio', 'Identidades de marca', 'Clientes', 'Nuestro mural más grande', 'Disciplinas creativas'],
    portafolio: 'Explorá nuestros trabajos', proyectos: 'Trabajos', todos: 'Todos', filtrarAria: 'Filtrar por categoría', proyectosCont: 'proyectos', sinProyectos: 'Estamos preparando los proyectos de esta categoría.', sinProyectosCta: 'Contanos qué necesitás →',
    listadoLead: 'Diseño integral, branding, redes sociales, ploteo vehicular, flyers, gráfica musical, motion, diseño web, murales, fotografía e ilustración. Cada proyecto está en su área principal.',
    listadoDesc: 'Portafolio de AIRON Design: diseño integral para empresas, branding, redes sociales, ploteo vehicular, flyers, gráfica musical, motion, diseño web, murales, fotografía e ilustración.',
    portadaDe: (t) => `Portada del proyecto ${t}`, imagenDe: (t, k, n) => `${t} — imagen ${k} de ${n}`, ampliar: 'Ampliar', muro: { titulo: 'Muro de marcas', texto: 'Logos diseñados para artistas, comercios, empresas e instituciones. Filtrá por rubro y tocá cada marca para verla en grande.', todas: 'Todas', marcas: 'marcas', rubros: 'rubros', verCaso: 'Ver caso', filtrar: 'Filtrar marcas por rubro' },
    videoDe: (t) => `Video del proyecto ${t}`, videoPausar: 'Pausar video', videoSeguir: 'Reproducir video',volver: '← Todos los trabajos', fichaAria: 'Ficha del proyecto', imagenesAria: 'Imágenes del proyecto',
    ctaSinBehance: '¿Tu marca es la próxima?', botonSinBehance: 'Pedí tu marca →', ctaProyectoGeneral: '¿Tenés un proyecto en mente?', botonProyecto: 'Pedí tu presupuesto →', otros: 'Otros proyectos', anterior: '← Anterior', siguiente: 'Siguiente →',
    proyectoDe: 'Proyecto de AIRON Design.',
    descProyecto: (cats) => `${cats} por AIRON Design, estudio de diseño multimedial en Buenos Aires.`,
    visor: { aria: 'Visor de imágenes', cerrar: 'Cerrar', ant: 'Imagen anterior', sig: 'Imagen siguiente' },
    estudioTitulo: 'Nosotros', elEstudio: 'Nosotros · AIRON Design', estudioH1: 'Diseño con mirada integral',
    estudioDesc: 'AIRON Design, el estudio de AIRON Group, trabaja desde 2015 en Buenos Aires. Lo dirige Matías González, con diseñadores, programadores y muralistas.',
    cargoEstudio: 'Fundador y director del estudio',
    equipoKicker: 'Equipo',
    equipoTitulo: 'Un equipo para cada proyecto',
    equipoTexto: 'AIRON Design reúne profesionales de distintas disciplinas. Según lo que necesita cada marca armamos el equipo justo, y Matías González coordina el proyecto de principio a fin: es tu contacto directo en cada etapa.',
    equipo: [
      ['Dirección creativa', 'Matías González, fundador del estudio. Define el concepto, coordina al equipo y cuida que cada pieza cumpla su objetivo.'],
      ['Diseño gráfico y de marca', 'Identidades, logos, manuales de marca, packaging y piezas gráficas.'],
      ['Ilustración', 'Tags y graffiti digital, personajes, ilustraciones editoriales y para redes, y bocetos para murales.'],
      ['Muralismo y arte urbano', 'Artistas que pintan fachadas, interiores y persianas, en cualquier escala.'],
      ['Desarrollo web', 'Programadores que construyen sitios rápidos, seguros y fáciles de mantener.'],
      ['Diseño UX/UI', 'Interfaces claras para webs y aplicaciones, pensadas para quien las usa.'],
      ['Community management', 'Planificación de contenidos, gestión de redes y comunicación con tu comunidad.'],
      ['Motion y video', 'Animación, edición y piezas audiovisuales para redes, TV y eventos.'],
      ['Fotografía', 'Producto, retrato y fotografía analógica para marcas y artistas.'],
      ['Redacción y contenidos', 'Textos para webs, redes y campañas, con el tono de cada marca.'],
      ['Producción gráfica', 'Coordinación de imprenta, ploteo y cartelería para que todo salga igual que en pantalla.'],
    ],
    estudioTextos: [
      `AIRON Design es el estudio de diseño multimedial de AIRON Group. Nació en ${FUNDACION} como AIRON Studio, tiene base en Buenos Aires y lo dirige Matías González, Diseñador en Comunicación Visual recibido en la Universidad Nacional de La Plata.`,
      'Desarrollamos proyectos que combinan estrategia, diseño y comunicación, creando identidades y experiencias visuales capaces de conectar marcas con sus públicos.',
      'Trabajamos en la intersección entre branding, diseño gráfico, diseño web, comunicación digital, arte urbano y fotografía analógica, con una mirada integral, contemporánea y experimental.',
    ],
    retrato: 'Retrato de Matías González, fundador de AIRON Design', cargo: 'Diseñador en Comunicación Visual', formacionAria: 'Facultad de Artes, Universidad Nacional de La Plata',
    disciplinas: 'Disciplinas', marcasTitulo: 'Marcas y medios con los que trabajamos', ctaEstudio: 'Trabajemos juntos',
    procesoKicker: 'Método', procesoTitulo: 'Cómo trabajamos',
    proceso: [
      ['Brief', 'Escuchamos: objetivos, público, plazos y presupuesto. Todo arranca con una buena pregunta.'],
      ['Concepto', 'Investigamos y definimos la idea y la dirección visual del proyecto.'],
      ['Diseño', 'Desarrollamos, ajustamos con tu devolución y refinamos cada detalle.'],
      ['Entrega', 'Archivos finales listos para usar y acompañamiento en la implementación.'],
    ],
    clientesKicker: 'Confiaron en nosotros', verCursor: 'Ver',
    // Inicio: trabajo destacado, presentación breve, clientes y cómo trabajamos
    destacadosKicker: 'Trabajo seleccionado', destacadosTitulo: 'Proyectos destacados', verTodosProyectos: 'Ver todos los trabajos →',
    introKicker: 'El estudio',
    introTitulo: 'Un estudio, todas las piezas de tu marca',
    introTexto: [
      `Desde ${FUNDACION} diseñamos identidades, piezas gráficas, redes, webs, ploteos, motion y murales. No como servicios sueltos: pensamos la comunicación completa y la llevamos a cada soporte.`,
      'Dirige el estudio Matías González, Diseñador en Comunicación Visual (UNLP). Para cada proyecto se suma el equipo justo de especialistas, con un solo contacto de principio a fin.',
    ],
    introLink: 'Conocé el estudio →',
    clientesHomeTitulo: 'Marcas con las que trabajamos', verClientesHome: 'Ver todos los clientes →',
    comoKicker: 'Cómo trabajamos', comoTitulo: 'Del brief a la entrega', comoTexto: 'Un proceso claro, con tu devolución en cada etapa. Contanos qué necesitás y te proponemos el camino.',
    marcasClientes: 'Clientes con los que trabajamos',
    // Ficha del proyecto
    disciplinasFicha: 'Disciplinas', relacionados: 'Proyectos relacionados',
    // Página de cada cliente
    clientePag: {
      kicker: 'Cliente', trabajosTitulo: 'Trabajos', areasTitulo: 'Áreas involucradas', volver: '← Todos los clientes',
      desc: (n, r, a) => `${n}${r ? ` (${r})` : ''}: trabajos de ${a} realizados por AIRON Design, estudio de diseño multimedial.`,
      resumen: (n, a) => `${n} ${n === 1 ? 'trabajo' : 'trabajos'} en ${a} ${a === 1 ? 'área' : 'áreas'}`,
      otros: 'Otros clientes', cta: '¿Querés que tu marca sea la próxima?',
    },
    contactoTitulo: 'Contacto', contactoKicker: 'Contanos tu idea', contactoH1: 'Contacto.',
    contactoLead: 'Una marca, piezas gráficas, una web, motion, un mural o lo que tengas en mente: escribinos y te respondemos a la brevedad.',
    contactoDesc: 'Contanos tu proyecto: marca, piezas gráficas, web, motion, mural o lo que tengas en mente.',
    contactoIntro: ['¿Tenés un proyecto o una consulta?', 'Elegí el área y escribinos.'],
    areasAria: 'Áreas de contacto',
    form: { nombre: 'Nombre', correo: 'Tu correo', area: 'Área', mensaje: 'Mensaje', enviar: 'Enviar', enviando: 'Enviando…', noCompletar: 'No completar este campo', otrasVias: 'También estamos en' },
    pasosTitulo: 'Qué pasa después',
    pasos: [
      ['Leemos tu mensaje', 'Te respondemos por email a la brevedad, con preguntas si hace falta.'],
      ['Charlamos el proyecto', 'Definimos objetivos, público, plazos y presupuesto.'],
      ['Te enviamos la propuesta', 'Un presupuesto por escrito, sin compromiso, antes de empezar.'],
    ],
    privacidad: 'Tus datos solo se usan para responderte.',
    gracias: { titulo: 'Mensaje enviado', h1: '¡Gracias!', texto: 'Recibimos tu mensaje. Te vamos a responder a la brevedad.' },
    volverInicio: 'Volver al inicio',
    categorias: { integral: 'Diseño integral', logos: 'Diseño de logos', branding: 'Identidad de marca', redes: 'Redes sociales', ploteo: 'Ploteo vehicular', flyers: 'Flyers', musical: 'Gráfica musical', motion: 'Motion y video', web: 'Diseño web', urbano: 'Murales', foto: 'Fotografía', ilustracion: 'Ilustración' },
    servicios: [
      ['integral', 'Diseño integral', 'Toda la comunicación de una empresa: identidad, papelería, vehículos y redes.'],
      ['logos', 'Diseño de logos', 'Logotipos e isotipos para marcas de todos los rubros.'],
      ['branding', 'Identidad de marca', 'Sistemas visuales, papelería y manuales de marca.'],
      ['redes', 'Redes sociales', 'Contenido, plantillas, campañas y banners para redes.'],
      ['ploteo', 'Ploteo vehicular', 'Diseño de ploteos para flotas y vehículos de empresa.'],
      ['flyers', 'Flyers', 'Flyers para fiestas, eventos, shows y lanzamientos.'],
      ['web', 'Diseño web', 'Sitios a medida: rápidos, seguros y pensados para el celular.'],
      ['web', 'Sistemas de gestión', 'Plataformas a medida para administrar clientes, turnos, stock y ventas.'],
      ['musical', 'Gráfica musical', 'Portadas, banners y covers para Spotify.'],
      ['motion', 'Motion graphics', 'Animación para TV y redes.'],
      ['urbano', 'Arte urbano', 'Murales y graffiti que transforman espacios.'],
      ['foto', 'Fotografía analógica', 'Fotografía en película, con mirada de autor.'],
      ['ilustracion', 'Ilustración', 'Tags y graffiti digital para logos, portadas, flyers, merch y redes.'],
    ],
  },
  en: {
    htmlLang: 'en', ogLocale: 'en_US', nombreIdioma: 'English',
    lema: 'Design that builds brands, ideas and experiences',
    lemaLineas: ['Design that builds', 'brands, ideas', 'and experiences'],
    portadaAria: 'Work by the studio',
    descripcion: 'Multimedia design studio based in Buenos Aires since 2015. Branding, graphic design, web design, music artwork, motion, street art and analog photography.',
    heroKicker: ['Multimedia design studio', 'Buenos Aires · since 2015'],
    saltar: 'Skip to content', inicioAria: 'AIRON Group — Home', abrirMenu: 'Open menu', navPrincipal: 'Main', redes: 'Social media',
    nav: { inicio: 'Home', proyectos: 'Work', web: 'Web design', clientes: 'Clients', estudio: 'About us', contacto: 'Contact' },
    confian: {
      kicker: 'Clients', titulo: 'Who trusts us',
      texto: (n) => `${n} brands chose us for their image: companies, shops, food, real estate, music and culture.`,
    },
    webHome: {
      kicker: 'Custom websites', titulo: '<em>Web</em> design',
      lead: 'It’s one of our strengths. We design and build custom websites with your brand identity: fast, secure and mobile-first. A website that looks good, can be found on Google and gets people to contact you.',
      puntos: ['Custom design', 'Mobile-first', 'Fast & secure', 'Google-ready', 'Management systems'],
      cta: 'I want my website →', verTodas: 'See all websites →', publicadas: 'Live websites', visitar: 'Visit', elegir: 'Pick a website to preview it', vistaDe: (t) => `Full view of the ${t} website`,
    },
    cli: {
      titulo: 'Clients', kicker: 'Explore our work',
      lead: 'The brands, companies and artists we work with. Each client brings together all of their work, across every area.',
      desc: 'AIRON Design clients: companies, real estate, food, retail and artists, with all their branding, social media, graphic, web and mural work.',
      todos: 'All', filtrar: 'Filter clients by sector', uno: 'client', varios: 'clients', trabajo: 'project', trabajos: 'projects',
      colecciones: 'Collections', enColecciones: 'Also in the collections', coleccionesTexto: 'Series that bring together pieces for many clients: brands, covers, flyers and social media.',
      masMarcas: 'More brands we designed', masMarcasTexto: 'Identities that are part of the brand wall.', verMuro: 'See the brand wall →',
      ordenar: 'Sort by', porAreas: 'Areas', porClientes: 'Clients',
      homeKicker: 'Pick an area and see the work', homeTitulo: 'Areas',
      homeTexto: (n) => `${n} areas, one studio: from brand identity to murals, from social media to the web. Tap an area to see all its work.`, tabsAria: 'How to sort the work',
      tabAreas: 'By area', tabClientes: 'By client', verArea: 'See the whole area →', verMurales: 'See murals →', verWebs: 'See the websites ↑', verClientes: 'See all clients →', verCliente: 'See client →',
      clienteUno: 'Client', clientesVarios: 'Clients', areaUna: 'Area', areasVarias: 'Areas',
      masDe: (n) => `More work for ${n}`,
    },
    idiomaAria: 'Language', temaOscuro: 'Switch to dark mode',
    // ---------- rates hub and design rate guide ----------
    tarifarios: {
      nav: 'Tools',
      titulo: 'Free tools for creatives',
      desc: 'Free tools for creatives: mural rates, design rates, Unicode text generator, case converter and image to PNG converter.',
      kicker: 'Free · No sign-up',
      h1: 'Tools',
      lead: 'Free, no sign-up, right in your browser.',
      herramientas: [
        ['calculadora', 'Mural rates', 'Estimate the cost of a mural per m² based on the 2026 Mural Rate Guide by Argentina’s muralist community: measurements, client type, design, events and travel.', 'Estimate a mural →'],
        ['tarifarioDiseno', 'Design rates', '118 design services in 15 areas —identity, web, social media, editorial, motion and more— with rates by client type. Build an estimate by adding services.', 'Build an estimate →'],
        ['unicode', 'Unicode fonts', 'Type any text and copy it in bold, italic, gothic, bubbles and 20+ styles for Instagram, TikTok or WhatsApp bios, posts and names.', 'Create text →'],
        ['mayusculas', 'Case converter', 'Paste any text and switch it to UPPERCASE, lowercase, sentence case, title case or Each Word, then copy it in one tap. It also strips accents for file names and usernames.', 'Convert text →'],
        ['png', 'Convert to PNG', 'Turn JPG, WEBP, GIF or SVG images into PNG, resize them, remove a solid background to make it transparent and trim the edges. Nothing gets uploaded.', 'Convert images →'],
      ],
      // 2026-11-23 redesign: carousel cover texts, benefits and each tool's mini demo
      etiqueta: 'Tool',
      abrir: 'Open',
      rubro: 'Free · No sign-up',
      carruselKicker: 'Free · No sign-up',
      beneficios: [
        ['gratis', 'Free', 'No payments, no pro versions.'],
        ['registro', 'No sign-up', 'No account or email: just use it.'],
        ['navegador', 'In your browser', 'Your texts and images are not uploaded.'],
        ['celular', 'On your phone', 'Made to work on any screen.'],
      ],
      extra: {
        calculadora: { corto: 'What to charge for a mural, per m².', temas: ['m²', 'Clients', 'Travel'], demo: ['12 m²', '× rate per m²', '= quote'] },
        tarifarioDiseno: { corto: 'Quotes with 118 design services.', temas: ['Identity', 'Web', 'Social'], demo: ['Logo', '+ stationery', '+ social', '= quote'] },
        unicode: { corto: 'Special fonts for your social media.', temas: ['Instagram', 'TikTok', 'WhatsApp'], demo: ['Hello', '𝐇𝐞𝐥𝐥𝐨', '𝓗𝓮𝓵𝓵𝓸', 'Ⓗⓔⓛⓛⓞ'] },
        mayusculas: { corto: 'Switch letter case in one tap.', temas: ['UPPER', 'lower', 'No accents'], demo: ['hello world', 'HELLO WORLD', 'Hello World'] },
        png: { corto: 'Turn images into PNG, nothing uploaded.', temas: ['JPG', 'WEBP', 'SVG'], demo: ['photo.jpg', 'logo.svg', '→ .png'] },
      },
    },
    unicode: {
      titulo: 'Unicode fonts: text generator for Instagram and social media',
      desc: 'Free Unicode text generator: type your text and copy it in bold, italic, gothic, bubbles and more styles for Instagram, TikTok and WhatsApp.',
      kicker: 'Free tool',
      h1: 'Unicode fonts',
      lead: 'Type some text and copy it in the style you like. It works in bios, posts, profile names and messages on Instagram, TikTok, WhatsApp, X and more, because they aren’t fonts: they’re special characters.',
      campo: 'Type your text',
      ayuda: 'Delete the example, type whatever you want and tap “Copy” on the style you like best.',
      ejemplo: 'Type your text here',
      inicial: 'Type your text here',
      copiar: 'Copy',
      copiado: 'Copied ✓',
      limpiar: 'Clear',
      estilos: 'styles',
      consejoTitulo: 'Keep in mind',
      consejos: [
        'Screen readers (used by blind people) may read these characters oddly: use them to highlight, not for long texts.',
        'Instagram and Google search don’t always find them: keep your name in regular letters somewhere.',
        'Some styles have no accents or numbers of their own: they’re shown as close as possible.',
      ],
      nombres: {
        negrita: 'Bold', cursiva: 'Italic', negritaCursiva: 'Bold italic', sans: 'Sans', sansNegrita: 'Sans bold', sansCursiva: 'Sans italic', sansNegritaCursiva: 'Sans bold italic', escritura: 'Script', escrituraNegrita: 'Bold script', gotica: 'Gothic', goticaNegrita: 'Bold gothic', doble: 'Double-struck', mono: 'Monospace', ancha: 'Wide', circulos: 'Circles', circulosNegros: 'Black circles', cuadros: 'Squares', cuadrosNegros: 'Black squares', versalitas: 'Small caps', superindice: 'Superscript', invertida: 'Upside down', tachada: 'Strikethrough', subrayada: 'Underline', dobleSubrayado: 'Double underline', barrada: 'Slashed',
      },
    },
    mayusculas: {
      titulo: 'Case converter: uppercase, lowercase, sentence and title case',
      desc: 'Free online case converter: switch your text to UPPERCASE, lowercase, sentence case, title case or Each Word, remove accents and copy it in one tap.',
      kicker: 'Free tool',
      h1: 'Case converter',
      lead: 'Paste or type any text and copy it in the format you need: all caps, all lowercase, a capital after every full stop or a capital on every word. It runs in your browser: your text is not sent anywhere.',
      campo: 'Your text',
      ejemplo: 'Paste or type your text here',
      inicial: 'hello. THIS IS A SAMPLE text for AIRON design.\nwant to try yours?',
      copiar: 'Copy',
      copiado: 'Copied ✓',
      limpiar: 'Clear',
      cuenta: { caracteres: 'characters', palabras: 'words', lineas: 'lines' },
      consejoTitulo: 'When to use each one',
      consejos: [
        'Sentence case: for running text, descriptions and posts. Check proper names afterwards, as they end up in lowercase.',
        'Title case: for headlines, books or song titles. Short words like “of”, “the” or “and” stay in lowercase.',
        'No accents: for file and folder names, usernames or emails, where accents often cause trouble.',
      ],
      modos: {
        oracion: 'Sentence case',
        minusculas: 'lowercase',
        mayusculas: 'UPPERCASE',
        palabras: 'Each Word',
        titulo: 'Title Case',
        invertir: 'iNVERSE',
        alternar: 'aLtErNaTe',
        sinTildes: 'No accents',
      },
    },
    png: {
      titulo: 'Convert image to PNG online for free — AI background remover',
      desc: 'Convert JPG, WEBP, GIF or SVG images to PNG for free, remove the background with AI or a solid color to make it transparent, resize them and trim edges. No uploads.',
      kicker: 'Free tool',
      h1: 'Convert to PNG',
      lead: 'Turn your images into PNG, with a transparent background if you need it. Everything is processed in your browser: your files are never uploaded to any server.',
      soltar: 'Drop your images here',
      o: 'or',
      elegir: 'Choose files',
      formatos: 'JPG, WEBP, GIF, BMP, SVG or PNG · You can add several at once.',
      ajustes: 'Settings',
      tamano: 'Size',
      tamanos: [['original', 'Original'], ['ancho', 'Max width']],
      anchoMax: 'Max width (px)',
      ia: 'Remove background with AI',
      iaAyuda: 'For photos of people, animals or objects. The AI runs in your browser: the first time it downloads about 19 MB and then stays cached.',
      iaDescargando: 'Downloading the AI (about 19 MB, first time only)…',
      iaTrabajando: 'The AI is removing the background…',
      iaLista: 'AI ready. If some background is left around the edges, add “Remove solid background”.',
      iaError: 'The AI couldn’t run in this browser. Try an up-to-date Chrome, Edge, Firefox or Safari.',
      fondo: 'Remove solid background',
      fondoAyuda: 'Great for logos, signatures or drawings on a white or plain background. Tap the image to pick the color to remove.',
      color: 'Color to remove',
      tolerancia: 'Tolerance',
      suavizado: 'Soft edges',
      recortar: 'Trim transparent edges',
      vista: 'Preview',
      cuadros: 'The grey checkerboard is the transparent area.',
      descargar: 'Download PNG',
      descargarTodo: 'Download all',
      quitar: 'Remove',
      vaciar: 'Remove all',
      procesando: 'Processing…',
      original: 'Original',
      resultado: 'PNG',
      error: 'This file couldn’t be opened. Try JPG, PNG, WEBP, GIF, BMP or SVG.',
      privacidad: 'Private: images are processed on your device and never leave it.',
      limite: 'The AI works best when the subject stands out clearly from the background. In busy photos it may leave bits behind or remove too much: check the preview before downloading.',
    },
    diseno: {
      titulo: 'Design rate guide 2026 — Creative services fees in Argentina',
      desc: '2026 design rate guide: 118 creative and digital services with fees by client type. Build your estimate and download it as a PDF.',
      kicker: 'Free tool · 2026 rate guide',
      h1: 'Design rates',
      lead: 'Fees for creative and digital services in Argentina. Pick the client type, add services to the estimate and download it as a PDF or image.',
      cliente: 'Client type',
      clientes: [['0', 'A', 'Company'], ['1', 'B', 'SME'], ['2', 'C', 'Individual']],
      moneda: 'Currency',
      monedas: [['ARS', '$ ARS'], ['USD', 'US$ USD']],
      dolar: '1 USD = {v}',
      referencias: [
        ['hora', 'Working hour', 'Design, advice, consulting or supervision.'],
        ['adaptacion', 'Adaptations', 'Of the original piece’s fee.'],
        ['gremio', 'Trade', 'Suggested discount for fellow designers and agencies.'],
        ['anticipo', 'Deposit', 'Suggested minimum to confirm the job.'],
      ],
      buscar: 'Search services',
      buscarEjemplo: 'E.g.: logotipo, flyer, web…',
      todos: 'All',
      servicios: 'services',
      agregar: '+ Add',
      agregado: 'Added',
      adicional: '{p}% extra',
      adicionalAyuda: 'Calculated on the web services in the estimate.',
      sinResultados: 'No services match your search.',
      unidades: { Proyecto: 'Project', Pieza: 'Piece', Unidad: 'Unit', Mes: 'Month', 'Página': 'Page', 'Sesión': 'Session', Hora: 'Hour' },
      presupuesto: 'Estimate',
      vacio: 'Add services from the rate guide with "+ Add".',
      cantidad: 'Quantity',
      quitar: 'Remove',
      adaptacion: 'Adaptation (50%)',
      gremioCheck: 'Trade price (−20%)',
      descuento: 'Discount (%)',
      subtotal: 'Subtotal',
      gremioFila: 'Trade (−20%)',
      descuentoFila: 'Discount ({p}%)',
      total: 'Total',
      anticipoFila: 'Suggested deposit (30%)',
      tituloCampo: 'Estimate title',
      tituloEjemplo: 'E.g.: Identity and website for Kaizen',
      clienteCampo: 'Client',
      notasCampo: 'Notes',
      descripciones: 'Include service descriptions in the PDF',
      vaciar: 'Clear estimate',
      sinJs: 'To build the estimate, please enable JavaScript in your browser.',
      doc: {
        titulo: 'Estimate',
        numero: 'No.',
        fecha: 'Date',
        para: 'For',
        servicio: 'Service',
        importe: 'Amount',
        notas: 'Notes',
        pagina: 'Page {n} of {t}',
        validez: 'Valid for 30 days from the issue date.',
        archivo: 'design-estimate-AIRON',
        fuente: 'Reference rates from the Designers’ Chamber Rate Guide (September 2026).',
      },
      nota: 'Reference prices, estimated and open to negotiation. They don’t include production costs (printing, cutting, embroidery, installation, etc.) or delivery of editable/original files.',
      idiomaNota: 'Service names and descriptions are shown in Spanish, as in the original rate guide.',
    },
    murales: {
      titulo: 'Murals for brands and venues',
      desc: 'Murals for stores, offices and brands in Buenos Aires and La Plata: façades, interiors, shutters and live painting, designed from each client’s identity.',
      kicker: 'Street art · Murals',
      h1: 'Murals with identity',
      lead: 'We design and paint murals for stores, offices and brands. Every piece starts from the identity of whoever commissions it —their logo, their colors, their story— to turn a wall into the best sign in the place. Each client’s idea comes first; the style comes after.',
      calcular: 'Estimate the cost ↓',
      verTrabajos: 'See our work ↓',
      serviciosKicker: 'What we paint',
      serviciosTitulo: 'From the street to the room',
      servicios: [
        ['Façades and exteriors', 'Store fronts, side walls and walls seen from the street, by day and by night.'],
        ['Interiors', 'Dining rooms, bars, offices, studios and bedrooms: the mural as part of the experience of the place.'],
        ['Shutters and windows', 'Metal shutters, shop windows and hand-painted signs that keep talking even when the store is closed.'],
        ['Live painting', 'Live painting at launches, parties, fairs and brand activations.'],
      ],
      trabajosKicker: 'Work',
      trabajosTitulo: 'Every client, their own mural',
      trabajosLead: 'We don’t work with a single style. As a design studio, every mural starts from the space, the brand’s identity and branding, and the client’s ideas; from there we develop the visual proposal. And if you’re after urban energy, we also offer a graffiti style.',
      esteticasKicker: 'Styles',
      esteticasTitulo: 'A language for every brand',
      esteticasLead: 'Every brand calls for a different language. These are some of the styles we work in; all of them adapt to each client’s logo, colors and space.',
      procesoKicker: 'Method',
      procesoTitulo: 'How we work',
      proceso: [
        ['Site visit', 'We visit the place, measure, take photos and listen to what you want to say.'],
        ['Sketch', 'We design from your identity and show you the sketch on a photo of your wall. We only start painting once you approve it.'],
        ['Painting', 'We schedule the work around your opening hours, with interior or exterior materials and a final protective coat.'],
        ['Record', 'You get photos and video of the process and the result, ready for your social media.'],
      ],
      faqKicker: 'FAQ',
      faqTitulo: 'What people usually ask',
      faq: [
        ['How much does a mural cost?', 'It depends on the surface, the type of client and the level of detail of the design. The calculator on this page gives you an approximate estimate instantly, based on the 2026 Mural Rate Guide. The final quote is put together after seeing the wall: materials, lifting equipment (scaffolding or platform) and insurance are added there if needed. No obligation.'],
        ['How long does it take?', 'It depends on size and complexity. For reference, the Blend David façade —almost 47 m²— was painted in 7 working days. Design and sketch approval happen beforehand.'],
        ['Do I have to close my store?', 'Not necessarily. We schedule working days and hours around how the place runs.'],
        ['Can I see the design first?', 'Yes. We always show you a sketch on a photo of your wall, and we start painting once you approve it.'],
        ['What materials do you use?', 'Interior or exterior paints depending on the space —latex, spray paint, roller and brush— and a final protective coat so the colors hold up better against sun and rain. The calculator doesn’t include them: they’re added to the final quote after the site visit.'],
        ['Do you do graffiti?', 'Yes, as one more style: lettering with character, color and urban energy, designed for your brand and always on walls authorized by their owners.'],
        ['Where do you work?', 'We are based in Buenos Aires and paint in the city, La Plata and the surrounding area. For other cities, get in touch and we’ll figure it out.'],
      ],
      calc: {
        kicker: 'Calculator',
        titulo: 'How much does your mural cost?',
        lead: 'An approximate estimate based on the 2026 Mural Rate Guide by Argentina’s muralist community. Enter the measurements, pick the options and see the result instantly.',
        medidas: '1. Wall measurements',
        ancho: 'Width (m)',
        alto: 'Height (m)',
        superficie: 'Surface',
        cliente: '2. Client type',
        clientes: [
          ['A', 'Large companies', 'More than 20 employees, advertising agencies, high-impact institutions or spaces.'],
          ['B', 'SMEs and stores', 'SMEs and small stores, middle- and high-income individuals, NGOs, medium-impact institutions.'],
          ['C', 'Organizations and individuals', 'Non-profit community organizations, low- and middle-income individuals, independent spaces.'],
        ],
        diseno: '3. Design type',
        disenos: [
          ['simple', 'Simple', 'Flat shapes, few colors, lettering or backgrounds.'],
          ['complejo', 'Complex', 'Figures, volume, gradients, lots of detail.'],
        ],
        boceto: '4. Mural design',
        bocetos: [
          ['propio', 'Original sketch by the artist', 'The design is created from the client’s identity (+10% to 15%).'],
          ['adaptar', 'Adapt a design I already have', 'We fit your design to the space (+3%).'],
          ['listo', 'Paint a final design I already have', 'No design fee.'],
        ],
        extras: '5. Extras',
        evento: 'It’s for an event or an advertising action (+20%)',
        viaticos: 'Travel and meals',
        viaticosAyuda: 'Transport and meals for the painting crew. Suggested value: official daily allowance for Buenos Aires metro area (Decree 208/2026). You can change it.',
        jornadasObra: 'Working days',
        personas: 'People on site',
        porJornada: 'Allowance per person per day (ARS)',
        resultado: 'Estimate',
        filas: {
          tramo: 'Size range',
          categoria: 'Category applied',
          valorM2: 'Rate per m²',
          pintura: 'Painting fees',
          minimo: 'The previous range’s minimum applies: a larger wall can’t cost less than the largest wall of the previous range.',
          evento: 'Event (+20%)',
          boceto: 'Sketch (10% to 15%)',
          adaptacion: 'Design adaptation (3%)',
          viaticos: 'Travel and meals',
          total: 'Estimated total',
          pago: 'Suggested payment: 50% upfront and 50% on completion.',
        },
        // {de}, {a}, {d}, {h} and {n} are replaced in the browser
        pasaA: 'For this surface, category {de} is quoted as {a}.',
        tramoDesde: '{d} to {h} m²',
        tramoHasta: 'up to {h} m²',
        jornada: '{n} day',
        jornadas: '{n} days',
        vacio: 'Enter the width and height of the wall to see the estimate.',
        mega: 'Over 500 m² is a mega-mural: it’s quoted with a production team (artist fees 20%, production 15% and sketch 10% of the total cost of the work). Get in touch and we’ll put it together.',
        noIncluye: 'Materials, lifting equipment (scaffolding or platform), travel and insurance are not included: they’re added to the final quote after the site visit.',
        noIncluyeConViaticos: 'Materials, lifting equipment (scaffolding or platform) and insurance are not included: they’re added to the final quote after the site visit.',
        viaticoDetalle: '{j} × {p} × {m}',
        delTotal: '{p}% of the total',
        personaUna: '{n} person',
        personaVarias: '{n} people',
        fuente: 'Approximate values from the 2026 Mural Rate Guide by Argentina’s muralist community, in Argentine pesos.',
        pedir: 'Request a quote with these details →',
        sinJs: 'To see the estimate, please enable JavaScript in your browser.',
        mensaje: 'Hi, I’d like a quote for a mural.',
        proyecto: 'Client or project (optional)',
        proyectoEjemplo: 'E.g.: Blend David — façade',
        descargarPdf: 'Download PDF',
        descargarImagen: 'Download image',
        generando: 'Generating…',
        doc: {
          titulo: 'Estimate',
          mural: 'Mural',
          fecha: 'Date',
          numero: 'No.',
          para: 'For',
          datos: 'Mural details',
          detalle: 'Fee breakdown',
          medidas: 'Measurements',
          superficie: 'Surface',
          cliente: 'Client type',
          diseno: 'Design type',
          boceto: 'Design',
          extras: 'Extras',
          ninguno: 'None',
          validez: 'Valid for 30 days from the issue date.',
          archivo: 'mural-estimate-AIRON',
        },
      },
      pagina: {
        titulo: 'Mural cost calculator 2026 — Argentina Mural Rate Guide',
        desc: 'Free mural cost calculator based on Argentina’s 2026 Mural Rate Guide. Enter measurements and options, and download the estimate as a PDF.',
        kicker: 'Free tool · 2026 Mural Rate Guide',
        h1: 'Mural calculator',
        lead: 'Work out how much to charge for (or how much it costs to commission) a mural, based on the 2026 Mural Rate Guide by Argentina’s muralist community. Enter the measurements, pick the options and download the estimate as a PDF or image.',
        compartir: 'Direct link to share the calculator',
        muralesKicker: 'AIRON Design',
        muralesTitulo: 'Looking for someone to paint your mural?',
        muralesTexto: 'We design and paint murals for stores, offices and brands, starting from each client’s identity.',
        muralesBoton: 'See our murals →',
      },
      nav: 'Murals',
      ctaProyecto: 'Want a mural like this for your brand?',
      botonProyecto: 'Get your mural',
    },
    pie: ['Buenos Aires, Argentina', 'Multimedia design since 2015'],
    publicidad: {
      aria: 'Advertising',
      kicker: 'Advertising',
      titulo: 'Brands that support us',
      cta: 'Advertise your brand here',
      ejemplo: 'Space available for your brand',
      abre: 'opens in a new tab',
      mensaje: 'Hi, I’m interested in advertising my brand on the aironstudio.com.ar banner. Could you send me more information?',
    },
    heroLead: 'Branding, graphic design, web design, management systems, music artwork, motion, street art and analog photography.',
    verProyectos: 'Explore our areas →', hablemos: 'Contact', disciplinasAria: 'Disciplines',
    areasKicker: 'Explore our work', areasTitulo: 'Areas', verTodos: 'See all areas →', proyectoUno: 'project',
    serviciosKicker: 'Services', queHacemos: 'What we do', ctaInicio: 'Have a project in mind?', escribinos: 'Get in touch →',
    numerosTitulo: 'The studio in numbers',
    numeros: ['Years as a studio', 'Projects in the portfolio', 'Brand identities', 'Clients', 'Our largest mural', 'Creative disciplines'],
    portafolio: 'Explore our work', proyectos: 'Work', todos: 'All', filtrarAria: 'Filter by category', proyectosCont: 'projects', sinProyectos: 'We are preparing the projects in this category.', sinProyectosCta: 'Tell us what you need →',
    listadoLead: 'Integrated design, branding, social media, vehicle wraps, flyers, music artwork, motion, web design, murals, photography and illustration. Each project sits in its main area.',
    listadoDesc: 'AIRON Design portfolio: integrated design for companies, branding, social media, vehicle wraps, flyers, music artwork, motion, web design, murals, photography and illustration.',
    portadaDe: (t) => `Cover of the project ${t}`, imagenDe: (t, k, n) => `${t} — image ${k} of ${n}`, ampliar: 'Enlarge', muro: { titulo: 'Brand wall', texto: 'Logos designed for artists, shops, companies and institutions. Filter by industry and tap any brand to see it large.', todas: 'All', marcas: 'brands', rubros: 'industries', verCaso: 'View case', filtrar: 'Filter brands by industry' },
    videoDe: (t) => `Video of the project ${t}`, videoPausar: 'Pause video', videoSeguir: 'Play video',volver: '← All work', fichaAria: 'Project details', imagenesAria: 'Project images',
    ctaSinBehance: 'Is your brand next?', botonSinBehance: 'Get your brand →', ctaProyectoGeneral: 'Got a project in mind?', botonProyecto: 'Get a quote →', otros: 'More projects', anterior: '← Previous', siguiente: 'Next →',
    proyectoDe: 'A project by AIRON Design.',
    descProyecto: (cats) => `${cats} by AIRON Design, a multimedia design studio based in Buenos Aires.`,
    visor: { aria: 'Image viewer', cerrar: 'Close', ant: 'Previous image', sig: 'Next image' },
    estudioTitulo: 'About us', elEstudio: 'About us · AIRON Design', estudioH1: 'Design with an all-round vision',
    estudioDesc: 'AIRON Design, the studio of AIRON Group, was founded in 2015 in Buenos Aires. It is led by Matías González, with designers, developers and muralists.',
    cargoEstudio: 'Founder and studio director',
    equipoKicker: 'Team',
    equipoTitulo: 'A team for every project',
    equipoTexto: 'AIRON Design brings together professionals from different disciplines. We build the right team for what each brand needs, and Matías González leads the project from start to finish: he is your direct contact at every stage.',
    equipo: [
      ['Creative direction', 'Matías González, founder of the studio. He defines the concept, leads the team and makes sure every piece meets its goal.'],
      ['Graphic and brand design', 'Identities, logos, brand guidelines, packaging and graphic pieces.'],
      ['Illustration', 'Tags and digital graffiti, characters, editorial and social media illustrations, and mural sketches.'],
      ['Murals and street art', 'Artists who paint façades, interiors and shutters, at any scale.'],
      ['Web development', 'Developers who build fast, secure and easy-to-maintain websites.'],
      ['UX/UI design', 'Clear interfaces for websites and apps, designed for the people who use them.'],
      ['Community management', 'Content planning, social media management and communication with your community.'],
      ['Motion and video', 'Animation, editing and audiovisual pieces for social media, TV and events.'],
      ['Photography', 'Product, portrait and analog photography for brands and artists.'],
      ['Copywriting and content', 'Copy for websites, social media and campaigns, in each brand’s voice.'],
      ['Print production', 'We coordinate printing, vinyl and signage so everything turns out just like on screen.'],
    ],
    estudioTextos: [
      `AIRON Design is the multimedia design studio of AIRON Group. It was founded in ${FUNDACION} as AIRON Studio, is based in Buenos Aires and is led by Matías González, a Visual Communication Designer graduated from the National University of La Plata.`,
      'We develop projects that combine strategy, design and communication, creating identities and visual experiences that connect brands with their audiences.',
      'We work where branding, graphic design, web design, digital communication, street art and analog photography meet, with an all-round, contemporary and experimental approach.',
    ],
    retrato: 'Portrait of Matías González, founder of AIRON Design', cargo: 'Visual Communication Designer', formacionAria: 'Faculty of Arts, National University of La Plata',
    disciplinas: 'Disciplines', marcasTitulo: 'Brands and media we have worked with', ctaEstudio: "Let's work together",
    procesoKicker: 'Method', procesoTitulo: 'How we work',
    proceso: [
      ['Brief', 'We listen: goals, audience, timeline and budget. Everything starts with a good question.'],
      ['Concept', 'We research and define the idea and the visual direction of the project.'],
      ['Design', 'We develop, refine with your feedback and polish every detail.'],
      ['Delivery', 'Final files ready to use, and support during implementation.'],
    ],
    clientesKicker: 'They trusted us', verCursor: 'View',
    destacadosKicker: 'Selected work', destacadosTitulo: 'Featured projects', verTodosProyectos: 'See all our work →',
    introKicker: 'The studio',
    introTitulo: 'One studio, every piece of your brand',
    introTexto: [
      `Since ${FUNDACION} we have designed identities, graphic pieces, social media, websites, vehicle wraps, motion and murals. Not as separate services: we think about the whole communication and take it to every medium.`,
      'The studio is led by Matías González, a Visual Communication Designer (UNLP). Each project brings in the right team of specialists, with a single point of contact from start to finish.',
    ],
    introLink: 'Meet the studio →',
    clientesHomeTitulo: 'Brands we have worked with', verClientesHome: 'See all clients →',
    comoKicker: 'How we work', comoTitulo: 'From brief to delivery', comoTexto: 'A clear process, with your feedback at every stage. Tell us what you need and we’ll propose the way forward.',
    marcasClientes: 'Clients we have worked with',
    disciplinasFicha: 'Disciplines', relacionados: 'Related projects',
    clientePag: {
      kicker: 'Client', trabajosTitulo: 'Work', areasTitulo: 'Areas involved', volver: '← All clients',
      desc: (n, r, a) => `${n}${r ? ` (${r})` : ''}: ${a} work by AIRON Design, a multimedia design studio.`,
      resumen: (n, a) => `${n} ${n === 1 ? 'project' : 'projects'} across ${a} ${a === 1 ? 'area' : 'areas'}`,
      otros: 'Other clients', cta: 'Want your brand to be next?',
    },
    contactoTitulo: 'Contact', contactoKicker: 'Tell us your idea', contactoH1: 'Contact.',
    contactoLead: "A brand, graphic pieces, a website, motion, a mural or whatever you have in mind: write to us and we'll get back to you shortly.",
    contactoDesc: 'Tell us about your project: a brand, graphic pieces, a website, motion, a mural or whatever you have in mind.',
    contactoIntro: ['Got a project or a question?', 'Pick the area and write to us.'],
    areasAria: 'Contact areas',
    form: { nombre: 'Name', correo: 'Your email', area: 'Area', mensaje: 'Message', enviar: 'Send', enviando: 'Sending…', noCompletar: 'Do not fill in this field', otrasVias: 'You can also find us on' },
    pasosTitulo: 'What happens next',
    pasos: [
      ['We read your message', 'We reply by email shortly, with questions if needed.'],
      ['We talk about the project', 'We define goals, audience, timeline and budget.'],
      ['We send you a proposal', 'A written, no-obligation quote before we start.'],
    ],
    privacidad: 'Your details are only used to reply to you.',
    gracias: { titulo: 'Message sent', h1: 'Thank you!', texto: "We received your message. We'll get back to you shortly." },
    volverInicio: 'Back to home',
    categorias: { integral: 'Integrated design', logos: 'Logo design', branding: 'Brand identity', redes: 'Social media', ploteo: 'Vehicle wraps', flyers: 'Flyers', musical: 'Music artwork', motion: 'Motion & video', web: 'Web design', urbano: 'Murals', foto: 'Photography', ilustracion: 'Illustration' },
    servicios: [
      ['integral', 'Integrated design', 'A company’s whole communication: identity, stationery, vehicles and social media.'],
      ['logos', 'Logo design', 'Logotypes and icons for brands in every industry.'],
      ['branding', 'Brand identity', 'Visual systems, stationery and brand manuals.'],
      ['redes', 'Social media', 'Content, templates, campaigns and banners for social media.'],
      ['ploteo', 'Vehicle wraps', 'Wrap design for company fleets and vehicles.'],
      ['flyers', 'Flyers', 'Flyers for parties, events, shows and releases.'],
      ['web', 'Web design', 'Custom websites: fast, secure and mobile-first.'],
      ['web', 'Management systems', 'Custom platforms to manage clients, bookings, stock and sales.'],
      ['musical', 'Music artwork', 'Album art, banners and Spotify covers.'],
      ['motion', 'Motion graphics', 'Animation for TV and social media.'],
      ['urbano', 'Street art', 'Murals and graffiti that transform spaces.'],
      ['foto', 'Analog photography', 'Film photography with an author’s eye.'],
      ['ilustracion', 'Illustration', 'Tags and digital graffiti for logos, covers, flyers, merch and social media.'],
    ],
  },
};
const CAT_IDS = Object.keys(TXT.es.categorias);

// ---------- datos de proyectos por idioma ----------
const BASE = JSON.parse(readFileSync('src/data/proyectos.json', 'utf8'));
// Áreas que ya tienen trabajos: un área nueva sin trabajos no se linkea ni aparece en los filtros hasta que se cargue el primero
const CON_TRABAJOS = new Set(BASE.flatMap((p) => p.categorias));
const EN = JSON.parse(readFileSync('src/data/proyectos.en.json', 'utf8'));
// Valores del Tarifario Mural (se actualizan en este archivo)
const TARIFARIO = JSON.parse(readFileSync('src/data/tarifario-murales.json', 'utf8'));
const PUBLICIDAD = JSON.parse(readFileSync('src/data/publicidad.json', 'utf8'));
const LOGOS = JSON.parse(readFileSync('src/data/logos.json', 'utf8'));
// Muros con filtro: "muroLogos": true usa logos.json; "muro": "portadas" usa src/data/portadas.json
const MUROS = { logos: LOGOS, portadas: JSON.parse(readFileSync('src/data/portadas.json', 'utf8')), flyers: JSON.parse(readFileSync('src/data/flyers.json', 'utf8')) };
// En los casos con muro, "{n}" en los textos se reemplaza por la cantidad real de piezas (así nunca queda desactualizado)
for (const p of BASE) {
  const n = p.muroLogos ? LOGOS.logos.length : p.muro ? MUROS[p.muro]?.logos.length : null;
  if (n == null) continue;
  const conN = (o) => JSON.parse(JSON.stringify(o).replaceAll('{n}', n));
  Object.assign(p, conN(p));
  if (EN[p.slug]) EN[p.slug] = conN(EN[p.slug]);
}
// Clientes (página /clientes/): qué casos tiene cada uno. Un caso puede ser de varios clientes.
const CLIENTES = JSON.parse(readFileSync('src/data/clientes.json', 'utf8'));
// En toda la web los clientes van en orden alfabético
CLIENTES.clientes.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
for (const c of CLIENTES.clientes) for (const s of c.casos) if (!BASE.some((p) => p.slug === s)) throw new Error(`clientes.json: "${c.id}" tiene un caso que no existe: ${s}`);
const clientesDe = (slug) => CLIENTES.clientes.filter((c) => c.casos.includes(slug));
// Marcas que confían en el estudio (src/data/confian.json): el carrusel de AIRON Design y el número de clientes salen de acá
const CONFIAN = JSON.parse(readFileSync('src/data/confian.json', 'utf8')).marcas;
// Tarifario de diseño (Cámara de Diseñadores de Rafaela, adaptado con permiso)
const TARIFARIO_DISENO = JSON.parse(readFileSync('src/data/tarifario-diseno.json', 'utf8'));

function proyectosEn(l) {
  if (l === 'es') return BASE;
  return BASE.map((p) => {
    const o = EN[p.slug] || {};
    const galerias = (p.galerias || []).map((g, i) => {
      const t = (o.galerias || [])[i] || {};
      return {
        ...g,
        titulo: t.titulo ?? g.titulo,
        texto: t.texto ?? g.texto,
        nota: t.nota ?? g.nota,
        imagenes: (g.imagenes || []).map((im, k) => ({ ...im, alt: (t.alts || [])[k] ?? im.alt })),
      };
    });
    return {
      ...p,
      titulo: o.titulo ?? p.titulo,
      subtitulo: o.subtitulo ?? p.subtitulo,
      estetica: o.estetica ?? p.estetica,
      lugar: o.lugar ?? p.lugar,
      cta: o.cta ?? p.cta,
      ficha: o.ficha ?? p.ficha,
      bloques: o.bloques ?? p.bloques,
      galerias,
      escenas: p.escenas && { ...p.escenas, ...(o.escenas || {}), items: p.escenas.items.map((e, k) => ({ ...e, ...((o.escenas?.items || [])[k] || {}) })) },
      videoLoop: p.videoLoop && {
        ...p.videoLoop,
        titulo: o.videoLoop?.titulo ?? p.videoLoop.titulo,
        alt: o.videoLoop?.alt ?? p.videoLoop.alt,
        etapas: p.videoLoop.etapas.map(([t, s], k) => [(o.videoLoop?.etapas || [])[k] ?? t, s]),
      },
    };
  });
}

// ---------- utilidades ----------
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (i) => String(i + 1).padStart(2, '0');
const absoluta = (u) => (u && u.startsWith('/') ? SITIO.url + u : u);
const recortar = (t, n = 155) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)) + '…');
const anchos = (t) => Object.keys(t).filter((k) => /^\d+$/.test(k)).map(Number).sort((a, b) => a - b);
const paraVisor = (t) => t[anchos(t).filter((w) => w <= 1920).at(-1) ?? anchos(t)[0]];

function img(tamanos, { alt, sizes, clase = '', eager = false, dims }) {
  const ws = anchos(tamanos);
  const srcset = ws.map((w) => `${esc(tamanos[w])} ${w}w`).join(', ');
  const base = tamanos[ws.find((w) => w >= 1200) ?? ws.at(-1)];
  const carga = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const medidas = dims ? ` width="${dims[0]}" height="${dims[1]}"` : '';
  const cls = clase ? ` class="${clase}"` : '';
  return `<img${cls} src="${esc(base)}" srcset="${srcset}" sizes="${sizes}" alt="${esc(alt)}"${medidas} ${carga} decoding="async">`;
}

// Portada del proyecto. Con "portadaPagina" ({ ancha: 16:9, movil: 4:5 }) cada pantalla usa
// una versión armada para ese formato y no se recorta; si no, se usa la portada común.
function portadaPagina(p, T) {
  const alt = T.portadaDe(p.titulo);
  const base = img(p.portada, { alt, sizes: '(min-width: 1584px) 1440px, 100vw', eager: true, dims: [1280, 1001] });
  const v = p.portadaPagina;
  if (!v) return base;
  const set = (t) => anchos(t).map((w) => `${esc(t[w])} ${w}w`).join(', ');
  return `<picture><source media="(max-width: 699px)" srcset="${set(v.movil)}" sizes="100vw"><source srcset="${set(v.ancha)}" sizes="(min-width: 1584px) 1440px, 100vw">${base}</picture>`;
}

// Los títulos grandes con tilde (ÁREAS, ZÓCALO) llevan más aire arriba para que la tilde no toque el rótulo
const conTilde = (h) => h.replace(/<h1 class="(page-title|proyecto-title|hero-title)([^"]*)"([^>]*)>([\s\S]*?)<\/h1>/g, (m, c, r, at, txt) =>
  /[ÁÉÍÓÚÑáéíóúñ]/.test(txt.replace(/<[^>]+>/g, '')) ? `<h1 class="${c}${r} con-tilde"${at}>${txt}</h1>` : m);

// Logo en línea: las letras toman el color del texto y la estrella usa el color de acento.
// AIRON Group (2026-12-19): el grupo reúne cinco marcas y el estudio pasa a ser AIRON Design. Datos en src/data/grupo.json
const GRUPO = JSON.parse(readFileSync('src/data/grupo.json', 'utf8'));
const leerLogo = (archivo) => readFileSync(`src/static/img/${archivo}.svg`, 'utf8')
  .replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true" focusable="false"')
  .replace(/ xmlns="[^"]+"/, '')
  .replace(/\n/g, '');
const LOGO_SVG = leerLogo('logo-airon-group');
const LOGO_DESIGN = leerLogo('logo-airon-design');
const logo = (clase, svg = LOGO_SVG) => svg.replace('<svg', `<svg class="logo-svg ${clase}"`);

const ICONOS_MENU =
  '<svg class="i-abrir" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="3" y1="7" x2="17" y2="7"/><line x1="3" y1="13" x2="17" y2="13"/></svg>' +
  '<svg class="i-cerrar" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="5" y1="5" x2="15" y2="15"/><line x1="15" y1="5" x2="5" y2="15"/></svg>';

// Luna (se ve en modo claro) y sol (se ve en modo oscuro)
const ICONOS_TEMA =
  '<svg class="i-luna" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg>' +
  '<svg class="i-sol" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4"/></svg>';

function redes() {
  return `<a href="${SITIO.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
      <a href="${SITIO.instagram}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>`;
}

const organizacion = (l) => ({
  '@type': 'Organization',
  '@id': `${SITIO.url}/#estudio`,
  name: 'AIRON Design',
  alternateName: 'AIRON Studio', // el nombre hasta diciembre de 2026: ayuda a que lo sigan encontrando
  parentOrganization: { '@id': `${SITIO.url}/#grupo` },
  url: `${SITIO.url}${RUTAS[l].design}`,
  description: TXT[l].descripcion,
  foundingDate: String(FUNDACION),
  logo: `${SITIO.url}/img/logo-airon-design.svg`,
  founder: { '@type': 'Person', name: 'Matías González', jobTitle: TXT[l].cargo, image: `${SITIO.url}/img/foto-perfil-1080.webp` },
  address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
  sameAs: [SITIO.linkedin, SITIO.instagram],
});

// Cada marca lleva a su web; AIRON Design, a su sección dentro de esta (RUTAS.design)
const afueraMarca = (m) => m.url.startsWith('http');
const urlMarca = (l, m) => (afueraMarca(m) ? m.url : RUTAS[l][m.url]);
const targetMarca = (m) => (afueraMarca(m) ? ' target="_blank" rel="noopener"' : '');

// AIRON Group para los buscadores: el grupo y sus marcas (nombre comercial, no una sociedad)
const organizacionGrupo = (l) => ({
  '@type': 'Organization',
  '@id': `${SITIO.url}/#grupo`,
  name: 'AIRON Group',
  url: `${SITIO.url}${RUTAS[l].inicio}`,
  description: GRUPO.textos[l].descripcion,
  slogan: GRUPO.textos[l].fundamento.titulo,
  logo: `${SITIO.url}/img/logo-airon-group.svg`,
  address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
  brand: GRUPO.marcas.map((m) => ({ '@type': 'Brand', name: m.nombre, description: m.bajada[l], url: absoluta(urlMarca(l, m)) })),
});

// Archivos con "huella" en el nombre: el navegador los guarda y solo los vuelve a bajar si cambian.
const ASSETS = {};

// ---------- estructura común de cada página ----------
function pagina(l, { clave, slug, titulo, descripcion, activo = '', imagen, datos, cuerpo, publicidadEnPie = true }) {
  const T = TXT[l];
  const R = RUTAS[l];
  // Murales no está en el menú: desde esa página se marca Trabajos
  const marcado = activo === 'murales' ? 'proyectos' : activo;
  const actual = (id) => (marcado === id ? ' aria-current="page"' : '');
  // Todo lo del estudio vive adentro de AIRON Design (pedido del usuario 2026-12-19): esas páginas llevan su barra,
  // su firma y su imagen para compartir. El resto (inicio, Contacto de las marcas, Legales) es de AIRON Group.
  // El botón Contacto lleva al de AIRON Design en sus páginas y, en las del grupo, a elegir la marca (pedido del usuario 2026-12-19)
  const enDesign = ['design', 'proyectos', 'murales', 'tarifario', 'estudio', 'contactoDesign'].includes(activo);
  const firma = enDesign ? 'AIRON Design' : 'AIRON Group';
  const idContacto = enDesign ? 'contactoDesign' : 'contacto';
  const tituloCompleto = titulo ? `${titulo} — ${firma}` : `${firma} — ${enDesign ? T.lema : GRUPO.textos[l].lema}`;
  imagen = imagen || `/img/og/${enDesign ? 'design' : 'grupo'}-${l}.jpg`;
  const enlacesDesign = [['proyectos', R.proyectos, T.nav.proyectos], ['estudio', R.estudio, T.nav.estudio], ['tarifario', R.tarifarios, T.tarifarios.nav]]
    .map(([id, href, nombre]) => `<a class="subnav-link${id === 'tarifario' ? ' subnav-link--herramientas' : ''}" href="${href}"${actual(id)}>${nombre}</a>`)
    .join('');
  // Menú: las cinco marcas, en el orden de grupo.json. Las cuatro con web propia abren su sitio; AIRON Design
  // despliega lo suyo (en computadora al pasar el mouse; en el celular, siempre a la vista debajo del nombre)
  const menuMarcas = GRUPO.marcas.map((m) => afueraMarca(m)
    ? `<a class="nav-link" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.nombre)}</a>`
    : `<a class="nav-link" href="${R.design}"${clave === 'design' ? ' aria-current="page"' : enDesign ? ' aria-current="true"' : ''}>${esc(m.nombre)}</a>`)
    .join('\n        ');
  const url = SITIO.url + rutaDe(l, clave, slug);
  const alternas = IDIOMAS.map((x) => `<link rel="alternate" hreflang="${TXT[x].htmlLang}" href="${SITIO.url}${rutaDe(x, clave, slug)}">`).join('\n  ');
  const selector = IDIOMAS.map(
    (x) =>
      `<a href="${rutaDe(x, clave, slug)}" hreflang="${TXT[x].htmlLang}" lang="${TXT[x].htmlLang}" title="${TXT[x].nombreIdioma}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`
  ).join('<span aria-hidden="true">/</span>');
  imagen = absoluta(imagen);
  descripcion = descripcion || GRUPO.textos[l].descripcion;
  const jsonld = datos ? `\n  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...datos })}</script>` : '';
  return `<!doctype html>
<html lang="${T.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(tituloCompleto)}</title>
  <meta name="description" content="${esc(descripcion)}">
  <link rel="canonical" href="${url}">
  ${alternas}
  <link rel="alternate" hreflang="x-default" href="${SITIO.url}${rutaDe('es', clave, slug)}">
  <meta name="theme-color" content="#F2F0EB">
  <meta name="color-scheme" content="light dark">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${T.ogLocale}">
  <meta property="og:site_name" content="AIRON Group">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(tituloCompleto)}">
  <meta property="og:description" content="${esc(descripcion)}">
  <meta property="og:image" content="${esc(imagen)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(tituloCompleto)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/fonts/anton-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/instrumentsans-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${ASSETS.css}">
  <script src="${ASSETS.tema}"></script>
  <script src="${ASSETS.vt}"></script>
  <script src="${ASSETS.js}" defer></script>${jsonld}
</head>
<body>
  <a class="skip" href="#contenido">${T.saltar}</a>
  <header class="site-header">
    <div class="wrap header-in">
      <a class="logo" href="${R.inicio}" aria-label="${T.inicioAria}">${logo('logo-header')}</a>
      <nav id="menu" class="nav" aria-label="${T.navPrincipal}">
        <a class="nav-link only-menu" href="${R.inicio}"${actual('inicio')}>${T.nav.inicio}</a>
        ${menuMarcas}
        <a class="nav-link nav-cta" href="${R[idContacto]}"${actual(idContacto)}>${T.nav.contacto}</a>
        <div class="nav-redes only-menu">${redes()}</div>
      </nav>
      <nav class="idioma mono" aria-label="${T.idiomaAria}">${selector}</nav>
      <button class="tema-btn" type="button" aria-label="${T.temaOscuro}" title="${T.temaOscuro}">${ICONOS_TEMA}</button>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="${T.abrirMenu}">${ICONOS_MENU}</button>
    </div>
  </header>${enDesign ? `
  <div class="subnav">
    <div class="wrap subnav-in">
      <a class="subnav-logo" href="${R.design}" aria-label="AIRON Design"${actual('design')}>${logo('logo-subnav', LOGO_DESIGN)}</a>
      <nav class="subnav-enlaces" aria-label="AIRON Design">${enlacesDesign}</nav>
    </div>
  </div>` : ''}
  <main id="contenido">
${cuerpo}
  </main>
${publicidadEnPie ? marquesinaPublicidad(l) : ''}
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <a class="footer-logo" href="${R.inicio}" aria-label="${T.inicioAria}">${logo('logo-footer')}</a>
        <nav class="footer-redes" aria-label="${T.redes}">${redes()}</nav>
      </div>
      <div class="footer-bottom mono">
        <span>© ${anio} AIRON Group · ${T.pie[0]}</span>
        <span class="footer-legal"><a href="${R.legales}"${actual('legales')}>${LEGALES[l].nav}</a><span aria-hidden="true">·</span><span>${enDesign ? T.pie[1] : esc(GRUPO.textos[l].lema)}</span></span>
      </div>
    </div>
  </footer>
</body>
</html>
`;
}

// ---------- piezas reutilizables ----------
// Proporción (ancho / alto) de un logo de src/static: viewBox en SVG, cabecera en PNG. null si no se puede leer.
function proporcionLogo(ruta) {
  try {
    const b = readFileSync(join('src/static', ruta));
    if (ruta.endsWith('.svg')) {
      const t = b.toString('utf8');
      const vb = t.match(/viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
      if (vb) return Number(vb[1]) / Number(vb[2]);
      const w = t.match(/<svg[^>]*\swidth=["']([\d.]+)/), h = t.match(/<svg[^>]*\sheight=["']([\d.]+)/);
      if (w && h) return Number(w[1]) / Number(h[1]);
    } else if (b.readUInt32BE(0) === 0x89504e47) return b.readUInt32BE(16) / b.readUInt32BE(20);
  } catch {}
  return null;
}

// Tamaño óptico: todos los logos ocupan una superficie parecida dentro de la tarjeta, sean cuadrados o muy anchos.
// La altura baja con la raíz de la proporción (un logo cuadrado usa casi todo el alto; uno largo, menos alto pero más ancho).
const PROPORCION_TARJETA = 2.25;
function estiloLogo(ruta) {
  const p = proporcionLogo(ruta);
  if (!p) return '';
  let alto = Math.min(100, 90 / Math.sqrt(p));
  let ancho = (p * alto) / PROPORCION_TARJETA;
  if (ancho > 100) { alto = (alto * 100) / ancho; ancho = 100; }
  return ` style="width:${ancho.toFixed(1)}%;height:${alto.toFixed(1)}%"`;
}

// Marquesina de publicidad: logos de sponsors con enlace directo (datos en src/data/publicidad.json).
// Cada sponsor tiene 'desde' y 'hasta': el navegador oculta los que todavía no empezaron o ya vencieron, el mismo día,
// aunque la web no se vuelva a publicar. Si no queda ninguno, aparecen los espacios de ejemplo que llevan a Contacto.
// Ubicación: arriba del pie en todas las páginas (también en el inicio, al final);
// en las herramientas, versión compacta debajo del título (ahí no se repite en el pie).
function marquesinaPublicidad(l, variante = '') {
  if (!PUBLICIDAD.activa) return '';
  const T = TXT[l];
  const A = T.publicidad;
  const hoyTexto = new Date().toISOString().slice(0, 10);
  const contactoPub = `${RUTAS[l].contactoDesign}?tipo=publicidad&mensaje=${encodeURIComponent(A.mensaje)}`;
  // Se suma una marca de origen al enlace, así cada sponsor ve en sus estadísticas las visitas que le llegan desde acá
  const conOrigen = (url) => {
    const u = new URL(url);
    if (!u.searchParams.has('utm_source')) {
      u.searchParams.set('utm_source', 'aironstudio.com.ar');
      u.searchParams.set('utm_medium', 'marquesina');
    }
    return u.toString();
  };
  const vigentes = PUBLICIDAD.anunciantes.filter((a) => a.url && a.logo && (!a.hasta || a.hasta >= hoyTexto));
  const marcas = vigentes.map((a) => ({ nombre: a.nombre, logo: a.logo, href: conOrigen(a.url), externo: true, desde: a.desde, hasta: a.hasta }));
  const ejemplos = PUBLICIDAD.ejemplos[l].map((logo) => ({ nombre: A.ejemplo, logo, href: contactoPub, externo: false }));
  const logo = (it, oculto) =>
    `<li${oculto ? ' class="eco" aria-hidden="true"' : ''}${it.desde ? ` data-desde="${esc(it.desde)}"` : ''}${it.hasta ? ` data-hasta="${esc(it.hasta)}"` : ''}><a class="anuncio${it.externo ? ' anuncio--marca' : ''}" href="${esc(it.href)}"${it.externo ? ' target="_blank" rel="sponsored noopener noreferrer"' : ''}${oculto ? ' tabindex="-1"' : ''} title="${esc(it.nombre)}${it.externo ? ` (${A.abre})` : ''}"><img src="${esc(it.logo)}" alt="${oculto ? '' : esc(it.nombre)}" width="200" height="80" loading="lazy" decoding="async"${it.externo ? estiloLogo(it.logo) : ''}></a></li>`;
  // Dos mitades iguales (la segunda es copia decorativa) para que la cinta gire sin cortes.
  // Se repiten los logos hasta llenar bien el ancho de una pantalla grande.
  const pista = (items, clase, oculta) => {
    const vueltas = Math.max(1, Math.ceil(8 / items.length));
    const mitad = (primera) => Array.from({ length: vueltas }, (_, v) => items.map((it) => logo(it, !primera || v > 0)).join('')).join('');
    return `<ul class="anuncios-pista anuncios-pista--${clase}"${oculta ? ' hidden' : ''}>${mitad(true)}${mitad(false)}</ul>`;
  };
  return `  <aside class="anuncios${variante ? ` anuncios--${variante}` : ''}" aria-label="${A.aria}">
    <div class="wrap anuncios-head">
      <span class="kicker mono anuncios-largo">${A.kicker} · ${A.titulo}</span>${variante === 'compacta' ? `<span class="kicker mono anuncios-corto">${A.kicker}</span>` : ''}
      <a class="link-arrow anuncios-cta" href="${esc(contactoPub)}">${A.cta} →</a>
    </div>
    <div class="anuncios-cinta">
      ${marcas.length ? pista(marcas, 'marcas', false) : ''}${pista(ejemplos, 'ejemplos', marcas.length > 0)}
    </div>
  </aside>`;
}

const nombreCat = (l, id) => TXT[l].categorias[id] ?? id;
const catsTexto = (l, p) => p.categorias.map((c) => nombreCat(l, c)).join(' / ');
// "Áreas" lleva a la sección Áreas del inicio (la lista de áreas), no a la grilla con todos los proyectos
const trabajosHome = (l) => RUTAS[l].proyectos;
// Va directo al carrusel del área con un ancla (antes era ?categoria=, que primero mostraba Trabajos arriba y después saltaba)
const enlaceCat = (l, cat) => `${RUTAS[l].proyectos}#area-${cat}`;
// Los servicios llevan a su categoría; arte urbano tiene su propia página
// Categoría del proyecto → tipo de proyecto en el formulario de Contacto
const TIPO_CONTACTO = { flyers: 'grafica', urbano: 'mural' };
const tipoContacto = (cat) => TIPO_CONTACTO[cat] || cat;
const enlaceServicio = (l, cat) => (cat === 'urbano' ? RUTAS[l].murales : enlaceCat(l, cat));
// Para mostrar bajo un trabajo: "GSP Seguridad", "GSP Seguridad · Trust Fund" o "Surcipres · AFFUM +4"
const nombresClientes = (slug) => {
  const cs = clientesDe(slug).map((c) => c.nombre);
  return cs.length > 2 ? `${cs.slice(0, 2).join(' · ')} +${cs.length - 2}` : cs.join(' · ');
};
// Áreas que reúne un cliente, en el orden de la web
const areasDeCliente = (proyectos, c) => CAT_IDS.filter((id) => proyectos.some((p) => c.casos.includes(p.slug) && p.categorias.includes(id)));

// Fila desplegable del inicio (un área o un cliente): al abrirla muestra sus trabajos para entrar directo
function despliegue(l, { id, nombre, cuenta, mini, trabajos, enlace, enlaceTexto, num: n, grupo }) {
  const items = trabajos
    .map((p) => `<li><a class="despliegue-item" href="${hrefP(l, p)}"${abreAfuera(p)} data-ver="t-${p.slug}">
              <span class="despliegue-mini">${img(p.portada, { alt: '', sizes: '96px', dims: [640, 501] })}</span>
              <span class="despliegue-texto"><span class="despliegue-titulo">${esc(p.titulo)}</span><span class="mono">${esc(p.sub)}</span></span>
              <span class="despliegue-flecha" aria-hidden="true">→</span>
            </a></li>`)
    .join('');
  return `<li><details class="despliegue reveal" name="${grupo}">
          <summary class="area" data-area="${id}">
            <span class="area-mini">${mini ? img(mini, { alt: '', sizes: '112px', dims: [640, 501] }) : ''}</span>
            <span class="area-num mono">${n}</span>
            <span class="area-nombre">${esc(nombre)}</span>
            <span class="area-cuenta mono">${cuenta}</span>
            <span class="area-flecha" aria-hidden="true"></span>
          </summary>
          <div class="despliegue-panel">
            <ul class="despliegue-lista">${items}</ul>
            <a class="link-arrow despliegue-todo" href="${enlace}">${enlaceTexto}</a>
          </div>
        </details></li>`;
}

// Imagen que aparece al pasar el mouse por una tarjeta.
// Por defecto es la primera de la galería; con "previa" en el proyecto se elige otra (1 = la primera).
const vistaPrevia = (p) => {
  const todas = [...p.galeria, ...(p.galerias || []).flatMap((g) => g.imagenes || [])];
  return todas[(p.previa || 1) - 1] || todas[0];
};

function tarjeta(l, p, i, { sizes, etiqueta }) {
  const previa = vistaPrevia(p);
  return `<a class="card reveal" href="${hrefP(l, p)}"${abreAfuera(p)} data-cats="${p.categorias.join(' ')}" data-cursor="${cursorP(l, p)}">
        <div class="card-img" data-vt="p-${p.slug}">${img(p.portada, { alt: TXT[l].portadaDe(p.titulo), sizes, dims: [640, 501] })}${
    previa ? img(previa, { alt: '', sizes, clase: 'card-previa' }) : ''
  }</div>
        <div class="card-meta">
          <div class="card-text">
            <span class="card-title">${esc(p.titulo)}</span>
            <span class="card-sub">${esc(p.subtitulo)}</span>
          </div>
          <span class="card-cat mono">${num(i)} · ${esc(etiqueta || catsTexto(l, p))}</span>
        </div>
      </a>`;
}

// ----- Carrusel por área (sobre un fondo pleno de color: ver "carrusel por área" en styles.css) -----
const CARR = {
  es: { verProyecto: 'Ver proyecto →', verWeb: 'Ver web ↗', saltar: 'Ir a un área', proyectos: (n) => `${n} ${n === 1 ? 'proyecto' : 'proyectos'}` },
  en: { verProyecto: 'View project →', verWeb: 'Visit site ↗', saltar: 'Jump to an area', proyectos: (n) => `${n} ${n === 1 ? 'project' : 'projects'}` },
};
// Una pieza del carrusel. href: a dónde lleva la imagen (visor si zoom, o el proyecto). boton: HTML opcional bajo el nombre.
// etiqueta: texto grande sobre la imagen (Áreas del inicio); detalle: una línea de descripción debajo del nombre
function piezaCarrusel({ n, imagen, href, zoom, afuera = '', aria, nombre, rubro, boton = '', grupo = '', fondo = '', etiqueta = '', detalle = '', tile = '' }) {
  return `<li class="carrusel-item"${grupo ? ` data-grupo="${grupo}"` : ''}${fondo ? ` data-fondo="${fondo}"` : ''}>
            <a class="carrusel-tile${zoom ? ' zoom' : ''}${etiqueta ? ' carrusel-tile--etiqueta' : ''}${tile ? ` ${tile}` : ''}" href="${esc(href)}"${afuera}${aria ? ` aria-label="${esc(aria)}"` : ''}><span class="carrusel-num mono">${String(n).padStart(2, '0')}</span>${imagen}${etiqueta ? `<span class="carrusel-etiqueta" aria-hidden="true">${esc(etiqueta)}</span>` : ''}</a>
            <div class="carrusel-info"><span class="carrusel-nombre">${esc(nombre)}</span><span class="carrusel-rubro mono">${esc(rubro)}</span>${boton}${detalle ? `<span class="carrusel-detalle">${esc(detalle)}</span>` : ''}</div>
          </li>`;
}
// El bloque entero. formato: '' (cuadrado), 'apaisado' (portadas de proyectos) o 'historia' (9:16)
// acciones: botones opcionales debajo del texto (el inicio los usa en el carrusel de arriba)
// texto puede ser una lista de párrafos (ya escapados)
// atajos: enlaces en fila debajo del texto (Áreas del inicio: todas las áreas a la vista); atajosAria: su nombre
function carruselHTML(l, { area, kicker, titulo, texto = '', acciones = '', piezas, total, filtros = '', filtrarAria = '', formato = '', id = '', extra = '', atajos = '', atajosAria = '', intro = '' }) {
  const T = TXT[l];
  return `<div class="carrusel${formato ? ` carrusel--${formato}` : ''}" data-area="${area}"${id ? ` id="${id}"` : ''} aria-roledescription="carrusel" aria-label="${esc(titulo || kicker)}">
          <div class="carrusel-head">
            <span class="carrusel-kicker mono">${kicker}</span>
            <span class="carrusel-contador mono" aria-live="polite"><b>01</b> / ${String(total).padStart(2, '0')}</span>
          </div>
          ${titulo ? `<h2 class="carrusel-titulo">${esc(titulo)}</h2>` : ''}
          ${[].concat(texto).filter(Boolean).map((t) => `<p class="carrusel-texto">${t}</p>`).join('')}
          ${acciones ? `<div class="btn-row carrusel-acciones">${acciones}</div>` : ''}
          ${intro}
          ${atajos ? `<nav class="carrusel-atajos" aria-label="${esc(atajosAria)}">${atajos}</nav>` : ''}
          ${filtros ? `<div class="muro-filtros carrusel-filtros" role="group" aria-label="${filtrarAria}">${filtros}</div>` : ''}
          <div class="carrusel-escena">
            <ul class="carrusel-pista">${piezas}</ul>
            <button type="button" class="carrusel-flecha carrusel-flecha--ant" aria-label="${T.visor.ant}">←</button>
            <button type="button" class="carrusel-flecha carrusel-flecha--sig" aria-label="${T.visor.sig}">→</button>
          </div>
          ${extra}
        </div>`;
}

// Muro interactivo de un caso (logos, portadas o flyers): carrusel con filtro por grupo, el título y los textos del caso.
// Se muestra directo en Trabajos y en el Inicio (sin página propia). id: el del carrusel (p. ej. "area-flyers" en Trabajos)
// Ordena alternando fondo claro y oscuro (si los ítems lo tienen); cuando un color se acaba, siguen los del otro
function intercalarFondos(lista) {
  if (!lista.some((x) => x.fondo)) return lista;
  const claros = lista.filter((x) => x.fondo === 'claro');
  const oscuros = lista.filter((x) => x.fondo !== 'claro');
  const [a, b] = lista[0].fondo === 'claro' ? [claros, oscuros] : [oscuros, claros];
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); }
  return out;
}
function muroCarrusel(l, p, { id = '', kicker = '' } = {}) {
  const T = TXT[l];
  const D = p.muroLogos ? MUROS.logos : MUROS[p.muro];
  if (!D) return '';
  const M = { ...T.muro, ...(D.textos ? D.textos[l] : { items: T.muro.marcas, grupos: T.muro.rubros }) };
  const conteo = (g) => D.logos.filter((x) => x.grupo === g).length;
  const grupos = Object.keys(D.grupos).filter(conteo);
  const pills = [`<button type="button" class="pill" data-grupo="todas" aria-pressed="true">${M.todas}<span class="mono">${D.logos.length}</span></button>`]
    .concat(grupos.map((g) => `<button type="button" class="pill" data-grupo="${g}" aria-pressed="false">${esc(D.grupos[g][l])}<span class="mono">${conteo(g)}</span></button>`))
    .join('');
  // Logos: van intercalados blanco / negro (pedido del usuario 2026-11-23), respetando el orden de logos.json dentro de cada color.
  // main.js repite el intercalado al filtrar por grupo.
  const piezas = intercalarFondos(D.logos)
    .map((x, i) => {
      const nombre = typeof x.nombre === 'string' ? x.nombre : x.nombre[l];
      const rubro = x.rubro[l];
      const alt = `${nombre} — ${rubro}`;
      const dims = D.formato === 'historia' ? 'width="1080" height="1920"' : 'width="1080" height="1080"';
      const boton = x.caso
        ? `<a class="carrusel-btn mono" href="${rutaDe(l, 'proyecto', x.caso)}">${M.verCaso} →</a>`
        : `<span class="carrusel-btn carrusel-btn--suave mono">${esc(D.grupos[x.grupo][l])}</span>`;
      return piezaCarrusel({
        n: i + 1, href: x.grande || x.archivo, zoom: true, aria: `${T.ampliar}: ${alt}`, nombre, rubro, boton, grupo: x.grupo, fondo: x.fondo,
        imagen: `<img src="${esc(x.archivo)}" alt="${esc(alt)}" ${dims} loading="lazy" decoding="async">`,
      });
    })
    .join('');
  // El texto es el del caso (sus párrafos); si no tiene, el del muro
  const parrafos = p.bloques.flatMap((b) => [b.destacado, ...(b.parrafos || [])]).filter(Boolean).map(esc);
  return `<div class="muro-logos" id="${anclaMuro(p)}">${carruselHTML(l, {
    area: p.categorias[0], id, kicker: kicker || `[★] / ${esc(nombreCat(l, p.categorias[0]))}`, titulo: p.titulo,
    texto: parrafos.length ? parrafos : M.texto, piezas, total: D.logos.length,
    filtros: pills, filtrarAria: M.filtrar, formato: D.formato === 'historia' ? 'historia' : '',
  })}</div>`;
}

// Visor de imágenes en grande (lo usan las fichas y las páginas con muros)
const visorHTML = (T) => `
  <dialog class="visor" aria-label="${T.visor.aria}">
    <button class="visor-btn visor-cerrar" type="button" aria-label="${T.visor.cerrar}">✕</button>
    <button class="visor-btn visor-ant" type="button" aria-label="${T.visor.ant}">←</button>
    <img class="visor-img" alt="">
    <button class="visor-btn visor-sig" type="button" aria-label="${T.visor.sig}">→</button>
    <span class="visor-contador mono" aria-live="polite"></span>
  </dialog>`;

function ctaBloque(l, titulo, href = RUTAS[l].contactoDesign, boton = TXT[l].escribinos, clase = '') {
  return `<section class="cta${clase ? ` ${clase}` : ''}">
    <div class="wrap cta-in">
      <h2 class="cta-title">${titulo}</h2>
      <a class="btn btn-dark btn-lg" href="${href}" data-magnetic>${boton}</a>
    </div>
  </section>`;
}

// Con { intro: true } (inicio) suma arriba la presentación breve del estudio, en el mismo bloque
function numeros(l, proyectos, { intro = false } = {}) {
  const T = TXT[l];
  // Solo datos reales. Si `valor` está vacío (null), no se muestra.
  const datos = [
    { valor: anio - FUNDACION },
    { valor: proyectos.length },
    { valor: LOGOS.logos.length }, // identidades de marca (el muro de logos, src/data/logos.json)
    { valor: CONFIAN.length }, // clientes: los mismos que se ven en «Quiénes confían en nosotros»
    { valor: 47, sufijo: ' m²' },
    { valor: T.servicios.length },
  ];
  const items = datos
    .map((n, i) => ({ ...n, texto: T.numeros[i] }))
    .filter((n) => n.valor !== null && n.valor !== undefined)
    .map(
      (n) => `<div class="numero reveal"><span class="numero-valor"><span data-contar="${n.valor}">${n.valor}</span>${n.sufijo || ''}</span><span class="mono">${n.texto}</span></div>`
    )
    .join('\n        ');
  const cabeza = intro
    ? `<div class="numeros-intro">
        <div>
          <span class="kicker mono">${T.introKicker}</span>
          <h2 class="h2" id="intro-t">${T.introTitulo}</h2>
        </div>
        <div class="numeros-intro-texto">
          <p>${T.introTexto[0]}</p>
          <a class="link-arrow" href="${RUTAS[l].estudio}">${T.introLink}</a>
        </div>
      </div>`
    : `<span class="kicker mono">${T.numerosTitulo}</span>`;
  const etiqueta = intro ? 'aria-labelledby="intro-t"' : `aria-label="${T.numerosTitulo}"`;
  return `<section class="numeros${intro ? ' numeros--intro' : ''}" ${etiqueta}>
    <div class="wrap">
      ${cabeza}
      <div class="numeros-grid">
        ${items}
      </div>
    </div>
  </section>`;
}

function proceso(l) {
  const T = TXT[l];
  const pasos = T.proceso
    .map(([t, d], i) => `<li class="paso reveal"><span class="paso-num">${num(i)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`)
    .join('\n        ');
  return `<section class="seccion seccion--borde">
    <div class="wrap">
      <span class="kicker mono">${T.procesoKicker}</span>
      <h2 class="h2">${T.procesoTitulo}</h2>
      <ol class="proceso">
        ${pasos}
      </ol>
    </div>
  </section>`;
}

// Muro de clientes: cada uno lleva a su página. Con logo se muestra el logo (sobre su fondo); si no, el nombre.
// Diseño web: vitrina con las webs publicadas. A la izquierda la lista; a la derecha una ventana de navegador
// que muestra un video real recorriendo la web elegida (/video/<slug>-recorrido-v2.mp4) y pasa sola a la siguiente.
// Sin JavaScript o con "reducir movimiento" queda la captura completa (/img/casos/<slug>-scroll.webp).
function disenoWeb(l, proyectos) {
  const W = TXT[l].webHome;
  const webs = proyectos.filter((p) => p.categorias.includes('web') && p.externo);
  if (!webs.length) return '';
  const dominio = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const lista = webs
    .map((p, i) => `<li><button class="vitrina-item${i === 0 ? ' activo' : ''}" type="button" data-i="${i}" aria-pressed="${i === 0}">
            <span class="vitrina-num mono">${num(i)}</span>
            <span class="vitrina-nombre">${esc(p.titulo)}</span>
            <span class="vitrina-sub">${esc(conGrupo(l, p))}</span>
            <span class="vitrina-barra" aria-hidden="true"></span>
          </button></li>`)
    .join('\n          ');
  const sitios = webs
    .map((p, i) => `<a class="vitrina-sitio${i === 0 ? ' activo' : ''}" href="${esc(p.externo)}" target="_blank" rel="noopener" data-i="${i}" data-url="${esc(dominio(p.externo))}" data-cursor="${cursorP(l, p)}"${i === 0 ? '' : ' tabindex="-1" aria-hidden="true"'}>
              <img src="/img/casos/${p.slug}-scroll.webp" alt="${esc(W.vistaDe(p.titulo))}" width="1100" height="3972" loading="lazy" decoding="async">
              <video muted playsinline preload="none" data-src="/video/${p.slug}-recorrido-v2.mp4" aria-hidden="true"></video>
            </a>`)
    .join('\n            ');
  return `<section class="seccion web-home" id="diseno-web" aria-labelledby="diseno-web-t">
    <div class="wrap">
      <div class="web-home-head">
        <div>
          <span class="kicker mono">${W.kicker}</span>
          <h2 class="web-home-titulo" id="diseno-web-t">${W.titulo}</h2>
        </div>
        <div class="web-home-texto">
          <p class="lead">${W.lead}</p>
          <div class="btn-row">
            <a class="btn btn-accent btn-lg" href="${RUTAS[l].contactoDesign}?tipo=web" data-magnetic>${W.cta}</a>
            <a class="btn btn-outline-claro btn-lg" href="${enlaceServicio(l, 'web')}">${W.verTodas}</a>
          </div>
        </div>
      </div>
      <ul class="web-home-puntos mono">${W.puntos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="vitrina" data-vitrina>
        <div class="vitrina-col">
          <span class="kicker mono vitrina-cuenta">${W.publicadas} · ${webs.length}</span>
          <ol class="vitrina-lista" aria-label="${W.elegir}">
          ${lista}
          </ol>
        </div>
        <div class="vitrina-pantalla">
          <div class="vitrina-barra-nav" aria-hidden="true">
            <span class="vitrina-puntos"><i></i><i></i><i></i></span>
            <span class="vitrina-url mono">${esc(dominio(webs[0].externo))}</span>
            <span class="vitrina-visitar mono">${W.visitar} ↗</span>
          </div>
          <div class="vitrina-vista">
            ${sitios}
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

// ---------- páginas ----------
// Inicio: solo el grupo (pedido del usuario 2026-12-19). Lo del estudio está en design()
function inicio(l) {
  const T = TXT[l];
  const R = RUTAS[l];
  const G = GRUPO.textos[l];
  // La cinta de la portada muestra las cinco marcas del grupo
  const tira = [...GRUPO.marcas, ...GRUPO.marcas, ...GRUPO.marcas, ...GRUPO.marcas]
    .map((m) => `<span class="cinta-marca cinta-marca--${m.id}"><img src="${esc(m.logo)}" alt=""${m.blanco ? ' class="en-blanco"' : ''} decoding="async"></span>`).join('');
  const fondoPortada = `<div class="portada-cinta portada-cinta--grupo">${tira}</div>`;
  // El grupo: un carrusel con una portada por marca, cada una con su propia imagen y su logo
  const destinoM = (m) => m.url.replace(/^https?:\/\/|\/$/g, '');
  const portadaMarca = (m, i) => `<span class="marca-portada marca-portada--${m.id}" aria-hidden="true">
              ${m.fondo ? `<img class="marca-portada-fondo" src="${esc(m.fondo)}" alt="">` : ''}${m.simbolo ? `<img class="marca-portada-simbolo en-blanco" src="${esc(m.simbolo)}" alt="">` : ''}
              <span class="marca-portada-top mono"><span>${esc(m.area[l])}</span><span>${G.marca} ${String(i + 1).padStart(2, '0')} / ${String(GRUPO.marcas.length).padStart(2, '0')}</span></span>
              <span class="marca-portada-logo"><img src="${esc(m.logo)}" alt=""${m.blanco ? ' class="en-blanco"' : ''}></span>
              <span class="marca-portada-pie"><span class="marca-portada-bajada">${esc(m.bajada[l])}</span><span class="marca-portada-ver mono">${afueraMarca(m) ? `${esc(destinoM(m))} ↗` : G.verTrabajos}</span></span>
            </span>`;
  const piezasGrupo = GRUPO.marcas
    .map((m, i) => piezaCarrusel({
      n: i + 1, href: urlMarca(l, m), afuera: targetMarca(m), nombre: m.nombre, rubro: m.area[l], aria: `${m.nombre}: ${m.bajada[l]}`,
      imagen: portadaMarca(m, i), tile: 'carrusel-tile--marca',
    }))
    .join('');
  // Fundamento: por qué existe el grupo, en corto. Va entre el título y el carrusel
  const fundamento = `<div class="fundamento">
            <p class="fundamento-titulo">${esc(G.fundamento.titulo)}</p>
            <div class="fundamento-texto">${G.fundamento.texto.map((x) => `<p>${esc(x)}</p>`).join('')}</div>
          </div>`;
  return pagina(l, {
    clave: 'inicio',
    activo: 'inicio',
    datos: { '@graph': [organizacionGrupo(l), organizacion(l), { '@type': 'WebSite', name: 'AIRON Group', alternateName: 'AIRON Studio', url: `${SITIO.url}${R.inicio}`, inLanguage: T.htmlLang, publisher: { '@id': `${SITIO.url}/#grupo` } }] },
    cuerpo: `
  <section class="portada-inicio">
    <div class="portada-fondo" aria-hidden="true">${fondoPortada}</div>
    <div class="foco" aria-hidden="true"></div>
    <span class="portada-esquina portada-esquina--1" aria-hidden="true"></span><span class="portada-esquina portada-esquina--2" aria-hidden="true"></span><span class="portada-esquina portada-esquina--3" aria-hidden="true"></span><span class="portada-esquina portada-esquina--4" aria-hidden="true"></span>
    <div class="wrap portada-in">
      <div class="portada-kicker mono"><span>${G.kickers[0]}</span><span>${G.kickers[1]}</span></div>
      <h1 class="portada-logo"><span class="oculto">AIRON Group — ${esc(G.lema)}</span>${logo('logo-portada')}</h1>
      <div class="portada-pie">
        <p class="portada-lema">${esc(G.lema)}</p>
        <p class="portada-sub">${esc(G.bajada).replace(/: (.+)$/, (_, marcas) => `: <span class="portada-marcas">${marcas.replace('AIRON Design', 'AIRON&nbsp;Design')}</span>`)}</p>
        <div class="btn-row portada-botones">
          <a class="btn btn-accent btn-lg" href="#grupo" data-magnetic>${G.verGrupo}</a>
          <a class="btn btn-outline-claro btn-lg" href="${R.contacto}" data-magnetic>${T.hablemos}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="inicio-carrusel inicio-grupo" id="grupo">
    <div class="wrap">
      ${carruselHTML(l, {
        area: 'grupo', formato: 'apaisado', piezas: piezasGrupo, total: GRUPO.marcas.length,
        kicker: `[★] / ${G.kicker}`, titulo: G.titulo, intro: fundamento,
      })}
    </div>
  </section>

  ${ctaBloque(l, T.ctaInicio, R.contacto, undefined, 'cta--crema')}
`,
  });
}

// AIRON Design: la portada del estudio y todo lo que hasta 2026-12-19 estaba en el inicio de AIRON Studio
function design(l, proyectos) {
  const T = TXT[l];
  const R = RUTAS[l];
  const C = T.cli;
  // Debajo de la portada va Áreas (desde 2026-11-21 sin "Trabajos destacados", pedido del usuario): un carrusel con una
  // pieza por área (el trabajo principal del área, sin repetir), el nombre del área grande sobre la imagen y su descripción,
  // más una fila con todas las áreas a la vista para ir directo.
  const delArea = (id) => proyectos.filter((p) => p.categorias.includes(id));
  const ids = CAT_IDS.filter((id) => delArea(id).length);
  const usados = new Set();
  const elegir = (lista) => {
    const p = lista.find((x) => !usados.has(x.slug)) || lista[0];
    usados.add(p.slug);
    return p;
  };
  const portadaAreas = ids.map((id) => ({ id, p: elegir(proyectos.filter((x) => x.categorias[0] === id).concat(delArea(id))), n: delArea(id).length }));
  const descArea = (id) => (T.servicios.find((x) => x[0] === id) || [])[2] || '';
  const hrefArea = (id) => (id === 'web' ? '#diseno-web' : enlaceServicio(l, id));
  const atajosAreas = portadaAreas
    .map(({ id, n }) => `<a class="pill" href="${hrefArea(id)}">${esc(nombreCat(l, id))}<span class="mono">${n}</span></a>`)
    .join('');
  // Portada (pedido del usuario 2026-12-19: que no sea igual a la del grupo, seria y profesional): el texto a la izquierda
  // sobre fondo claro y tres trabajos en una grilla fija a la derecha, cada uno con su cliente y su área. Las fotos no
  // repiten las de areas-portada.json, que se ven justo debajo. La primera va a lo ancho. [cliente, slug, área, foto, anchos]
  const fotosPortada = [
    ['GSP Seguridad', 'ploteo-vehicular', 'ploteo', '/img/p/ploteo-vehicular/g02', [640, 1200], [1200, 798]],
    ['AFFUM', 'affum', 'integral', '/img/proyectos/affum/frasco-5', [800, 1600], [1600, 1200]],
    ['Blend David', 'blend-david', 'urbano', '/img/proyectos/blend-david/noche-1', [800, 1600], [1600, 2133]],
  ].map(([cliente, slug, area, foto, ws, [w, h]], i) => `<a class="pe-foto pe-foto--${i + 1}" href="${hrefP(l, proyectos.find((p) => p.slug === slug), { local: true })}">
        <img src="${foto}-${ws[1]}.webp" srcset="${ws.map((x) => `${foto}-${x}.webp ${x}w`).join(', ')}" sizes="${i ? '(min-width: 1100px) 25vw, 50vw' : '(min-width: 1100px) 50vw, 100vw'}" width="${w}" height="${h}" alt=""${i ? '' : ' fetchpriority="high"'}>
        <span class="pe-dato"><b>${esc(cliente)}</b> ${esc(nombreCat(l, area))}</span>
      </a>`).join('\n      ');
  // Portada propia de cada área (pedido del usuario 2026-11-23): no repite la portada del trabajo, así al entrar a
  // Trabajos no se ve la misma imagen. Pleno rojo, el nombre del área enorme y tres fotos de sus trabajos teñidas de rojo.
  // Fotos chicas de la portada del área: nunca la portada del trabajo (trae la marca en grande, pedido del usuario).
  // Primero fotos de las galerías, después piezas de los muros; Web usa capturas del sitio; si no queda nada (Motion),
  // la parte de abajo de la portada, que es solo imagen. Cada una: [src, recortar abajo?]
  const chica = (t) => t[anchos(t).find((w) => w >= 600) ?? anchos(t).at(-1)];
  const FOTOS_AREA = JSON.parse(readFileSync('src/data/areas-portada.json', 'utf8'));
  const fotosArea = (id) => {
    // Elegidas a mano en src/data/areas-portada.json (pedido del usuario: nada repetido ni casi igual)
    if (FOTOS_AREA[id]) return FOTOS_AREA[id].map((src) => [src]);
    const fotos = [];
    for (const p of delArea(id)) {
      const lista = [...(p.galeria || []), ...(p.galerias || []).flatMap((g) => g.imagenes || [])].filter((t) => anchos(t).length);
      fotos.push(...lista.slice(0, 2).map((t) => [chica(t)]));
      const muro = p.muroLogos ? MUROS.logos : p.muro ? MUROS[p.muro] : null;
      if (muro) fotos.push(...muro.logos.slice(0, 3).map((x) => [x.archivo]));
    }
    if (id === 'web') fotos.push(...['inicio', 'proyectos', 'visor'].map((x) => [`/img/proyectos/web-airon/d-${x}-720.webp`]));
    // Motion: solo un recorte de la foto que hay en la parte de abajo de su portada (sin el título de la marca)
    if (!fotos.length) fotos.push(...delArea(id).slice(0, 1).map((p) => [chica(p.portada), true]));
    return fotos.slice(0, 3);
  };
  // Temas de cada área: van como botones en la portada (pedido del usuario 2026-11-23)
  const TEMAS = {
    es: { integral: ['Identidad', 'Papelería', 'Flota', 'Redes'], logos: ['Logotipos', 'Isotipos', 'Rediseño'], branding: ['Sistemas', 'Papelería', 'Manuales'], redes: ['Contenido', 'Plantillas', 'Campañas'], ploteo: ['Flotas', 'Vehículos', 'Utilitarios'], flyers: ['Fiestas', 'Eventos', 'Shows'], musical: ['Portadas', 'Playlists', 'Spotify'], motion: ['TV', 'Redes', 'Animación'], web: ['Sitios', 'Sistemas', 'Celular'], urbano: ['Murales', 'Graffiti', 'Interiores'], foto: ['Película', 'Analógica', 'Autor'], ilustracion: ['Tags', 'Graffiti digital', 'Merch'] },
    en: { integral: ['Identity', 'Stationery', 'Fleet', 'Social'], logos: ['Logotypes', 'Icons', 'Redesign'], branding: ['Systems', 'Stationery', 'Manuals'], redes: ['Content', 'Templates', 'Campaigns'], ploteo: ['Fleets', 'Vehicles', 'Vans'], flyers: ['Parties', 'Events', 'Shows'], musical: ['Covers', 'Playlists', 'Spotify'], motion: ['TV', 'Social', 'Animation'], web: ['Sites', 'Systems', 'Mobile'], urbano: ['Murals', 'Graffiti', 'Interiors'], foto: ['Film', 'Analog', 'Author'], ilustracion: ['Tags', 'Digital graffiti', 'Merch'] },
  };
  const portadaArea = (id, i) => `<span class="area-portada" aria-hidden="true">
              <span class="area-portada-top mono"><span>★ AIRON DESIGN</span><span>${l === 'es' ? 'ÁREA' : 'AREA'} ${String(i + 1).padStart(2, '0')} / ${String(ids.length).padStart(2, '0')}</span></span>
              <span class="area-portada-num">${String(i + 1).padStart(2, '0')}</span>
              <span class="area-portada-nombre">${esc(nombreCat(l, id))}</span>
              <span class="area-portada-bajada">${esc(descArea(id))}</span>
              <span class="area-portada-fotos">${fotosArea(id).map(([src, recorte]) => { const f = `<img src="${esc(src)}" alt="" ${i < 3 ? '' : 'loading="lazy" '}decoding="async">`; return recorte ? `<span class="area-portada-recorte">${f}</span>` : f; }).join('')}</span>
              <span class="area-portada-botones">${(TEMAS[l][id] || []).map((t) => `<span class="area-portada-tema">${esc(t)}</span>`).join('')}<span class="area-portada-ver">${l === 'es' ? 'Ver área' : 'See area'} →</span></span>
            </span>`;
  const piezasAreas = portadaAreas
    .map(({ id, n }, i) => {
      // Diseño web lleva a la vitrina de Diseño web, que está más abajo
      const href = hrefArea(id);
      return piezaCarrusel({
        n: i + 1, href, nombre: nombreCat(l, id), rubro: `${n} ${n === 1 ? T.proyectoUno : T.proyectosCont}`,
        imagen: portadaArea(id, i), tile: 'carrusel-tile--area',
        boton: `<a class="carrusel-btn mono" href="${href}">${id === 'urbano' ? C.verMurales : id === 'web' ? C.verWebs : C.verArea}</a>`,
      });
    })
    .join('');
  // Orden de la página (pedido del usuario 2026-12-19): quiénes confían, Diseño web (uno de los fuertes), Logos y después
  // Áreas y los otros muros. Plenos sin dos iguales seguidos (pedido del usuario 2026-11-23): negro, rojo, crema (logos),
  // negro (áreas), rojo (flyers), crema (portadas) y negro (números); los colores propios de esta página están en .inicio-muro
  const ordenMuros = ['logos', 'flyers', ...CAT_IDS.filter((id) => !['logos', 'flyers'].includes(id))];
  const murosInicio = ordenMuros.flatMap((id) => proyectos.filter((p) => esMuro(p) && p.categorias[0] === id));
  const muroInicio = (p) => `<section class="inicio-carrusel inicio-muro">
    <div class="wrap">
      ${muroCarrusel(l, p)}
    </div>
  </section>`;
  // Quiénes confían: dos filas de logos que corren en sentidos opuestos. Cada fila va dos veces para que el giro no se note
  const filaConfian = (lista, clase = '') => {
    const ul = (copia) => `<ul class="confian-grupo"${copia ? ' aria-hidden="true"' : ''}>${lista
      .map((x) => `<li class="confian-${x.fondo}${x.realce ? ` confian-realce-${x.realce}` : ''}"><img src="${esc(x.archivo)}" alt="${copia ? '' : esc(x.nombre)}" width="600" height="600"></li>`).join('')}</ul>`;
    return `<div class="confian-fila${clase}">${ul(false)}${ul(true)}</div>`;
  };
  const mitad = Math.floor(CONFIAN.length / 2);
  const pasos = T.proceso
    .map(([t, d], i) => `<li class="paso reveal"><span class="paso-num">${num(i)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`)
    .join('\n        ');
  return pagina(l, {
    clave: 'design',
    activo: 'design',
    descripcion: T.descripcion,
    datos: organizacion(l),
    cuerpo: `
  <section class="portada-estudio">
    <div class="pe-texto">
      <p class="pe-kicker mono"><span>${T.heroKicker[0]}</span><span>${T.heroKicker[1]}</span></p>
      <div class="pe-frase">
        <h1 class="pe-titulo"><span class="oculto">AIRON Design — </span>${T.lemaLineas.map((x, i) => `<span>${esc(x)}${i === T.lemaLineas.length - 1 ? '' : ' '}</span>`).join('')}</h1>
        <p class="pe-bajada">${T.heroLead}</p>
        <div class="btn-row pe-botones">
          <a class="btn btn-accent btn-lg" href="#areas">${T.verProyectos}</a>
          <a class="btn btn-lg pe-contacto" href="${R.contactoDesign}">${T.hablemos}</a>
        </div>
      </div>
    </div>
    <nav class="pe-fotos" aria-label="${esc(T.portadaAria)}">
      ${fotosPortada}
    </nav>
  </section>

  <section class="confian" id="confian" aria-labelledby="confian-t">
    <div class="wrap confian-cabeza">
      <div>
        <p class="confian-kicker mono">[★] / ${T.confian.kicker}</p>
        <h2 class="confian-titulo" id="confian-t">${T.confian.titulo}</h2>
      </div>
      <p class="confian-texto">${esc(T.confian.texto(CONFIAN.length))}</p>
    </div>
    <div class="confian-filas">
      ${filaConfian(CONFIAN.slice(0, mitad))}
      ${filaConfian(CONFIAN.slice(mitad), ' confian-fila--vuelta')}
    </div>
  </section>

  ${disenoWeb(l, proyectos)}

  ${murosInicio.filter((p) => p.muroLogos).map(muroInicio).join('\n  ')}

  <section class="inicio-carrusel inicio-areas" id="areas">
    <div class="wrap">
      ${carruselHTML(l, {
        area: 'areas', formato: 'apaisado', piezas: piezasAreas, total: portadaAreas.length,
        kicker: `[★] / ${C.homeKicker}`, titulo: C.homeTitulo, texto: esc(C.homeTexto(ids.length)),
        atajos: atajosAreas, atajosAria: C.homeTitulo,
      })}
    </div>
  </section>

  ${murosInicio.filter((p) => !p.muroLogos).map(muroInicio).join('\n  ')}

  ${numeros(l, proyectos, { intro: true })}

  <section class="seccion seccion--borde" aria-labelledby="como-t">
    <div class="wrap">
      <div class="seccion-head">
        <div>
          <span class="kicker mono">${T.comoKicker}</span>
          <h2 class="h2" id="como-t">${T.comoTitulo}</h2>
        </div>
        <p class="lead">${T.comoTexto}</p>
      </div>
      <ol class="proceso">
        ${pasos}
      </ol>
    </div>
  </section>

  ${ctaBloque(l, T.ctaInicio)}${murosInicio.length ? visorHTML(T) : ''}
`,
  });
}

function listado(l, proyectos) {
  const T = TXT[l];
  // Un carrusel por área, cada uno sobre su color. Cada proyecto va en su área principal (la primera).
  const areas = CAT_IDS.map((id) => ({ id, items: proyectos.filter((p) => p.categorias[0] === id) })).filter((a) => a.items.length);
  const saltos = areas
    .map((a) => `<a class="pill" href="#area-${a.id}">${esc(nombreCat(l, a.id))}<span class="mono">${a.items.length}</span></a>`)
    .join('\n        ');
  const carruseles = areas
    .map((a, k) => {
      const desc = (T.servicios.find((x) => x[0] === a.id) || [])[2] || '';
      const kicker = `[★] / ${String(k + 1).padStart(2, '0')} · ${esc(nombreCat(l, a.id))}`;
      // Los casos con muro van como su propio carrusel (con su texto); si el área solo tiene eso, reemplaza al de tarjetas
      const comunes = a.items.filter((p) => !esMuro(p));
      const muros = a.items.filter(esMuro).map((p, j) => muroCarrusel(l, p, { id: !comunes.length && !j ? `area-${a.id}` : '', kicker: comunes.length ? '' : kicker })).join('\n      ');
      if (!comunes.length) return muros;
      const piezas = comunes
        .map((p, i) =>
          piezaCarrusel({
            n: i + 1, href: hrefP(l, p), afuera: abreAfuera(p), nombre: p.titulo, rubro: conGrupo(l, p),
            imagen: img(p.portada, { alt: T.portadaDe(p.titulo), sizes: '(min-width: 900px) 36vw, 70vw', dims: [640, 501] }),
            boton: `<a class="carrusel-btn mono" href="${hrefP(l, p)}"${abreAfuera(p)}>${p.externo ? CARR[l].verWeb : CARR[l].verProyecto}</a>`,
          })
        )
        .join('');
      return carruselHTML(l, {
        area: a.id, id: `area-${a.id}`, formato: 'apaisado', piezas, total: comunes.length,
        kicker, titulo: nombreCat(l, a.id), texto: esc(desc),
      }) + (muros ? '\n      ' + muros : '');
    })
    .join('\n      ');
  return pagina(l, {
    clave: 'proyectos',
    titulo: T.proyectos,
    activo: 'proyectos',
    descripcion: T.listadoDesc,
    datos: {
      '@type': 'CollectionPage',
      name: `AIRON Design — ${T.proyectos}`,
      url: `${SITIO.url}${RUTAS[l].proyectos}`,
      inLanguage: T.htmlLang,
      hasPart: proyectos.map((p) => ({ '@type': 'CreativeWork', name: p.titulo, url: p.externo || `${SITIO.url}${hrefP(l, p)}` })),
    },
    cuerpo: `
  <section class="page-head">
    <div class="wrap page-head-in">
      <div>
        <span class="kicker mono">${T.portafolio}</span>
        <h1 class="page-title">${T.proyectos}</h1>
      </div>
      <div class="page-head-der">
        <p class="lead">${T.listadoLead}</p>
      </div>
    </div>
  </section>
  <nav class="filtros filtros--areas" aria-label="${CARR[l].saltar}">
    <div class="wrap filtros-in">
      <div class="filtros-pills">
        ${saltos}
      </div>
      <span class="mono contador">${proyectos.length} ${T.proyectosCont}</span>
    </div>
  </nav>
  <section class="areas-carrusel" aria-label="${T.proyectos}">
    <div class="wrap">
      ${carruseles}
    </div>
  </section>${proyectos.some(esMuro) ? visorHTML(T) : ''}
`,
  });
}

function detalle(l, proyectos, p, i) {
  const T = TXT[l];
  // Anterior / siguiente dentro de la misma área (la primera del caso); si el área no tiene otros, se recorre todo
  const area = p.categorias[0];
  const delArea = proyectos.filter((x) => x.categorias[0] === area);
  const grupo = delArea.length > 1 ? delArea : proyectos;
  const j = grupo.indexOf(p);
  const ant = grupo[(j - 1 + grupo.length) % grupo.length];
  const sig = grupo[(j + 1) % grupo.length];
  const otro = (x, clase, rotulo) => `<a class="otro ${clase}" href="${hrefP(l, x)}">
          <span class="otro-img">${img(x.portada, { alt: '', sizes: '(min-width: 900px) 40vw, 100vw', dims: [640, 501] })}</span>
          <span class="kicker mono">${rotulo} · ${esc(nombreCat(l, x.categorias[0]))}</span>
          <span class="otro-title">${esc(x.titulo)}</span>
          <span class="otro-sub">${esc(x.subtitulo)}</span>
        </a>`;
  const navegacion = ant === sig ? otro(sig, 'otro--sig', T.siguiente) : otro(ant, 'otro--ant', T.anterior) + otro(sig, 'otro--sig', T.siguiente);
  // A la ficha se suman siempre las disciplinas involucradas (las áreas del caso), con enlace a cada una
  const disciplinasFicha = `<div class="ficha-item"><dt class="mono">${T.disciplinasFicha}</dt><dd>${p.categorias.map((c) => `<a href="${enlaceServicio(l, c)}">${esc(nombreCat(l, c))}</a>`).join(' · ')}</dd></div>`;
  // Una fila de la ficha puede llevar un enlace como tercer dato (p. ej. el Instagram de un colaborador)
  const ficha = p.ficha.map(([k, v, url]) => `<div class="ficha-item"><dt class="mono">${esc(k)}</dt><dd>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(v)}</a>` : esc(v)}</dd></div>`).concat(disciplinasFicha).join('\n        ');
  // Cada tipo de proyecto tiene su propia puesta (styles.css: .proyecto--marca, --mural, --musical, --web, --motion, --foto)
  const TIPOS = { urbano: 'mural', musical: 'musical', web: 'web', motion: 'motion', foto: 'foto', branding: 'marca', logos: 'marca', integral: 'marca' };
  const tipo = TIPOS[p.categorias[0]] || 'grafica';
  const bloques = p.bloques
    .map((b, j) => {
      const destacado = b.destacado ? `<p class="texto-destacado">${esc(b.destacado)}</p>` : '';
      const parrafos = (b.parrafos || []).map((t) => `<p>${esc(t)}</p>`).join('');
      const lista = b.lista ? `<ul class="lista-marcas">${b.lista.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>` : '';
      return `<section class="bloque">
      <div class="wrap bloque-in reveal">
        <div class="bloque-head"><span class="mono num">${num(j)}</span><h2 class="h3">${esc(b.titulo)}</h2></div>
        <div class="bloque-body">${destacado}${parrafos}${lista}</div>
      </div>
    </section>`;
    })
    .join('\n    ');
  const bloqueVideos = (ids) =>
    `<div class="videos">${ids
      .map(
        (id) =>
          `<div class="video"><iframe src="https://www-ccv.adobe.io/v1/player/ccv/${esc(id)}/embed?bgcolor=%23111111&lazyLoading=true&api_key=BehancePro2View" title="${esc(T.videoDe(p.titulo))}" loading="lazy" allow="fullscreen" allowfullscreen></iframe></div>`
      )
      .join('')}</div>`;
  const videos = p.videos.length ? bloqueVideos(p.videos) : '';
  const figura = (g, k, total, { full = false, grilla = false, columnas = 4 } = {}) => {
    const alt = g.alt || T.imagenDe(p.titulo, k + 1, total);
    const clase = full ? 'galeria-full' : '';
    const ancho = { 7: '(min-width: 1100px) 14vw, 34vw', 3: '(min-width: 900px) 33vw, 34vw', 2: '50vw' }[columnas] || '(min-width: 900px) 25vw, 50vw';
    const sizes = grilla ? ancho : full ? '(min-width: 1584px) 1440px, 100vw' : '(min-width: 900px) 50vw, 100vw';
    return `<figure class="${clase} reveal"><a class="zoom" href="${esc(paraVisor(g))}" aria-label="${T.ampliar}: ${esc(alt)}">${img(g, { alt, sizes, dims: g._wh })}</a></figure>`;
  };
  const esAncha = (g) => g._wh && g._wh[0] / g._wh[1] > 1.6;
  // Tira deslizable: piezas a una misma altura, con arrastre, flechas y barra de progreso (main.js: tiras)
  const dos = (n) => String(n).padStart(2, '0');
  const tira = (imgs, { hero = false } = {}) => {
    const figs = imgs
      .map((g, k) => {
        const alt = g.alt || T.imagenDe(p.titulo, k + 1, imgs.length);
        const [w, h] = g._wh || [4, 3];
        return `<figure class="tira-item" style="--r:${(w / h).toFixed(4)}"><a class="zoom" href="${esc(paraVisor(g))}" aria-label="${T.ampliar}: ${esc(alt)}">${img(g, { alt, sizes: hero ? '(min-width: 900px) 60vw, 90vw' : '(min-width: 900px) 40vw, 80vw', dims: g._wh, eager: hero && k < 2 })}</a></figure>`;
      })
      .join('');
    return `<div class="tira${hero ? ' tira--hero' : ''} reveal" data-tira${hero ? ' data-auto' : ''}>
          <div class="tira-pista" tabindex="0">${figs}</div>
          <div class="tira-ui"><span class="mono tira-contador">01 / ${dos(imgs.length)}</span><span class="tira-progreso" aria-hidden="true"><i></i></span><button type="button" class="tira-btn tira-ant" aria-label="${T.anterior}">←</button><button type="button" class="tira-btn tira-sig" aria-label="${T.siguiente}">→</button></div>
        </div>`;
  };
  // Las fotos y piezas verticales (historias, publicaciones) se muestran en tira en lugar de grilla grande
  const vertical = (g) => g._wh && g._wh[1] / g._wh[0] > 1.15;
  const enTira = (grupo, imgs) => grupo.estilo === 'tira' || (grupo.estilo === 'grilla' && imgs.length >= 6 && imgs.every(vertical));
  // Si el caso solo tiene una galería simple, va entera en la cabecera y no se repite abajo
  const soloGaleria = p.galeria.length >= 3 && !(p.galerias || []).some((g) => (g.imagenes || []).length);
  const galeria = soloGaleria ? '' : p.galeria.length >= 3 ? tira(p.galeria) : p.galeria.length
    ? `<div class="galeria">${p.galeria.map((g, k) => figura(g, k, p.galeria.length, { full: k === 0 || esAncha(g) })).join('')}</div>`
    : '';
  // Cabecera del caso: una tira con piezas de cada grupo (la portada diseñada queda para las tarjetas)
  const todasLasPiezas = [p.galeria, ...(p.galerias || []).map((g) => g.imagenes || [])].filter((x) => x.length);
  const elegidas = [];
  for (let r = 0; elegidas.length < 10 && todasLasPiezas.some((x) => x[r]); r++) for (const x of todasLasPiezas) if (x[r] && elegidas.length < 10) elegidas.push(x[r]);
  // Sin piezas para la tira: si hay video va arriba (y no se repite abajo); si no, la portada diseñada entera
  const videoArriba = !soloGaleria && elegidas.length < 3 && p.videos.length > 0;
  // "carruselArriba": el carrusel del muro reemplaza la portada y los textos del proyecto van debajo
  const cabecera = p.escenas || p.carruselArriba ? '' : soloGaleria ? tira(p.galeria, { hero: true }) : elegidas.length >= 3 ? tira(elegidas, { hero: true }) : videoArriba ? videos : `<div class="proyecto-portada proyecto-portada--diseno">${portadaPagina(p, T)}</div>`;
  // Los datos de cada escena van en data-* (la política de seguridad del sitio no deja usar style="" en el HTML)
  // Escenas con scroll: una foto real con un velo negro; al bajar, la pieza se pinta de izquierda a derecha (main.js: escenas)
  const E = p.escenas;
  const aerosol = '<svg viewBox="0 0 24 48" aria-hidden="true"><rect x="4" y="12" width="16" height="34" rx="3"/><rect x="8" y="5" width="8" height="7" rx="1.5"/><rect x="10" y="1" width="4" height="4"/><path d="M4 22h16M4 38h16" stroke="currentColor" stroke-width="1.5" opacity=".35"/></svg>';
  const escenas = E
    ? `<section class="graf" data-graf aria-label="${esc(E.titulo)}" data-n="${E.items.length}">
      <div class="graf-fijo">
        ${E.items
          .map((e, k) => `<figure class="graf-escena${k ? '' : ' activa'}" data-escena data-z="${e.zoom ?? 1}" data-ox="${e.ox ?? 50}" data-oy="${e.oy ?? 50}">
          ${img(e.base, { alt: '', sizes: '100vw', clase: 'graf-base', eager: !k, dims: [2400, 1600] })}
          <span class="graf-pieza" data-y="${e.y ?? 50}">${img(e.pieza, { alt: e.alt, sizes: '100vw', eager: !k, dims: [2400, 1600] })}</span>
          <span class="graf-velo" aria-hidden="true"></span>
        </figure>`)
          .join('')}
        <span class="graf-lata" aria-hidden="true">${aerosol}<i></i><i></i><i></i></span>
        <div class="graf-hud wrap">
          <span class="kicker mono">${esc(E.titulo)}</span>
          <ol class="graf-textos">${E.items.map((e, k) => `<li class="${k ? '' : 'activa'}"><span class="mono">${dos(k + 1)} / ${dos(E.items.length)}</span><p>${esc(e.texto)}</p></li>`).join('')}</ol>
          <div class="graf-pie mono"><span class="graf-barra" aria-hidden="true"><i></i></span><span>${esc(E.nota)}</span><span class="graf-pintar">${esc(E.pintar)}</span><span class="graf-bajar" aria-hidden="true">${esc(E.bajar)} ↓</span></div>
        </div>
      </div>
    </section>`
    : '';
  // Video en loop y sin sonido (como un GIF) que encabeza el caso, con sus etapas marcadas (main.js: videosLoop)
  const vl = p.videoLoop;
  const videoLoop = vl
    ? `<figure class="video-loop reveal" data-video-loop>
          <video class="video-loop-media" muted loop playsinline preload="none" disablepictureinpicture poster="${esc(vl.poster)}" data-src="${esc(vl.src)}" width="${vl._wh[0]}" height="${vl._wh[1]}" aria-label="${esc(vl.alt)}"></video>
          <figcaption class="video-loop-ui">
            <span class="video-loop-titulo mono">${esc(vl.titulo)}</span>
            <ol class="video-loop-etapas mono">${vl.etapas.map(([t, s], k) => `<li data-desde="${s}"${k ? '' : ' class="activa"'}><button type="button"><span>${dos(k + 1)}</span>${esc(t)}</button></li>`).join('')}</ol>
            <span class="video-loop-barra" aria-hidden="true"><i></i></span>
          </figcaption>
          <button type="button" class="video-loop-btn" aria-label="${T.videoPausar}" data-pausar="${T.videoPausar}" data-seguir="${T.videoSeguir}"><span aria-hidden="true"></span></button>
        </figure>`
    : '';
  const galerias = (p.galerias || [])
    .map((grupo) => {
      const grilla = grupo.estilo === 'grilla';
      const imagenes = grupo.imagenes || [];
      const figs = imagenes.map((g, k) => figura(g, k, imagenes.length, { grilla, columnas: grupo.columnas, full: !grilla && (k === 0 || esAncha(g)) })).join('');
      // Un grupo puede llevar videos en lugar de imágenes (p. ej. para dejarlos al final)
      const contenido = grupo.videos
        ? bloqueVideos(grupo.videos)
        : enTira(grupo, imagenes)
          ? tira(imagenes)
          : `<div class="galeria${grilla ? ' galeria--grilla' : ''}${grupo.columnas ? ` galeria--${grupo.columnas}` : ''}">${figs}</div>`;
      return `<div class="galeria-grupo">
          <div class="galeria-grupo-head reveal"><h3 class="galeria-titulo">${esc(grupo.titulo)}</h3>${grupo.texto ? `<p>${esc(grupo.texto)}</p>` : ''}${
        grupo.nota ? `<span class="mono">${esc(grupo.nota)}</span>` : ''
      }</div>
          ${contenido}
        </div>`;
    })
    .join('');
  // Los casos con muro ya no tienen ficha (se ven en Trabajos y en el Inicio con muroCarrusel)
  const muro = '';
  const hayImagenes = p.galeria.length || (p.galerias || []).length;
  const visor = hayImagenes ? visorHTML(T) : '';
  // Descripción para Google: se suman los primeros textos del proyecto hasta tener un largo útil
  let texto = '';
  for (const t of p.bloques.flatMap((b) => [b.destacado, ...(b.parrafos || [])]).filter(Boolean)) {
    if (texto.length >= 120) break;
    texto += (texto ? ' ' : '') + t;
  }
  if (texto.length < 120) {
    const datosFicha = p.ficha.map(([k, v]) => `${k}: ${v}`).join(' · ');
    texto = `${p.titulo} — ${p.subtitulo}. ${texto || T.descProyecto(catsTexto(l, p))}${datosFicha ? ' ' + datosFicha + '.' : ''}`;
  }
  const descripcion = recortar(texto);
  // Cierre del proyecto: invita a contactar (la web ya no enlaza a Behance)
  const urbano = p.categorias.includes('urbano');
  const esMarca = p.categorias.includes('branding') || p.categorias.includes('logos');
  // "enlaces": botones propios del proyecto (por ejemplo, ver el sitio en vivo)
  const botones = p.enlaces
    ? p.enlaces.map((b) => `<a class="btn btn-accent btn-lg" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.texto[l])} ↗</a>`).join('')
    : urbano
      ? ''
      : `<a class="btn btn-accent btn-lg" href="${RUTAS[l].contactoDesign}?tipo=${esc(tipoContacto(p.categorias[0]))}">${esMarca ? T.botonSinBehance : T.botonProyecto}</a>`;
  const cierre = urbano ? T.murales.ctaProyecto : p.cta || (esMarca ? T.ctaSinBehance : T.ctaProyectoGeneral);
  const botonMural = urbano ? `<a class="btn btn-dark btn-lg" href="${RUTAS[l].murales}">${T.murales.botonProyecto}</a>` : '';
  // Dónde está el caso: sus áreas, con enlace a cada una (desde 2026-11-21 no hay páginas de clientes)
  const C = T.cli;
  const susClientes = clientesDe(p.slug);
  const enlaces = (xs) => xs.map(([href, t]) => `<a href="${href}">${esc(t)}</a>`).join(' / ');
  const ubicacion = [
    `${p.categorias.length > 1 ? C.areasVarias : C.areaUna}: ${enlaces(p.categorias.map((c) => [enlaceServicio(l, c), nombreCat(l, c)]))}`,
  ].filter(Boolean).join('<span aria-hidden="true">·</span>');
  // Más trabajos del mismo cliente (solo si el caso es de un cliente y tiene otros)
  const otrosDelCliente = susClientes.length === 1 ? proyectos.filter((x) => x !== p && susClientes[0].casos.includes(x.slug)) : [];
  // Proyectos relacionados: comparten alguna área (primero los de la misma área principal), sin repetir los del cliente ni anterior/siguiente
  const yaVistos = new Set([p, ant, sig, ...otrosDelCliente.slice(0, 3)]);
  const comparte = (x) => x.categorias.filter((c) => p.categorias.includes(c)).length + (x.categorias[0] === p.categorias[0] ? 2 : 0);
  const relacionados = proyectos.filter((x) => !yaVistos.has(x) && comparte(x) > 0).sort((a, b) => comparte(b) - comparte(a)).slice(0, 3);
  const bloqueRelacionados = relacionados.length
    ? `<section class="mas-cliente relacionados">
        <div class="mas-cliente-head"><h2 class="h3">${T.relacionados}</h2><a class="link-arrow" href="${trabajosHome(l)}">${T.verTodosProyectos}</a></div>
        <div class="grid-proyectos">${relacionados.map((x) => tarjeta(l, x, proyectos.indexOf(x), { sizes: '(min-width: 900px) 30vw, 50vw' })).join('')}</div>
      </section>`
    : '';
  const masDelCliente = otrosDelCliente.length
    ? `<section class="mas-cliente">
        <div class="mas-cliente-head"><h2 class="h3">${esc(C.masDe(susClientes[0].nombre))}</h2></div>
        <div class="grid-proyectos">${otrosDelCliente.slice(0, 3).map((x) => tarjeta(l, x, proyectos.indexOf(x), { sizes: '(min-width: 900px) 30vw, 50vw' })).join('')}</div>
      </section>`
    : '';
  return pagina(l, {
    clave: 'proyecto',
    slug: p.slug,
    titulo: `${p.titulo} — ${p.subtitulo}`,
    activo: 'proyectos',
    descripcion,
    imagen: `/img/og/${p.slug}-${l}.jpg`,
    datos: {
      '@graph': [
        {
          '@type': 'CreativeWork',
          name: p.titulo,
          headline: `${p.titulo} — ${p.subtitulo}`,
          description: descripcion,
          url: `${SITIO.url}${rutaDe(l, 'proyecto', p.slug)}`,
          image: absoluta(p.portada['1280']),
          genre: catsTexto(l, p),
          inLanguage: T.htmlLang,
          creator: { '@type': 'Organization', name: 'AIRON Design', url: `${SITIO.url}${RUTAS[l].design}` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: T.nav.inicio, item: `${SITIO.url}${RUTAS[l].inicio}` },
            { '@type': 'ListItem', position: 2, name: 'AIRON Design', item: `${SITIO.url}${RUTAS[l].design}` },
            { '@type': 'ListItem', position: 3, name: T.nav.proyectos, item: `${SITIO.url}${RUTAS[l].proyectos}` },
            { '@type': 'ListItem', position: 4, name: p.titulo, item: `${SITIO.url}${rutaDe(l, 'proyecto', p.slug)}` },
          ],
        },
      ],
    },
    cuerpo: `
  <article class="proyecto proyecto--${tipo}${p.carruselArriba ? ' proyecto--carrusel' : ''}">
    <header class="proyecto-head">
      <div class="wrap">
        <div class="proyecto-crumbs mono">
          <a href="${trabajosHome(l)}">${T.volver}</a>
          <span class="proyecto-ubica">${ubicacion}</span>
        </div>
        <h1 class="proyecto-title">${esc(p.titulo)}</h1>
        <p class="lead">${esc(p.lugar || p.subtitulo)}</p>
      </div>
    </header>
    ${escenas}
    <div class="wrap">
      ${videoLoop}
      ${cabecera ? `<div class="proyecto-cabecera" data-vt="p-${p.slug}">${cabecera}</div>` : ''}
      <dl class="ficha" aria-label="${T.fichaAria}">
        ${ficha}
      </dl>
    </div>
    ${p.carruselArriba ? '' : bloques}
    ${(!videoArriba && videos) || galeria || muro || galerias ? `<section class="bloque bloque--media" aria-label="${T.imagenesAria}">
      <div class="wrap">
        ${videoArriba ? '' : videos}
        ${galeria}
        ${muro}
        ${galerias}
      </div>
    </section>` : ''}
    ${p.carruselArriba ? bloques : ''}
    <div class="wrap">
      ${masDelCliente}
      ${bloqueRelacionados}
      <div class="behance-cta">
        <p class="behance-title">${esc(cierre)}</p>
        <div class="btn-row">${botonMural}${botones}</div>
      </div>
      <nav class="navegacion-proyectos" aria-label="${T.otros}">
        ${navegacion}
      </nav>
    </div>
  </article>${visor}
`,
  });
}

// Calculadora de murales: el formulario se arma acá y el cálculo lo hace main.js con los valores del tarifario
function calculadora(l, { compartir = false, titulo = true } = {}) {
  const C = TXT[l].murales.calc;
  const P = TXT[l].murales.pagina;
  const enlace = `${SITIO.url}${RUTAS[l].calculadora}`;
  const radios = (nombre, opciones, marcada) =>
    opciones
      .map(
        ([valor, titulo, texto]) => `<label class="calc-opcion">
            <input type="radio" name="${nombre}" value="${valor}"${valor === marcada ? ' checked' : ''}>
            <span class="calc-opcion-titulo">${nombre === 'cliente' ? `<span class="calc-letra">${valor}</span> ` : ''}${esc(titulo)}</span>
            <span class="calc-opcion-texto">${esc(texto)}</span>
          </label>`
      )
      .join('\n          ');
  // Textos que usa el navegador para escribir el resultado
  const textos = { ...C.filas, pasaA: C.pasaA, tramoDesde: C.tramoDesde, tramoHasta: C.tramoHasta, jornada: C.jornada, jornadas: C.jornadas, vacio: C.vacio, mega: C.mega, mensaje: C.mensaje, superficie: C.superficie, clientes: Object.fromEntries(C.clientes.map(([k, t]) => [k, t])), disenos: Object.fromEntries(C.disenos.map(([k, t]) => [k, t])), bocetos: Object.fromEntries(C.bocetos.map(([k, t]) => [k, t])), eventoCheck: C.evento, doc: C.doc, generando: C.generando, noIncluye: C.noIncluye, noIncluyeConViaticos: C.noIncluyeConViaticos, fuente: C.fuente, viaticosTitulo: C.viaticos, jornadasObra: C.jornadasObra, viaticoDetalle: C.viaticoDetalle, delTotal: C.delTotal, personaUna: C.personaUna, personaVarias: C.personaVarias };
  // En la página propia el título ya está arriba; en murales se muestra con el link para compartir
  const cabecera = titulo
    ? `<div class="seccion-head">
        <div>
          <span class="kicker mono">${C.kicker}</span>
          <h2 class="h2">${C.titulo}</h2>
        </div>
        <div class="calc-intro">
          <p class="lead">${C.lead}</p>
          ${compartir ? `<p class="calc-compartir mono">${P.compartir}: <a href="${RUTAS[l].calculadora}">${enlace.replace('https://', '')}</a></p>` : ''}
        </div>
      </div>`
    : '';
  return `<section class="seccion ${titulo ? 'seccion--borde' : 'seccion--top'}" id="calculadora">
    <div class="wrap">
      ${cabecera}
      <form class="calc" data-tarifario="${esc(JSON.stringify(TARIFARIO))}" data-textos="${esc(JSON.stringify(textos))}" data-contacto="${RUTAS[l].contactoDesign}">
        <div class="calc-campos">
          <fieldset class="calc-grupo">
            <legend class="calc-legend">${C.medidas}</legend>
            <div class="calc-medidas">
              <div class="campo"><label for="calc-ancho" class="mono">${C.ancho}</label><input id="calc-ancho" name="ancho" type="number" inputmode="decimal" min="0.5" max="200" step="0.1" placeholder="8.5"></div>
              <span class="calc-por" aria-hidden="true">×</span>
              <div class="campo"><label for="calc-alto" class="mono">${C.alto}</label><input id="calc-alto" name="alto" type="number" inputmode="decimal" min="0.5" max="100" step="0.1" placeholder="5.5"></div>
            </div>
            <p class="calc-superficie mono">${C.superficie}: <output name="m2" for="calc-ancho calc-alto">—</output></p>
          </fieldset>
          <fieldset class="calc-grupo">
            <legend class="calc-legend">${C.cliente}</legend>
            <div class="calc-opciones calc-opciones--3">
          ${radios('cliente', C.clientes, 'B')}
            </div>
          </fieldset>
          <fieldset class="calc-grupo">
            <legend class="calc-legend">${C.diseno}</legend>
            <div class="calc-opciones">
          ${radios('diseno', C.disenos, 'simple')}
            </div>
          </fieldset>
          <fieldset class="calc-grupo">
            <legend class="calc-legend">${C.boceto}</legend>
            <div class="calc-opciones calc-opciones--3">
          ${radios('boceto', C.bocetos, 'propio')}
            </div>
          </fieldset>
          <fieldset class="calc-grupo">
            <legend class="calc-legend">${C.extras}</legend>
            <label class="calc-check"><input type="checkbox" name="evento"> <span>${C.evento}</span></label>
            <div class="calc-viaticos">
              <span class="calc-sublegend">${C.viaticos}</span>
              <div class="calc-viaticos-campos">
                <div class="campo"><label for="calc-jornadas" class="mono">${C.jornadasObra}</label><input id="calc-jornadas" name="jornadasObra" type="number" inputmode="numeric" min="0" max="120" step="1" value="0"></div>
                <div class="campo"><label for="calc-personas" class="mono">${C.personas}</label><input id="calc-personas" name="personas" type="number" inputmode="numeric" min="1" max="20" step="1" value="1"></div>
                <div class="campo"><label for="calc-viatico" class="mono">${C.porJornada}</label><input id="calc-viatico" name="viatico" type="number" inputmode="numeric" min="0" step="500" value="${TARIFARIO.viatico.porJornada}"></div>
              </div>
              <span class="nota">${C.viaticosAyuda}</span>
            </div>
          </fieldset>
        </div>
        <aside class="calc-resultado" aria-labelledby="calc-titulo-resultado">
          <span class="kicker mono" id="calc-titulo-resultado">${C.resultado}</span>
          <div class="calc-salida" aria-live="polite"><p class="calc-vacio">${C.vacio}</p></div>
          <p class="nota calc-noincluye">${C.noIncluye}</p>
          <div class="calc-descarga" hidden>
            <div class="campo"><label for="calc-proyecto" class="mono">${C.proyecto}</label><input id="calc-proyecto" name="proyecto" type="text" maxlength="80" autocomplete="off" placeholder="${esc(C.proyectoEjemplo)}"></div>
            <div class="calc-botones">
              <button type="button" class="btn btn-outline calc-bajar" data-formato="pdf">${C.descargarPdf}</button>
              <button type="button" class="btn btn-outline calc-bajar" data-formato="png">${C.descargarImagen}</button>
            </div>
          </div>
          <a class="btn btn-accent btn-lg btn-block calc-pedir" href="${RUTAS[l].contactoDesign}?tipo=mural">${C.pedir}</a>
          <p class="nota calc-fuente">${C.fuente}</p>
          <p class="nota calc-sinjs">${C.sinJs}</p>
        </aside>
      </form>
    </div>
  </section>`;
}

// Página propia de la calculadora, para compartirla con clientes y colegas
function paginaCalculadora(l) {
  const T = TXT[l];
  const P = T.murales.pagina;
  const R = RUTAS[l];
  return pagina(l, {
    clave: 'calculadora',
    publicidadEnPie: false,
    titulo: P.titulo,
    activo: 'tarifario',
    descripcion: P.desc,
    imagen: `/img/og/blend-david-${l}.jpg`,
    datos: {
      '@type': 'WebApplication',
      name: P.h1,
      description: P.desc,
      url: `${SITIO.url}${R.calculadora}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: T.htmlLang,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'ARS' },
      provider: { '@id': `${SITIO.url}/#estudio` },
    },
    cuerpo: `
  <section class="page-head">
    <div class="wrap page-head-in">
      <div>
        <span class="kicker mono">${P.kicker}</span>
        <h1 class="page-title page-title--md">${P.h1}</h1>
      </div>
      <p class="lead">${P.lead}</p>
    </div>
  </section>

  ${marquesinaPublicidad(l, 'compacta')}

  ${calculadora(l, { titulo: false })}

  <section class="seccion seccion--borde">
    <div class="wrap calc-murales">
      <div>
        <span class="kicker mono">${P.muralesKicker}</span>
        <h2 class="h2">${P.muralesTitulo}</h2>
      </div>
      <div class="calc-murales-texto">
        <p class="lead">${P.muralesTexto}</p>
        <a class="btn btn-dark btn-lg" href="${R.murales}">${P.muralesBoton}</a>
      </div>
    </div>
  </section>
`,
  });
}

// Página que reúne las herramientas (rediseño 2026-11-23, pedido del usuario: "más atractiva", carrusel lateral,
// más rojo y negro para que se separen del texto, íconos y movimiento). Usa el mismo carrusel que Áreas del inicio:
// cada herramienta tiene una portada propia en HTML (roja o negra, alternadas) con su ícono, una mini demo animada
// que muestra qué hace y botones con sus temas. Orden (pedido del usuario 2026-11-23): título y bajada corta, enseguida
// el carrusel; debajo, la franja de beneficios con íconos, la publicidad y las preguntas sobre rojo.
const ICONOS_HERR = {
  // Rodillo de pintura (Tarifario mural)
  calculadora: '<path d="M4 4h13a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M18 6.5h2v5h-8v3"/><rect x="10.5" y="14.5" width="3" height="6" rx="1"/>',
  // Hoja de presupuesto con signo $ (Tarifario de diseño)
  tarifarioDiseno: '<path d="M6 2.5h9l4 4V21a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 21Z"/><path d="M15 2.5v4h4"/><path d="M14 10.5h-2.5a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3H10"/><path d="M12 9v1.5M12 16.5V18"/>',
  // "Aa" con destellos (Letras Unicode)
  unicode: '<path d="M3 19 8 5l5 14M4.8 14h6.4"/><path d="M20 19v-5.5a2.5 2.5 0 0 0-5 0"/><path d="M20 15.5c-2.8 0-5 .6-5 2a1.6 1.6 0 0 0 2.7 1.2"/><path d="M18.5 3v3M17 4.5h3"/>',
  // aA con flechas de ida y vuelta (Mayúsculas y minúsculas)
  mayusculas: '<path d="M2.5 13 6 4l3.5 9M3.6 10h4.8"/><path d="M14 13V8.6a2 2 0 0 1 4 0V13M14 10.5h4"/><path d="M4 17.5h15m0 0-2.5-2.5m2.5 2.5L16.5 20"/>',
  // Imagen con flecha (Convertir a PNG)
  png: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="1.8"/><path d="m21 15-4.5-4.5L7 20"/>',
};
const ICONOS_BENEFICIO = {
  gratis: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  registro: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="m17 8 4 4m0-4-4 4"/>',
  navegador: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01"/><path d="M12 11.5v5m0 0-2-2m2 2 2-2"/>',
  celular: '<rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M11 18.5h2"/>',
};
const svgIcono = (d, clase = '') => `<svg class="${clase}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;

function paginaTarifarios(l) {
  const T = TXT[l];
  const P = T.tarifarios;
  const R = RUTAS[l];
  const F = FAQ_HERRAMIENTAS[l];
  const preguntas = F.faq.map(([q, a], i) => `<details class="faq-item reveal"><summary><span class="faq-num mono">${num(i)}</span><span class="faq-q">${esc(q)}</span></summary><p>${esc(a)}</p></details>`).join('\n        ');
  const total = P.herramientas.length;
  const piezas = P.herramientas
    .map(([ruta, titulo, texto, boton], i) => {
      const x = P.extra[ruta] || {};
      const n2 = String(i + 1).padStart(2, '0');
      const portada = `<span class="herr-portada herr-portada--${i % 2 ? 'negra' : 'roja'}" aria-hidden="true">
              <span class="herr-top mono"><span>★ ${esc(P.etiqueta)}</span><span>${n2} / ${String(total).padStart(2, '0')}</span></span>
              <span class="herr-num">${n2}</span>
              <span class="herr-centro">
                <span class="herr-icono">${svgIcono(ICONOS_HERR[ruta] || '')}</span>
                <span class="herr-demo mono" style="--pasos:${(x.demo || []).length}">${(x.demo || []).map((d, k) => `<span style="--k:${k}">${esc(d)}</span>`).join('')}</span>
              </span>
              <span class="herr-nombre">${esc(titulo)}</span>
              <span class="herr-bajada">${esc(x.corto || '')}</span>
              <span class="herr-botones">${(x.temas || []).map((t) => `<span class="herr-tema">${esc(t)}</span>`).join('')}<span class="herr-ver">${esc(P.abrir)} →</span></span>
            </span>`;
      return piezaCarrusel({
        n: i + 1, href: R[ruta], nombre: titulo, rubro: P.rubro, aria: `${titulo}: ${x.corto || ''}`,
        imagen: portada, tile: 'carrusel-tile--area carrusel-tile--herr', detalle: texto,
        boton: `<a class="carrusel-btn mono" href="${R[ruta]}">${esc(boton)}</a>`,
      });
    })
    .join('');
  const atajos = P.herramientas
    .map(([ruta, titulo]) => `<a class="pill pill-icono" href="${R[ruta]}">${svgIcono(ICONOS_HERR[ruta] || '')}${esc(titulo)}</a>`)
    .join('');
  const beneficios = P.beneficios
    .map(([icono, t, d], i) => `<li class="herr-beneficio reveal" style="--d:${i * 80}ms"><span class="herr-beneficio-icono">${svgIcono(ICONOS_BENEFICIO[icono] || '')}</span><span><b>${esc(t)}</b><span>${esc(d)}</span></span></li>`)
    .join('');
  return pagina(l, {
    clave: 'tarifarios',
    publicidadEnPie: false,
    titulo: P.titulo,
    activo: 'tarifario',
    descripcion: P.desc,
    imagen: `/img/og/blend-david-${l}.jpg`,
    datos: {
      '@graph': [
        { '@type': 'CollectionPage', name: P.titulo, description: P.desc, url: `${SITIO.url}${R.tarifarios}`, inLanguage: T.htmlLang },
        { '@type': 'FAQPage', mainEntity: F.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      ],
    },
    cuerpo: `
  <section class="page-head herr-head">
    <div class="wrap page-head-in">
      <div>
        <span class="kicker mono">${P.kicker}</span>
        <h1 class="page-title page-title--md">${P.h1}<span class="herr-h1-cuenta mono" aria-hidden="true">${String(total).padStart(2, '0')}</span></h1>
      </div>
      <p class="lead">${P.lead}</p>
    </div>
  </section>
  <section class="inicio-carrusel herr-carrusel" id="herramientas">
    <div class="wrap">
      ${carruselHTML(l, {
        area: 'herramientas', formato: 'apaisado', piezas, total,
        kicker: `[★] / ${esc(P.carruselKicker)}`,
        atajos, atajosAria: P.h1,
      })}
    </div>
  </section>
  <section class="seccion herr-despues">
    <div class="wrap">
      <ul class="herr-beneficios">${beneficios}</ul>
    </div>
  </section>
  ${marquesinaPublicidad(l, 'compacta')}
  <section class="seccion faq-roja">
    <div class="wrap faq-grid">
      <div>
        <span class="kicker mono">${F.kicker}</span>
        <h2 class="h2">${F.titulo}</h2>
      </div>
      <div class="faq">
        ${preguntas}
      </div>
    </div>
  </section>
`,
  });
}

// Tarifario de diseño: lista de servicios con precios por tipo de cliente y generador de presupuesto (main.js)
function paginaTarifarioDiseno(l) {
  const T = TXT[l];
  const D = T.diseno;
  const R = RUTAS[l];
  const TD = TARIFARIO_DISENO;
  const idioma = l === 'en' ? 'en-US' : 'es-AR';
  const pesos = (v) => new Intl.NumberFormat(idioma, { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(v);
  const inicial = 1; // PyME
  const radios = (nombre, opciones, marcada) =>
    opciones
      .map(([valor, letra, texto]) => `<label class="tar-pill"><input type="radio" name="${nombre}" value="${valor}"${valor === marcada ? ' checked' : ''}><span>${texto ? `<b>${letra}</b> ${esc(texto)}` : esc(letra)}</span></label>`)
      .join('');
  const refValor = { hora: pesos(TD.horaTrabajo), adaptacion: `${TD.adaptacion * 100} %`, gremio: `${TD.gremio * 100} %`, anticipo: `${TD.anticipo * 100} %` };
  const referencias = D.referencias
    .map(([id, titulo, texto]) => `<div class="tar-ref"><dt class="mono">${esc(titulo)}</dt><dd><span class="tar-ref-valor" data-ref="${id}">${refValor[id].replace(' %', l === 'en' ? '%' : ' %')}</span><span class="tar-ref-texto">${esc(texto)}</span></dd></div>`)
    .join('');
  const filtros = [`<button type="button" class="pill" data-rubro="todos" aria-pressed="true">${D.todos}<span class="mono">${TD.categorias.reduce((n, c) => n + c.servicios.length, 0)}</span></button>`]
    .concat(TD.categorias.map((c) => `<button type="button" class="pill" data-rubro="${c.id}" aria-pressed="false">${esc(c.nombre)}<span class="mono">${c.servicios.length}</span></button>`))
    .join('\n          ');
  const unidad = (u) => D.unidades[u] || u;
  const rubros = TD.categorias
    .map(
      (c) => `<section class="tar-rubro" data-rubro="${c.id}">
          <h2 class="tar-rubro-titulo">${esc(c.nombre)} <span class="mono">${c.servicios.length} ${D.servicios}</span></h2>
          <ul class="tar-servicios">
            ${c.servicios
              .map((s) => {
                const precio = s.porcentaje
                  ? `<span class="tar-precio" data-pct="${s.porcentaje}" title="${esc(D.adicionalAyuda)}">${D.adicional.replace('{p}', s.porcentaje * 100)}</span>`
                  : `<span class="tar-precio" data-precios="${s.precios.join(',')}">${pesos(s.precios[inicial])}</span>`;
                return `<li class="tar-servicio" data-id="${s.id}" data-texto="${esc(`${s.nombre} ${s.desc} ${c.nombre}`.toLowerCase())}">
              <div class="tar-servicio-texto"><span class="tar-nombre">${esc(s.nombre)}</span>${s.desc ? `<span class="tar-desc">${esc(s.desc)}</span>` : ''}</div>
              <span class="tar-unidad mono">${esc(unidad(s.unidad))}</span>
              ${precio}
              <button type="button" class="tar-agregar" data-id="${s.id}">${D.agregar}</button>
            </li>`;
              })
              .join('\n            ')}
          </ul>
        </section>`
    )
    .join('\n        ');
  // Textos que usa el navegador
  const textos = { ...D, referencias: undefined, clientes: D.clientes.map(([, l2, t]) => `${l2} · ${t}`), unidades: D.unidades, generando: T.murales.calc.generando };
  return pagina(l, {
    clave: 'tarifarioDiseno',
    publicidadEnPie: false,
    titulo: D.titulo,
    activo: 'tarifario',
    descripcion: D.desc,
    datos: {
      '@type': 'WebApplication',
      name: D.h1,
      description: D.desc,
      url: `${SITIO.url}${R.tarifarioDiseno}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: T.htmlLang,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'ARS' },
      provider: { '@id': `${SITIO.url}/#estudio` },
    },
    cuerpo: `
  <section class="page-head">
    <div class="wrap page-head-in">
      <div>
        <span class="kicker mono">${D.kicker}</span>
        <h1 class="page-title page-title--md">${D.h1}</h1>
      </div>
      <div class="calc-intro">
        <p class="lead">${D.lead}</p>
        ${D.idiomaNota ? `<p class="tar-credito">${D.idiomaNota}</p>` : ''}
      </div>
    </div>
  </section>

  ${marquesinaPublicidad(l, 'compacta')}
  <section class="seccion seccion--top" id="tarifario">
    <div class="wrap tar" data-tarifario="${esc(JSON.stringify({ ...TD, categorias: undefined, fuente: undefined, url: undefined, desarrollo: undefined, permiso: undefined }))}" data-textos="${esc(JSON.stringify(textos))}">
      <div class="tar-main">
        <div class="tar-controles">
          <fieldset class="tar-grupo"><legend class="mono">${D.cliente}</legend><div class="tar-pills">${radios('cliente', D.clientes, String(inicial))}</div></fieldset>
          <fieldset class="tar-grupo"><legend class="mono">${D.moneda}</legend><div class="tar-pills">${radios('moneda', D.monedas.map(([v, t]) => [v, t]), 'ARS')}</div><span class="nota">${D.dolar.replace('{v}', pesos(TD.dolar))}</span></fieldset>
        </div>
        <dl class="tar-refs">${referencias}</dl>
        <div class="tar-filtros">
          <div class="campo tar-buscar"><label for="tar-buscar" class="mono">${D.buscar}</label><input id="tar-buscar" type="search" autocomplete="off" placeholder="${esc(D.buscarEjemplo)}"></div>
          <div class="filtros-pills tar-rubros">
          ${filtros}
          </div>
        </div>
        <div class="tar-lista">
        ${rubros}
          <p class="tar-sin" hidden>${D.sinResultados}</p>
        </div>
      </div>
      <aside class="tar-presupuesto" aria-labelledby="tar-pres-titulo">
        <div class="tar-pres-cabeza"><span class="kicker mono" id="tar-pres-titulo">${D.presupuesto}</span><span class="tar-contador mono" aria-live="polite">0</span></div>
        <div class="tar-items" aria-live="polite"><p class="tar-vacio">${D.vacio}</p></div>
        <div class="tar-opciones">
          <label class="calc-check"><input type="checkbox" name="gremio"> <span>${D.gremioCheck}</span></label>
          <div class="campo"><label for="tar-descuento" class="mono">${D.descuento}</label><input id="tar-descuento" name="descuento" type="number" inputmode="numeric" min="0" max="100" step="1" value="0"></div>
        </div>
        <dl class="tar-totales"></dl>
        <div class="tar-datos">
          <div class="campo"><label for="tar-titulo" class="mono">${D.tituloCampo}</label><input id="tar-titulo" name="titulo" type="text" maxlength="90" autocomplete="off" placeholder="${esc(D.tituloEjemplo)}"></div>
          <div class="campo"><label for="tar-cliente" class="mono">${D.clienteCampo}</label><input id="tar-cliente" name="clienteNombre" type="text" maxlength="80" autocomplete="off"></div>
          <div class="campo"><label for="tar-notas" class="mono">${D.notasCampo}</label><textarea id="tar-notas" name="notas" rows="3" maxlength="600"></textarea></div>
          <label class="calc-check"><input type="checkbox" name="descripciones" checked> <span>${D.descripciones}</span></label>
        </div>
        <div class="calc-botones">
          <button type="button" class="btn btn-outline tar-bajar" data-formato="pdf" disabled>${T.murales.calc.descargarPdf}</button>
          <button type="button" class="btn btn-outline tar-bajar" data-formato="png" disabled>${T.murales.calc.descargarImagen}</button>
        </div>
        <button type="button" class="tar-vaciar" disabled>${D.vaciar}</button>
        <p class="nota">${D.nota}</p>
        <p class="nota calc-sinjs">${D.sinJs}</p>
      </aside>
    </div>
  </section>
`,
  });
}

// Cabecera común de las herramientas nuevas
function cabeceraHerramienta(H) {
  return `<section class="page-head">
    <div class="wrap page-head-in">
      <div>
        <span class="kicker mono">${H.kicker}</span>
        <h1 class="page-title page-title--md">${H.h1}</h1>
      </div>
      <p class="lead">${H.lead}</p>
    </div>
  </section>`;
}
const datosHerramienta = (l, H, ruta) => ({
  '@type': 'WebApplication',
  name: H.h1,
  description: H.desc,
  url: `${SITIO.url}${ruta}`,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Web',
  inLanguage: TXT[l].htmlLang,
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'ARS' },
  provider: { '@id': `${SITIO.url}/#estudio` },
});

// Letras Unicode: los estilos se calculan en el navegador (main.js)
const ESTILOS_UNICODE = ['negrita', 'cursiva', 'negritaCursiva', 'sans', 'sansNegrita', 'sansCursiva', 'sansNegritaCursiva', 'escritura', 'escrituraNegrita', 'gotica', 'goticaNegrita', 'doble', 'mono', 'ancha', 'circulos', 'circulosNegros', 'cuadros', 'cuadrosNegros', 'versalitas', 'superindice', 'invertida', 'tachada', 'subrayada', 'dobleSubrayado', 'barrada'];
function paginaUnicode(l) {
  const U = TXT[l].unicode;
  const R = RUTAS[l];
  const estilos = ESTILOS_UNICODE.map(
    (id) => `<li class="uni-estilo" data-estilo="${id}">
          <span class="uni-nombre mono">${esc(U.nombres[id])}</span>
          <output class="uni-resultado" for="uni-texto"></output>
          <button type="button" class="uni-copiar">${U.copiar}</button>
        </li>`
  ).join('\n        ');
  return pagina(l, {
    clave: 'unicode',
    publicidadEnPie: false,
    titulo: U.titulo,
    activo: 'tarifario',
    descripcion: U.desc,
    datos: datosHerramienta(l, U, R.unicode),
    cuerpo: `
  ${cabeceraHerramienta(U)}
  ${marquesinaPublicidad(l, 'compacta')}
  <section class="seccion seccion--top">
    <div class="wrap uni" data-copiado="${esc(U.copiado)}" data-copiar="${esc(U.copiar)}">
      <div class="uni-entrada">
        <div class="campo">
          <label for="uni-texto" class="mono">${U.campo}</label>
          <p class="uni-ayuda" id="uni-ayuda">${esc(U.ayuda)}</p>
          <textarea id="uni-texto" rows="2" maxlength="500" placeholder="${esc(U.ejemplo)}" spellcheck="false" aria-describedby="uni-ayuda">${esc(U.inicial)}</textarea>
        </div>
        <div class="uni-barra"><span class="mono uni-cuenta">${ESTILOS_UNICODE.length} ${U.estilos}</span><button type="button" class="uni-limpiar">${U.limpiar}</button></div>
      </div>
      <ul class="uni-lista">
        ${estilos}
      </ul>
      <p class="nota calc-sinjs">${TXT[l].murales.calc.sinJs}</p>
      <aside class="uni-consejos">
        <span class="kicker mono">${U.consejoTitulo}</span>
        <ul>${U.consejos.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </aside>
    </div>
  </section>
`,
  });
}

// Mayúsculas y minúsculas: las conversiones se hacen en el navegador (main.js)
const MODOS_MAYUSCULAS = ['oracion', 'minusculas', 'mayusculas', 'palabras', 'titulo', 'invertir', 'alternar', 'sinTildes'];
function paginaMayusculas(l) {
  const M = TXT[l].mayusculas;
  const R = RUTAS[l];
  const modos = MODOS_MAYUSCULAS.map(
    (id) => `<li class="uni-estilo" data-modo="${id}">
          <span class="uni-nombre mono">${esc(M.modos[id])}</span>
          <output class="uni-resultado may-resultado" for="may-texto"></output>
          <button type="button" class="uni-copiar">${M.copiar}</button>
        </li>`
  ).join('\n        ');
  return pagina(l, {
    clave: 'mayusculas',
    publicidadEnPie: false,
    titulo: M.titulo,
    activo: 'tarifario',
    descripcion: M.desc,
    datos: datosHerramienta(l, M, R.mayusculas),
    cuerpo: `
  ${cabeceraHerramienta(M)}
  ${marquesinaPublicidad(l, 'compacta')}
  <section class="seccion seccion--top">
    <div class="wrap uni may" lang="${TXT[l].htmlLang}" data-copiado="${esc(M.copiado)}" data-copiar="${esc(M.copiar)}" data-cuenta="${esc(JSON.stringify(M.cuenta))}">
      <div class="uni-entrada">
        <div class="campo">
          <label for="may-texto" class="mono">${M.campo}</label>
          <textarea id="may-texto" rows="3" maxlength="20000" placeholder="${esc(M.ejemplo)}" spellcheck="false">${esc(M.inicial)}</textarea>
        </div>
        <div class="uni-barra"><span class="mono uni-cuenta may-cuenta" aria-live="polite"></span><button type="button" class="uni-limpiar">${M.limpiar}</button></div>
      </div>
      <ul class="uni-lista">
        ${modos}
      </ul>
      <p class="nota calc-sinjs">${TXT[l].murales.calc.sinJs}</p>
      <aside class="uni-consejos">
        <span class="kicker mono">${M.consejoTitulo}</span>
        <ul>${M.consejos.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </aside>
    </div>
  </section>
`,
  });
}

// Convertir a PNG: todo se procesa en el navegador (main.js)
function paginaPng(l) {
  const P = TXT[l].png;
  const R = RUTAS[l];
  const tamanos = P.tamanos.map(([v, t]) => `<label class="tar-pill"><input type="radio" name="tamano" value="${v}"${v === 'original' ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('');
  const textos = { descargar: P.descargar, quitar: P.quitar, procesando: P.procesando, original: P.original, resultado: P.resultado, error: P.error, iaDescargando: P.iaDescargando, iaTrabajando: P.iaTrabajando, iaLista: P.iaLista, iaError: P.iaError };
  return pagina(l, {
    clave: 'png',
    publicidadEnPie: false,
    titulo: P.titulo,
    activo: 'tarifario',
    descripcion: P.desc,
    datos: datosHerramienta(l, P, R.png),
    cuerpo: `
  ${cabeceraHerramienta(P)}
  ${marquesinaPublicidad(l, 'compacta')}
  <section class="seccion seccion--top">
    <div class="wrap png" data-textos="${esc(JSON.stringify(textos))}">
      <div class="png-panel">
        <label class="png-zona" for="png-archivos">
          <span class="png-zona-titulo">${P.soltar}</span>
          <span class="png-zona-o mono">${P.o}</span>
          <span class="btn btn-dark">${P.elegir}</span>
          <span class="nota">${P.formatos}</span>
          <input id="png-archivos" class="oculto" type="file" accept="image/*,.svg" multiple>
        </label>
        <fieldset class="png-ajustes">
          <legend class="calc-legend">${P.ajustes}</legend>
          <div class="tar-grupo"><span class="mono png-etiqueta">${P.tamano}</span><div class="tar-pills">${tamanos}</div></div>
          <div class="campo png-ancho"><label for="png-ancho" class="mono">${P.anchoMax}</label><input id="png-ancho" name="ancho" type="number" inputmode="numeric" min="16" max="8000" step="1" value="1080" disabled></div>
          <label class="calc-check"><input type="checkbox" name="ia"> <span>${P.ia}</span></label>
          <p class="nota png-ia-ayuda">${P.iaAyuda}</p>
          <p class="nota png-ia-estado" role="status" hidden></p>
          <label class="calc-check"><input type="checkbox" name="fondo"> <span>${P.fondo}</span></label>
          <div class="png-fondo" hidden>
            <p class="nota">${P.fondoAyuda}</p>
            <div class="png-fondo-campos">
              <div class="campo"><label for="png-color" class="mono">${P.color}</label><input id="png-color" name="color" type="color" value="#ffffff"></div>
              <div class="campo"><label for="png-tolerancia" class="mono">${P.tolerancia} <output for="png-tolerancia">12</output></label><input id="png-tolerancia" name="tolerancia" type="range" min="0" max="60" step="1" value="12"></div>
              <div class="campo"><label for="png-suavizado" class="mono">${P.suavizado} <output for="png-suavizado">10</output></label><input id="png-suavizado" name="suavizado" type="range" min="0" max="40" step="1" value="10"></div>
            </div>
          </div>
          <label class="calc-check"><input type="checkbox" name="recortar"> <span>${P.recortar}</span></label>
        </fieldset>
        <p class="nota png-privado">${P.privacidad}</p>
        <p class="nota">${P.limite}</p>
      </div>
      <div class="png-resultados">
        <div class="png-barra" hidden>
          <span class="kicker mono">${P.vista}</span>
          <div class="png-barra-botones"><button type="button" class="btn btn-accent png-todas">${P.descargarTodo}</button><button type="button" class="tar-vaciar png-vaciar">${P.vaciar}</button></div>
        </div>
        <p class="nota png-cuadros" hidden>${P.cuadros}</p>
        <ul class="png-lista" aria-live="polite"></ul>
        <p class="nota calc-sinjs">${TXT[l].murales.calc.sinJs}</p>
      </div>
    </div>
  </section>
`,
  });
}

function murales(l, proyectos) {
  const T = TXT[l];
  const M = T.murales;
  const R = RUTAS[l];
  const caso = proyectos.find((p) => p.slug === 'blend-david');
  const urbanos = proyectos.filter((p) => p.categorias.includes('urbano'));
  const tarjetas = urbanos
    .map((p, i) => tarjeta(l, p, i, { sizes: '(min-width: 900px) 45vw, 100vw', etiqueta: p.estetica }))
    .join('\n      ');
  const servicios = M.servicios
    .map(([t, d], i) => `<li class="servicio reveal"><span class="mono num">${num(i)}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`)
    .join('\n        ');
  const pasos = M.proceso
    .map(([t, d], i) => `<li class="paso reveal"><span class="paso-num">${num(i)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`)
    .join('\n        ');
  const faq = M.faq
    .map(([q, a]) => `<details class="faq-item reveal"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join('\n        ');
  const url = `${SITIO.url}${R.murales}`;
  return pagina(l, {
    clave: 'murales',
    titulo: M.titulo,
    activo: 'murales',
    descripcion: M.desc,
    imagen: `/img/og/blend-david-${l}.jpg`,
    datos: {
      '@graph': [
        {
          '@type': 'Service',
          name: M.titulo,
          serviceType: M.titulo,
          description: M.desc,
          url,
          inLanguage: T.htmlLang,
          provider: { '@id': `${SITIO.url}/#estudio` },
          areaServed: ['Buenos Aires', 'La Plata'],
        },
        {
          '@type': 'FAQPage',
          mainEntity: M.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        },
      ],
    },
    cuerpo: `
  <section class="page-head">
    <div class="wrap murales-head">
      <div class="murales-head-texto">
        <span class="kicker mono">${M.kicker}</span>
        <h1 class="page-title page-title--md">${M.h1}</h1>
        <p class="lead">${M.lead}</p>
        <div class="btn-row">
          <a class="btn btn-accent btn-lg" href="#trabajos">${M.verTrabajos}</a>
          <a class="btn btn-outline btn-lg" href="#calculadora">${M.calcular}</a>
        </div>
      </div>
      <div class="murales-head-img">${img(caso.portadaFoto || caso.portada, { alt: T.portadaDe(caso.titulo), sizes: '(min-width: 900px) 45vw, 100vw', eager: true, dims: [1280, 1001] })}</div>
    </div>
  </section>

  <section class="seccion seccion--borde" id="trabajos">
    <div class="wrap">
      <div class="seccion-head">
        <div>
          <span class="kicker mono">${M.trabajosKicker}</span>
          <h2 class="h2">${M.trabajosTitulo}</h2>
        </div>
        <p class="lead">${M.trabajosLead}</p>
      </div>
      <div class="grid-esteticas">
      ${tarjetas}
      </div>
    </div>
  </section>

  <section class="seccion seccion--borde">
    <div class="wrap servicios-grid">
      <div>
        <span class="kicker mono">${M.serviciosKicker}</span>
        <h2 class="h2">${M.serviciosTitulo}</h2>
      </div>
      <ul class="servicios">
        ${servicios}
      </ul>
    </div>
  </section>



  <section class="seccion seccion--borde">
    <div class="wrap">
      <span class="kicker mono">${M.procesoKicker}</span>
      <h2 class="h2">${M.procesoTitulo}</h2>
      <ol class="proceso">
        ${pasos}
      </ol>
    </div>
  </section>


  ${calculadora(l, { compartir: true })}

  <section class="seccion seccion--borde">
    <div class="wrap faq-grid">
      <div>
        <span class="kicker mono">${M.faqKicker}</span>
        <h2 class="h2">${M.faqTitulo}</h2>
      </div>
      <div class="faq">
        ${faq}
      </div>
    </div>
  </section>

`,
  });
}

function estudio(l, proyectos) {
  const T = TXT[l];
  const equipo = T.equipo
    .map(([rol, texto], i) => `<li class="servicio reveal${i === 0 ? ' servicio--destacado' : ''}"><span class="mono num">${num(i)}</span><div><h3>${esc(rol)}</h3><p>${esc(texto)}</p></div></li>`)
    .join('\n        ');
  return pagina(l, {
    clave: 'estudio',
    titulo: T.estudioTitulo,
    activo: 'estudio',
    descripcion: T.estudioDesc,
    datos: { '@type': 'AboutPage', name: `AIRON Design — ${T.estudioTitulo}`, url: `${SITIO.url}${RUTAS[l].estudio}`, inLanguage: T.htmlLang, about: organizacion(l) },
    cuerpo: `
  <section class="seccion seccion--top">
    <div class="wrap sobre-grid">
      <figure class="sobre-figura">
        <img class="sobre-foto" src="/img/foto-perfil-1080.webp" srcset="/img/foto-perfil-640.webp 640w, /img/foto-perfil-1080.webp 1080w" sizes="(min-width: 900px) 360px, 220px" width="1080" height="1080" alt="${T.retrato}" fetchpriority="high">
        <figcaption><span class="sobre-nombre">Matías González</span><span class="mono">${T.cargoEstudio}</span><span class="sobre-cargo">${T.cargo} · UNLP</span><span class="formacion-logo" role="img" aria-label="${T.formacionAria}"></span></figcaption>
      </figure>
      <div class="sobre-texto">
        <span class="kicker mono">${T.elEstudio}</span>
        <h1 class="page-title page-title--md">${T.estudioH1}</h1>
        <p class="texto-destacado">${T.estudioTextos[0]}</p>
        <p>${T.estudioTextos[1]}</p>
        <p>${T.estudioTextos[2]}</p>
      </div>
    </div>
  </section>
  <section class="seccion seccion--borde" id="equipo">
    <div class="wrap servicios-grid">
      <div class="equipo-intro">
        <span class="kicker mono">${T.equipoKicker}</span>
        <h2 class="h2">${T.equipoTitulo}</h2>
        <p>${T.equipoTexto}</p>
      </div>
      <ul class="servicios">
        ${equipo}
      </ul>
    </div>
  </section>
  ${numeros(l, proyectos)}
  ${proceso(l)}
  ${ctaBloque(l, T.ctaEstudio)}
`,
  });
}

// Íconos de las áreas de contacto (mismo trazo que ICONOS_HERR); los ids salen de src/data/contacto.mjs
const ICONOS_CONTACTO = {
  // Pluma de diseño
  proyecto: '<path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><path d="m2 2 7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
  // Ventana de navegador
  web: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 8.5h19M6 6.3h.01M8.5 6.3h.01"/><path d="m9.5 12.5-2 2 2 2M14.5 12.5l2 2-2 2"/>',
  // Rodillo de pintura
  mural: '<path d="M4 4h13a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"/><path d="M18 6.5h2v5h-8v3"/><rect x="10.5" y="14.5" width="3" height="6" rx="1"/>',
  // Megáfono
  publicidad: '<path d="M3 10v4a1 1 0 0 0 1 1h2l6 4V5L6 9H4a1 1 0 0 0-1 1Z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>',
  // Dos personas
  equipo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.3a6.5 6.5 0 0 1 3.5 5.7"/>',
  // Diario
  prensa: '<path d="M4 4h13v16H6a2 2 0 0 1-2-2V4Z"/><path d="M17 8h3v10a2 2 0 0 1-2 2"/><path d="M7.5 8h6M7.5 11.5h6M7.5 15h4"/>',
  // Globo de diálogo
  consulta: '<path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9.5h8M8 12.5h5"/>',
};

// Contacto (2026-11-23, mismo bloque que Laionbeats): áreas a la izquierda y formulario a la derecha.
// Las áreas salen de src/data/contacto.mjs (tarjetas, desplegable y asunto del correo).
// El formulario lo recibe worker/index.mjs (POST /api/contacto) y llega por correo; sin JavaScript también funciona.
// Los enlaces viejos con ?tipo=… eligen el área (data-tipos, main.js: formulario).
// Contacto del grupo (pedido del usuario 2026-12-19): una fila por marca, toda tocable, que lleva a su propio contacto.
// «contacto» en src/data/grupo.json puede ser un enlace por idioma, un correo («mailto:…») o una página de este sitio
function contactoMarcas(l) {
  const C = GRUPO.textos[l].contacto;
  const filas = GRUPO.marcas.map((m) => {
    const web = typeof m.contacto !== 'string';
    const correo = !web && m.contacto.startsWith('mailto:');
    const href = web ? m.contacto[l] : correo ? m.contacto : RUTAS[l][m.contacto];
    const destino = web ? new URL(href).host : correo ? href.slice(7) : C.formulario;
    return `<li><a class="cm" href="${esc(href)}"${web ? ' target="_blank" rel="noopener"' : ''}>
          <span class="cm-logo cm-logo--${m.id}"><img src="${esc(m.logo)}" alt=""${m.blanco ? ' class="en-blanco"' : ''}></span>
          <span class="cm-marca"><strong class="cm-nombre">${esc(m.nombre)}</strong><span class="cm-que">${esc(m.bajada[l])}</span><span class="cm-destino mono">${esc(destino)}</span></span>
          <span class="cm-ir"><span class="cm-ir-texto">${C.ir}</span> <span aria-hidden="true">${web ? '↗' : '→'}</span></span>
        </a></li>`;
  }).join('\n        ');
  return pagina(l, {
    clave: 'contacto',
    titulo: C.titulo,
    activo: 'contacto',
    descripcion: C.descripcion,
    datos: { '@type': 'ContactPage', name: `${C.titulo} — AIRON Group`, url: `${SITIO.url}${RUTAS[l].contacto}`, inLanguage: TXT[l].htmlLang },
    cuerpo: `
  <section class="seccion seccion--top contacto" id="contacto" aria-labelledby="contacto-t" data-contacto-design="${RUTAS[l].contactoDesign}">
    <div class="wrap">
      <div class="contacto-cab">
        <div>
          <span class="kicker mono">${C.kicker}</span>
          <h1 class="contacto-titulo" id="contacto-t">${C.titulo}</h1>
        </div>
        <p class="lead contacto-intro">${esc(C.intro)}</p>
      </div>
      <ul class="cm-lista">
        ${filas}
      </ul>
    </div>
  </section>
`,
  });
}

function contacto(l) {
  const T = TXT[l];
  const F = T.form;
  const tipos = Object.fromEntries(AREAS_CONTACTO.flatMap((a) => [[a.id, a.id], ...a.tipos.map((t) => [t, a.id])]));
  const tarjetas = AREAS_CONTACTO.map(
    (a, i) => `<li><a class="area-contacto" data-area="${a.id}" href="mailto:${a.correo}?subject=${encodeURIComponent(`${a.asunto} · AIRON Design`)}">
            <span class="mono area-contacto-num">${num(i)}</span>${svgIcono(ICONOS_CONTACTO[a.id] || ICONOS_CONTACTO.consulta, 'area-contacto-ico')}
            <span class="area-contacto-titulo">${esc(a[l])}</span><span class="mono area-contacto-correo">${a.correo}</span>
          </a></li>`
  ).join('\n          ');
  const opciones = AREAS_CONTACTO.map((a) => `<option value="${a.id}">${esc(a[l])}</option>`).join('');
  return pagina(l, {
    clave: 'contactoDesign',
    titulo: T.contactoTitulo,
    activo: 'contactoDesign',
    descripcion: T.contactoDesc,
    datos: { '@type': 'ContactPage', name: `${T.contactoTitulo} — AIRON Design`, url: `${SITIO.url}${RUTAS[l].contactoDesign}`, inLanguage: T.htmlLang },
    cuerpo: `
  <section class="seccion seccion--top contacto" id="contacto" aria-labelledby="contacto-t">
    <div class="wrap">
      <div class="contacto-cab">
        <div>
          <span class="kicker mono">${T.contactoKicker}</span>
          <h1 class="contacto-titulo" id="contacto-t">${T.contactoH1}</h1>
        </div>
        <p class="lead contacto-intro">${T.contactoIntro.map(esc).join('<br>')}</p>
      </div>
      <div class="contacto-grid">
        <ul class="areas-contacto" aria-label="${T.areasAria}">
          ${tarjetas}
        </ul>
        <form class="form-contacto" method="post" action="/api/contacto" data-form-contacto data-tipos="${esc(JSON.stringify(tipos))}">
          <input type="hidden" name="lang" value="${l}">
          <input type="hidden" name="volver" value="${RUTAS[l].contactoDesign}">
          <div class="form-trampa" aria-hidden="true"><label>${F.noCompletar} <input type="text" name="web" tabindex="-1" autocomplete="off"></label></div>
          <p class="fc-campo"><label class="sr-only" for="fc-nombre">${F.nombre}</label><input id="fc-nombre" name="nombre" type="text" placeholder="${F.nombre}" required maxlength="100" autocomplete="name"></p>
          <p class="fc-campo"><label class="sr-only" for="fc-correo">${F.correo}</label><input id="fc-correo" name="correo" type="email" placeholder="${F.correo}" required maxlength="200" autocomplete="email" inputmode="email"></p>
          <p class="fc-campo fc-ancho"><label class="sr-only" for="fc-area">${F.area}</label><select id="fc-area" name="area" required><option value="" disabled selected hidden>${F.area}</option>${opciones}</select></p>
          <p class="fc-campo fc-ancho fc-mensaje"><label class="sr-only" for="fc-mensaje">${F.mensaje}</label><textarea id="fc-mensaje" name="mensaje" placeholder="${F.mensaje}" required maxlength="5000" rows="5"></textarea></p>
          <div class="fc-pie fc-ancho">
            <button class="btn btn-accent btn-lg btn-block" type="submit" data-enviando="${esc(F.enviando)}">${F.enviar} →</button>
            <p class="fc-estado" role="status" aria-live="polite" data-form-estado></p>
          </div>
        </form>
      </div>
      <p class="nota contacto-privacidad">${T.privacidad} <a href="${RUTAS[l].legales}#privacidad">${LEGALES[l].verPrivacidad}</a></p>
    </div>
  </section>
  <section class="seccion contacto-mas">
    <div class="wrap contacto-mas-grid">
      <div>
        <h2 class="kicker mono">${F.otrasVias}</h2>
        <nav class="redes-lista" aria-label="${T.redes}">
          <a href="${SITIO.linkedin}" target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><span class="mono">/in/aironstudio ↗</span></a>
          <a href="${SITIO.instagram}" target="_blank" rel="noopener noreferrer"><span>Instagram</span><span class="mono">@_aironstudio ↗</span></a>
        </nav>
        <h2 class="kicker mono contacto-marcas">${GRUPO.textos[l].contacto.otra}</h2>
        <nav class="redes-lista" aria-label="${GRUPO.textos[l].contacto.otra}">
          <a href="${RUTAS[l].contacto}"><span>${GRUPO.textos[l].contacto.todas}</span><span class="mono">AIRON Group →</span></a>
        </nav>
      </div>
      <div class="contacto-pasos">
        <h2 class="kicker mono">${T.pasosTitulo}</h2>
        <ol>${T.pasos.map(([t, d], i) => `<li><span class="mono num">${num(i)}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>
      </div>
    </div>
  </section>
`,
  });
}

// Legales: privacidad, herramientas y derechos de autor (textos en src/data/legales.mjs)
function paginaLegales(l) {
  const L = LEGALES[l];
  const R = RUTAS[l];
  const atajos = (t) =>
    t.replace('{contacto}', `<a href="${R.contactoDesign}">${L.contacto}</a>`).replace('{licencias}', `<a href="/ia/LICENCIAS.txt">${L.licencias}</a>`);
  const bloque = (b) => (Array.isArray(b) ? `<ul>${b.map((x) => `<li>${atajos(x)}</li>`).join('')}</ul>` : `<p>${atajos(b)}</p>`);
  const indice = L.secciones.map((s) => `<li><a href="#${s.id}">${esc(s.titulo)}</a></li>`).join('');
  const secciones = L.secciones
    .map((s, i) => `<section class="legal-seccion" id="${s.id}" aria-labelledby="${s.id}-t">
        <h2 class="legal-titulo" id="${s.id}-t"><span class="mono num">${num(i)}</span> ${esc(s.titulo)}</h2>
        ${s.bloques.map(bloque).join('\n        ')}
      </section>`)
    .join('\n      ');
  return pagina(l, {
    clave: 'legales',
    titulo: L.titulo,
    activo: 'legales',
    descripcion: L.desc,
    datos: { '@type': 'WebPage', name: L.titulo, description: L.desc, url: `${SITIO.url}${R.legales}`, inLanguage: TXT[l].htmlLang, dateModified: '2026-09-28' },
    cuerpo: `
  <section class="page-head">
    <div class="wrap page-head-in">
      <div>
        <span class="kicker mono">${L.kicker}</span>
        <h1 class="page-title page-title--md">${L.h1}</h1>
      </div>
      <p class="lead">${L.lead}<br><span class="nota mono">${L.actualizado}: ${ACTUALIZADO[l]}</span></p>
    </div>
  </section>
  <section class="seccion seccion--top">
    <div class="wrap legal">
      <nav class="legal-indice" aria-label="${L.indice}">
        <span class="kicker mono">${L.indice}</span>
        <ol>${indice}</ol>
      </nav>
      <div class="legal-texto">
      ${secciones}
      </div>
    </div>
  </section>
`,
  });
}

function gracias(l) {
  const T = TXT[l];
  return pagina(l, {
    clave: 'gracias',
    titulo: T.gracias.titulo,
    cuerpo: `
  <section class="seccion seccion--top simple">
    <div class="wrap">
      <h1 class="page-title">${T.gracias.h1}</h1>
      <p class="lead">${T.gracias.texto}</p>
      <div class="btn-row"><a class="btn btn-dark btn-lg" href="${RUTAS[l].inicio}">${T.volverInicio}</a><a class="btn btn-outline btn-lg" href="${trabajosHome(l)}">${T.verProyectos}</a></div>
    </div>
  </section>
`,
  });
}

// Página de error: una sola para los dos idiomas.
function noEncontrada() {
  return pagina('es', {
    clave: 'inicio',
    titulo: 'Página no encontrada · Page not found',
    cuerpo: `
  <section class="seccion seccion--top simple">
    <div class="wrap">
      <h1 class="page-title">Ups.</h1>
      <p class="lead">Esta página no existe o cambió de lugar.<br><span lang="en">This page doesn’t exist or has moved.</span></p>
      <div class="btn-row"><a class="btn btn-dark btn-lg" href="/">Volver al inicio</a><a class="btn btn-outline btn-lg" href="/en/" lang="en">Back to home</a></div>
    </div>
  </section>
`,
  });
}

// ---------- escritura ----------
const compactar = (html) => html.replace(/\n\s+/g, '\n');

// Flechas de texto (→ ↗ ←) dentro de enlaces y botones: se envuelven para animarlas al pasar el mouse
const conFlechas = (h) =>
  h
    .replace(/ →(?=<\/a>|<\/button>)/g, ' <span class="flecha" aria-hidden="true">→</span>')
    .replace(/ ↗(?=<\/span><\/a>|<\/a>)/g, ' <span class="flecha flecha--ext" aria-hidden="true">↗</span>')
    .replace(/(<a [^>]*>)← /g, '$1<span class="flecha flecha--atras" aria-hidden="true">←</span> ');
// Cada transición de portada (data-vt) puede aparecer una sola vez por página; si se repite, el navegador la anula
const sinVtRepetidos = (h) => {
  const vistos = new Set();
  return h.replace(/ data-vt="([^"]+)"/g, (m, id) => (vistos.has(id) ? '' : (vistos.add(id), m)));
};

function escribir(ruta, contenido) {
  const destino = join(OUT, ruta);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, ruta.endsWith('.html') ? compactar(sinVtRepetidos(conFlechas(conTilde(contenido)))) : contenido);
}

function conHuella(ruta) {
  const archivo = join(OUT, ruta);
  const huella = createHash('sha256').update(readFileSync(archivo)).digest('hex').slice(0, 10);
  const nueva = ruta.replace(/(\.\w+)$/, `.${huella}$1`);
  renameSync(archivo, join(OUT, nueva));
  return '/' + nueva;
}

rmSync(OUT, { recursive: true, force: true });
cpSync('src/static', OUT, { recursive: true });
ASSETS.css = conHuella('css/styles.css');
ASSETS.js = conHuella('js/main.js');
ASSETS.vt = conHuella('js/transiciones.js');
ASSETS.tema = conHuella('js/tema.js');

const archivo = (ruta) => `${ruta.replace(/^\//, '')}index.html`;
const paraMapa = [];
for (const l of IDIOMAS) {
  const proyectos = proyectosEn(l);
  const R = RUTAS[l];
  const paginas = [
    [R.inicio, inicio(l)],
    [R.design, design(l, proyectos)],
    [R.proyectos, listado(l, proyectos)],
    ...proyectos.filter((p) => !p.externo && !esMuro(p)).map((p, i, internos) => [rutaDe(l, 'proyecto', p.slug), detalle(l, internos, p, i)]),
    [R.murales, murales(l, proyectos)],
    [R.tarifarios, paginaTarifarios(l)],
    [R.calculadora, paginaCalculadora(l)],
    [R.tarifarioDiseno, paginaTarifarioDiseno(l)],
    [R.unicode, paginaUnicode(l)],
    [R.mayusculas, paginaMayusculas(l)],
    [R.png, paginaPng(l)],
    [R.estudio, estudio(l, proyectos)],
    [R.contacto, contactoMarcas(l)],
    [R.contactoDesign, contacto(l)],
    [R.legales, paginaLegales(l)],
  ];
  for (const [ruta, html] of paginas) {
    escribir(archivo(ruta), html);
    paraMapa.push(ruta);
  }
  escribir(archivo(R.gracias), gracias(l));
}
escribir('404.html', noEncontrada());

escribir(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paraMapa.map((ruta) => `  <url><loc>${SITIO.url}${ruta}</loc></url>`).join('\n')}
</urlset>
`
);
escribir('robots.txt', `User-agent: *\nAllow: /\nDisallow: /gracias/\nDisallow: /en/thanks/\n\nSitemap: ${SITIO.url}/sitemap.xml\n`);

console.log(`Listo: ${paraMapa.length + 3} páginas generadas en ${OUT}/ (español e inglés)`);

