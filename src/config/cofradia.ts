// ─────────────────────────────────────────────────────────────────────────────
// Datos de la cofradía. Es el ÚNICO archivo que hay que tocar para montar la web
// para otra hermandad (ver docs/NUEVA-COFRADIA.md). El resto del código lee de aquí.
// Lo que valga null no se muestra en la web (mejor nada que un dato falso).
// ─────────────────────────────────────────────────────────────────────────────

export const COFRADIA = {
  /** Nombre completo, sin "Cofradía" delante */
  nombre: 'Jesús Salvador de los Hombres',
  /** Nombre corto para títulos y cabeceras */
  nombreCorto: 'Jesús Salvador',
  /** Siglas o monograma */
  siglas: 'JHS',
  /** Cómo se la conoce popularmente (puede ser null) */
  apodo: 'La Burrita' as string | null,
  tipo: 'Cofradía',
  anioFundacion: 1981,
  localidad: 'Montijo',
  provincia: 'Badajoz',
  parroquia: 'Parroquia de San Pedro Apóstol',

  contacto: {
    email: 'hermandad@jhsmontijo.es' as string | null, // PENDIENTE: confirmar el correo real
    telefono: null as string | null,                    // p. ej. '+34 924 000 000'
    whatsapp: null as string | null,                    // solo dígitos con prefijo, p. ej. '34600000000'
  },

  redes: {
    instagram: 'https://www.instagram.com/cofradiajhs/' as string | null,
    facebook: 'https://www.facebook.com/cofradiajhs' as string | null,
  },

  /** Traducción de la Biblia de los versículos del Libro de la Palabra (null = no se muestra).
   *  PENDIENTE: que la junta elija una traducción católica (ver estudio de mejoras). */
  traduccionBiblia: null as string | null,

  /** Cuota anual en euros. Debe coincidir con CUOTA_ANUAL_CENTIMOS de la Edge Function. */
  cuotaAnual: Number(import.meta.env.VITE_CUOTA_ANUAL_EUR ?? 10),
} as const;

export const NOMBRE_COMPLETO = `${COFRADIA.tipo} ${COFRADIA.nombre}`;
export const LUGAR = `${COFRADIA.localidad}, ${COFRADIA.provincia}`;
