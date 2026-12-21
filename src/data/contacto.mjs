// Áreas de contacto de VEKTOR9 (2026-11-23). El contacto de las otras marcas está en grupo.json. UNA sola lista: de acá salen las tarjetas
// de /contacto/, las opciones del desplegable y el asunto de cada correo (worker/contacto.mjs).
// - id: lo que manda el formulario (campo «area").
// - correo: la dirección del área (creada en Email Routing de vektor9.com.ar desde 2026-12-21; reenvía a la casilla del estudio. Las viejas @aironstudio.com.ar siguen funcionando).
//   Es la que abre la tarjeta sin JavaScript.
// - asunto: cómo empieza el asunto del correo (siempre en español: lo lee el studio).
// - tipos: los ?tipo=… de los enlaces viejos de la web que caen en esta área.
// - es / en: el nombre visible en cada idioma.
// La última («Otra consulta») es la que se usa si llega un id que no existe.
// Íconos de cada área: ICONOS_CONTACTO en build.mjs.

export const AREAS_CONTACTO = [
  {
    id: 'proyecto',
    correo: 'proyectos@vektor9.com.ar',
    asunto: 'Proyecto de diseño',
    es: 'Proyecto de diseño',
    en: 'Design project',
    tipos: ['integral', 'logos', 'branding', 'grafica', 'aplicada', 'redes', 'ploteo', 'flyers', 'musical', 'motion', 'foto', 'ilustracion'],
  },
  { id: 'web', correo: 'web@vektor9.com.ar', asunto: 'Diseño web', es: 'Diseño web y sistemas', en: 'Web design & systems', tipos: ['web', 'sistemas'] },
  { id: 'mural', correo: 'murales@vektor9.com.ar', asunto: 'Murales', es: 'Murales', en: 'Murals', tipos: ['mural', 'urbano'] },
  { id: 'equipo', correo: 'equipo@vektor9.com.ar', asunto: 'Equipo', es: 'Sumate al equipo', en: 'Join the team', tipos: ['equipo'] },
  { id: 'prensa', correo: 'prensa@vektor9.com.ar', asunto: 'Prensa y alianzas', es: 'Prensa y alianzas', en: 'Press & partnerships', tipos: ['prensa'] },
  { id: 'consulta', correo: 'hola@vektor9.com.ar', asunto: 'Consulta', es: 'Otra consulta', en: 'Other question', tipos: ['otro'] },
];
