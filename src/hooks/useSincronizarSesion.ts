import { useEffect } from 'react';
import { supabaseClient } from '@/database/supabase/Client';
import { useAuthStore } from '@/stores/authStore';
import type { Hermano } from '@/interfaces/Hermano';

/** Lee de nuevo la ficha del hermano conectado y actualiza la sesión guardada. */
export async function refrescarHermano(): Promise<Hermano | null> {
  const { data: { session } } = await supabaseClient.auth.getSession();
  const store = useAuthStore.getState();
  if (!session) {
    if (store.isAuthenticated) store.clearSession();
    return null;
  }
  const { data: hermano } = await supabaseClient
    .from('hermanos').select('*').eq('auth_id', session.user.id).maybeSingle();
  if (!hermano) {
    store.clearSession();
    return null;
  }
  store.setSession({ user: { id: session.user.id, email: session.user.email ?? hermano.email }, hermano });
  return hermano as Hermano;
}

/**
 * Mantiene la sesión guardada (zustand) alineada con Supabase:
 * - si la sesión de Supabase ha caducado o se cierra, se limpia;
 * - al cargar la web se vuelven a leer rol y estado (por si un admin los cambió).
 */
export function useSincronizarSesion() {
  useEffect(() => {
    if (useAuthStore.getState().isAuthenticated) void refrescarHermano();
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && useAuthStore.getState().isAuthenticated) {
        useAuthStore.getState().clearSession();
      }
    });
    return () => subscription.unsubscribe();
  }, []);
}
