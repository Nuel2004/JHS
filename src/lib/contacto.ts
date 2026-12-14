// Datos de contacto de la cofradía, en un solo sitio.
// Lo que valga null no se muestra en la web (mejor nada que un dato falso).
export const CONTACTO = {
  email: 'hermandad@jhsmontijo.es' as string | null, // PENDIENTE: confirmar el correo real
  telefono: null as string | null,                    // p. ej. '+34 924 000 000'
  whatsapp: null as string | null,                    // solo dígitos con prefijo, p. ej. '34600000000'
  direccion: 'Parroquia de San Pedro Apóstol\nMontijo (Badajoz)',
};
