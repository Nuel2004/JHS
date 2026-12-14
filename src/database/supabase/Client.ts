/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

// Único cliente del navegador. Usa SIEMPRE la clave pública (anon / publishable):
// los permisos los decide la base de datos con RLS (ver supabase/migrations).
// Lo que necesita privilegios (crear o borrar usuarios, pagos) va por Edge Functions,
// que comprueban en el servidor quién hace la petición.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el entorno.');
}

// Freno por si alguien vuelve a poner la clave secreta en el front.
function esClaveSecreta(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true;
  try {
    const payload = JSON.parse(atob(key.split('.')[1] ?? ''));
    return payload?.role === 'service_role';
  } catch {
    return false;
  }
}

if (esClaveSecreta(anonKey)) {
  throw new Error(
    'VITE_SUPABASE_ANON_KEY contiene una clave secreta (service_role). ' +
    'Usa la clave anon/publishable: la secreta solo va en las Edge Functions.'
  );
}

export const supabaseClient = createClient(url, anonKey);

/** Invoca una Edge Function y devuelve el mensaje de error del servidor si lo hay. */
export async function invocarFuncion<T>(nombre: string, body: unknown): Promise<T> {
  const { data, error } = await supabaseClient.functions.invoke(nombre, { body: body as Record<string, unknown> });
  if (error) {
    let mensaje = error.message;
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try {
        const cuerpo = await ctx.json();
        if (cuerpo?.error) mensaje = cuerpo.error;
      } catch { /* respuesta sin JSON */ }
    }
    throw new Error(mensaje);
  }
  if (data && typeof data === 'object' && 'error' in data && (data as { error?: string }).error) {
    throw new Error((data as { error: string }).error);
  }
  return data as T;
}
