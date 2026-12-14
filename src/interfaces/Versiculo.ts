export interface Versiculo {
  id: number;
  coleccion: string;
  referencia: string;
  texto: string;
  nota: string | null;
  orden: number;
  publicado: boolean;
}

export type VersiculoCreate = Omit<Versiculo, 'id'>;
