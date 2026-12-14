import { supabaseClient } from './Client';
import { traducirError, mensajeDe } from '@/lib/utils';
import type { VersiculoRepository } from '../repositories/VersiculoRepository';
import type { Versiculo, VersiculoCreate } from '../../interfaces/Versiculo';

export class SupabaseVersiculoRepository implements VersiculoRepository {

  private async listar(soloPublicados: boolean): Promise<{ data?: Versiculo[]; error?: string }> {
    try {
      let q = supabaseClient.from('versiculos').select('*');
      if (soloPublicados) q = q.eq('publicado', true);
      const { data, error } = await q.order('coleccion').order('orden').order('id');
      if (error) throw error;
      return { data };
    } catch (error) {
      return { error: traducirError(mensajeDe(error)) };
    }
  }

  obtenerPublicados() { return this.listar(true); }
  obtenerTodos() { return this.listar(false); }

  async crear(v: VersiculoCreate): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('versiculos').insert([v]);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async editar(id: number, cambios: Partial<VersiculoCreate>): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('versiculos').update(cambios).eq('id', id);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async eliminar(id: number): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('versiculos').delete().eq('id', id);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }
}
