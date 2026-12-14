// ─────────────────────────────────────────────────────────────────────────────
// Libro de la Palabra: colecciones (las cintas del libro) y versículos de muestra.
//
// Los versículos de verdad viven en la tabla `versiculos` de Supabase y los edita
// la junta desde /admin/palabra. Esta lista solo se usa mientras la tabla esté vacía
// o no responda, para que la web nunca enseñe un hueco.
//
// PENDIENTE: los textos de muestra hay que fijarlos con la traducción católica que
// elija la Hermandad (ver COFRADIA.traduccionBiblia).
// ─────────────────────────────────────────────────────────────────────────────
import type { Versiculo } from '@/interfaces/Versiculo';

export interface Coleccion {
  id: string;
  /** Texto corto de la cinta */
  cinta: string;
  titulo: string;
  descripcion: string;
  color: string;
}

/** Colecciones con versículos en la base de datos, en el orden de las cintas. */
export const COLECCIONES: Coleccion[] = [
  { id: 'ramos',     cinta: 'Ramos',     titulo: 'Entrada en Jerusalén', descripcion: 'El misterio que saca a la calle nuestro paso.', color: '#9E1B1B' },
  { id: 'pasion',    cinta: 'Pasión',    titulo: 'Pasión y cruz',        descripcion: 'Del Domingo de Ramos al Viernes Santo.',        color: '#5B2A5E' },
  { id: 'esperanza', cinta: 'Esperanza', titulo: 'Esperanza',            descripcion: 'Para los días corrientes del año.',             color: '#4E6B2F' },
];

/** Cintas especiales que no vienen de la base de datos */
export const CINTA_HOY: Coleccion = { id: 'hoy', cinta: 'Hoy', titulo: 'Versículo del día', descripcion: 'Cada día el libro se abre por una página distinta.', color: '#C8972B' };
export const CINTA_GUARDADOS: Coleccion = { id: 'guardados', cinta: 'Guardados', titulo: 'Tus guardados', descripcion: 'Los versículos que marques con «Guardar» se quedan aquí, en este dispositivo.', color: '#2F4A5E' };

const m = (id: number, coleccion: string, orden: number, referencia: string, texto: string, nota: string | null = null): Versiculo =>
  ({ id: -id, coleccion, orden, referencia, texto, nota, publicado: true });

export const VERSICULOS_MUESTRA: Versiculo[] = [
  m(1, 'ramos', 1, 'Zacarías 9, 9', 'Alégrate, hija de Sion; canta, hija de Jerusalén; mira a tu rey que viene a ti, justo y victorioso, humilde y montado en un asno.', 'Quinientos años antes ya se anunciaba cómo vendría el Rey: sin caballo de guerra, a lomos de una borrica.'),
  m(2, 'ramos', 2, 'Mateo 21, 2-3', 'Id a la aldea de enfrente, encontraréis enseguida una borrica atada con su pollino; desatadlos y traédmelos.', 'El Señor pide prestado lo más humilde de la aldea. Así empieza la Burrita.'),
  m(3, 'ramos', 3, 'Mateo 21, 8', 'La multitud alfombró el camino con sus mantos; otros cortaban ramas de árboles y alfombraban la calzada.', 'Las palmas y los olivos que llevamos cada Domingo de Ramos repiten este gesto.'),
  m(4, 'ramos', 4, 'Mateo 21, 9', '¡Hosanna al Hijo de David! ¡Bendito el que viene en nombre del Señor! ¡Hosanna en las alturas!', 'Hosanna quiere decir «sálvanos». Es el mismo grito que se canta en cada Misa, en el Santo.'),
  m(5, 'ramos', 5, 'Juan 12, 13', 'Tomaron ramos de palmera y salieron a su encuentro gritando: ¡Hosanna! ¡Bendito el que viene en nombre del Señor, el Rey de Israel!'),
  m(6, 'ramos', 6, 'Lucas 19, 40', 'Os digo que, si estos callan, gritarán las piedras.', 'Respuesta de Jesús a quienes querían acallar a la gente.'),
  m(7, 'ramos', 7, 'Mateo 21, 10-11', 'Al entrar en Jerusalén, toda la ciudad se sobresaltó preguntando: ¿Quién es este? La gente decía: Es el profeta Jesús, de Nazaret de Galilea.', 'Montijo hace la misma pregunta cuando el paso dobla la esquina.'),
  m(8, 'pasion', 1, 'Isaías 53, 5', 'Él fue traspasado por nuestras rebeliones, triturado por nuestros crímenes. Nuestro castigo saludable cayó sobre él, sus cicatrices nos curaron.'),
  m(9, 'pasion', 2, 'Filipenses 2, 8', 'Se humilló a sí mismo, hecho obediente hasta la muerte, y una muerte de cruz.', 'Se lee en la Misa del Domingo de Ramos, después de la procesión.'),
  m(10, 'pasion', 3, 'Juan 15, 13', 'Nadie tiene amor más grande que el que da la vida por sus amigos.'),
  m(11, 'pasion', 4, 'Lucas 23, 46', 'Padre, a tus manos encomiendo mi espíritu.'),
  m(12, 'esperanza', 1, 'Salmo 23, 1', 'El Señor es mi pastor, nada me falta.'),
  m(13, 'esperanza', 2, 'Mateo 11, 28', 'Venid a mí todos los que estáis cansados y agobiados, y yo os aliviaré.'),
  m(14, 'esperanza', 3, 'Juan 11, 25', 'Yo soy la resurrección y la vida: el que cree en mí, aunque haya muerto, vivirá.'),
  m(15, 'esperanza', 4, 'Romanos 8, 31', 'Si Dios está con nosotros, ¿quién estará contra nosotros?'),
  m(16, 'esperanza', 5, 'Isaías 41, 10', 'No temas, que yo estoy contigo; no te angusties, que yo soy tu Dios.'),
];

/** Domingo de Pascua (algoritmo gregoriano anónimo), en hora local */
export function domingoDePascua(anio: number): Date {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, mm = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * mm + 114) / 31), dia = ((h + l - 7 * mm + 114) % 31) + 1;
  return new Date(anio, mes - 1, dia);
}

const soloFecha = (f: Date) => new Date(f.getFullYear(), f.getMonth(), f.getDate());

/** Próximo Domingo de Ramos (hoy incluido) y días que faltan */
export function proximoDomingoDeRamos(hoy = new Date()): { fecha: Date; dias: number } {
  const h = soloFecha(hoy);
  let ramos = domingoDePascua(h.getFullYear());
  ramos.setDate(ramos.getDate() - 7);
  if (ramos < h) { ramos = domingoDePascua(h.getFullYear() + 1); ramos.setDate(ramos.getDate() - 7); }
  return { fecha: ramos, dias: Math.round((ramos.getTime() - h.getTime()) / 864e5) };
}

/** Versículo del día: igual para todos en la misma fecha. En Semana Santa, solo de la colección «ramos». */
export function versiculoDelDia(lista: Versiculo[], hoy = new Date()): Versiculo | undefined {
  if (!lista.length) return undefined;
  const { dias } = proximoDomingoDeRamos(hoy);
  const semanaSanta = dias <= 7 ? lista.filter(v => v.coleccion === 'ramos') : [];
  const pool = semanaSanta.length ? semanaSanta : lista;
  const h = soloFecha(hoy);
  const diaDelAnio = Math.floor((h.getTime() - new Date(h.getFullYear(), 0, 0).getTime()) / 864e5);
  return pool[diaDelAnio % pool.length];
}

export const fechaLarga = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
