import { supabaseClient, invocarFuncion } from './Client';
import { traducirError, mensajeDe } from '@/lib/utils';
import type { HermanoRepository, RegistroDatos, EditarHermanoDatos, CrearPorAdminDatos } from '../repositories/HermanoRepository';
import type { Hermano, SessionHermano } from '../../interfaces/Hermano';

export class SupabaseHermanoRepository implements HermanoRepository {

  async registrar(datos: RegistroDatos): Promise<{ success: boolean; error?: string }> {
    try {
      const camposRequeridos: [string | undefined, string][] = [
        [datos.nombre?.trim(), 'El nombre es obligatorio'],
        [datos.apellidos?.trim(), 'Los apellidos son obligatorios'],
        [datos.email?.trim(), 'El email es obligatorio'],
        [datos.password, 'La contraseña es obligatoria'],
        [datos.telefono?.trim(), 'El teléfono es obligatorio'],
        [datos.direccion?.trim(), 'La dirección es obligatoria'],
        [datos.fecha_nacimiento?.trim(), 'La fecha de nacimiento es obligatoria'],
        [datos.genero, 'El género es obligatorio'],
      ];
      for (const [valor, mensaje] of camposRequeridos) {
        if (!valor) throw new Error(mensaje);
      }

      // El alta la hace la Edge Function "registrar-hermano" (necesita service_role)
      const form = new FormData();
      form.append('email', datos.email.trim());
      form.append('password', datos.password);
      form.append('nombre', datos.nombre);
      form.append('apellidos', datos.apellidos);
      form.append('genero', datos.genero);
      form.append('direccion', datos.direccion);
      form.append('fecha_nacimiento', datos.fecha_nacimiento);
      form.append('telefono', datos.telefono);
      form.append('bautizado', String(datos.bautizado));
      form.append('quiere_ser_hermano', String(datos.quiere_ser_hermano));
      if (datos.bautizado && datos.foto_bautismo) form.append('foto_bautismo', datos.foto_bautismo);

      await invocarFuncion('registrar-hermano', form);
      return { success: true };
    } catch (error) {
      return { success: false, error: traducirError(mensajeDe(error)) };
    }
  }

  async login(email: string, password: string): Promise<{ data?: SessionHermano; error?: string }> {
    try {
      const { data: authData, error: authError } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      if (!authData.user) throw new Error('Usuario no encontrado.');

      const { data: hermano, error: hermanoError } = await supabaseClient
        .from('hermanos').select('*').eq('auth_id', authData.user.id).maybeSingle();

      if (hermanoError) { await supabaseClient.auth.signOut(); throw hermanoError; }
      if (!hermano) {
        // Registro a medias: "registrar-hermano" lo limpia si vuelve a registrarse con la misma contraseña
        await supabaseClient.auth.signOut();
        throw new Error('Tu registro anterior no se completó correctamente. Ya puedes volver a registrarte con el mismo correo.');
      }

      return { data: { user: { id: authData.user.id, email: authData.user.email! }, hermano } };
    } catch (error) {
      return { error: traducirError(mensajeDe(error)) };
    }
  }

  async logout(): Promise<{ error?: string }> {
    const { error } = await supabaseClient.auth.signOut();
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async obtenerPorAuthId(authId: string): Promise<{ data?: Hermano; error?: string }> {
    try {
      const { data, error } = await supabaseClient.from('hermanos').select('*').eq('auth_id', authId).single();
      if (error) throw error;
      return { data };
    } catch (error) {
      return { error: traducirError(mensajeDe(error)) };
    }
  }

  async obtenerTodos(): Promise<{ data?: Hermano[]; error?: string }> {
    try {
      const { data, error } = await supabaseClient.from('hermanos').select('*').order('apellidos', { ascending: true });
      if (error) throw error;
      return { data };
    } catch (error) {
      return { error: traducirError(mensajeDe(error)) };
    }
  }

  async actualizarPreferencia(hermanoId: number, preferencia: string): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('hermanos').update({ preferencia_paso: preferencia }).eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async marcarPagoPresencial(hermanoId: number): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('hermanos').update({ pago_presencial: true, estado: 'activo', es_cofrade: true }).eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async activarCofrade(hermanoId: number): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('hermanos').update({ estado: 'activo', es_cofrade: true }).eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async editarHermano(hermanoId: number, datos: EditarHermanoDatos): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('hermanos').update(datos).eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async darDeBaja(hermanoId: number): Promise<{ error?: string }> {
    const { error } = await supabaseClient
      .from('hermanos')
      .update({ estado: 'baja', es_cofrade: false })
      .eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async cambiarRol(hermanoId: number, rol: import('../../interfaces/Hermano').RolUsuario): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('hermanos').update({ rol }).eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async crearPorAdmin(datos: CrearPorAdminDatos): Promise<{ error?: string }> {
    try {
      await invocarFuncion('admin-usuarios', { accion: 'crear', datos });
      return {};
    } catch (error) {
      return { error: traducirError(mensajeDe(error)) };
    }
  }

  async eliminar(hermanoId: number): Promise<{ error?: string }> {
    try {
      await invocarFuncion('admin-usuarios', { accion: 'eliminar', hermano_id: hermanoId });
      return {};
    } catch (error) {
      return { error: traducirError(mensajeDe(error)) };
    }
  }

  /** Sube la fe de bautismo al bucket privado y devuelve la RUTA (no una URL pública). */
  async subirFotoBautismo(authId: string, file: File): Promise<{ url?: string; error?: string }> {
    const ext = (file.name.split('.').pop() ?? 'jpg').toLowerCase();
    const path = `${authId}/bautismo.${ext}`;
    const { error } = await supabaseClient.storage
      .from('bautismos')
      .upload(path, file, { upsert: true, contentType: file.type || undefined });
    if (error) return { error: traducirError(error.message) };
    return { url: path };
  }

  /** URL temporal (10 min) para ver una fe de bautismo. Admite rutas y URLs antiguas. */
  async urlFirmadaBautismo(valor: string): Promise<string | null> {
    const ruta = valor.includes('/bautismos/') ? valor.split('/bautismos/')[1] : valor;
    const { data, error } = await supabaseClient.storage.from('bautismos').createSignedUrl(ruta, 600);
    return error ? null : data.signedUrl;
  }

  async verificarBautismo(hermanoId: number, verificado: boolean): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('hermanos').update({ bautismo_verificado: verificado }).eq('id', hermanoId);
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async recuperarPassword(email: string): Promise<{ error?: string }> {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error?.message ? traducirError(error.message) : undefined };
  }

  async actualizarPassword(password: string): Promise<{ error?: string }> {
    const { error } = await supabaseClient.auth.updateUser({ password });
    return { error: error?.message ? traducirError(error.message) : undefined };
  }
}
