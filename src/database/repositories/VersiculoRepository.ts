import type { Versiculo, VersiculoCreate } from '../../interfaces/Versiculo';

export interface VersiculoRepository {
  /** Versículos publicados, ordenados por colección y orden */
  obtenerPublicados(): Promise<{ data?: Versiculo[]; error?: string }>;

  /** Todos, incluidos los no publicados — solo admin */
  obtenerTodos(): Promise<{ data?: Versiculo[]; error?: string }>;

  crear(v: VersiculoCreate): Promise<{ error?: string }>;
  editar(id: number, cambios: Partial<VersiculoCreate>): Promise<{ error?: string }>;
  eliminar(id: number): Promise<{ error?: string }>;
}
