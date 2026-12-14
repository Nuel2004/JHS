// Datos de contacto de la cofradía. Se configuran en src/config/cofradia.ts.
import { COFRADIA } from '@/config/cofradia';

export const CONTACTO = {
  ...COFRADIA.contacto,
  direccion: `${COFRADIA.parroquia}\n${COFRADIA.localidad} (${COFRADIA.provincia})`,
};
