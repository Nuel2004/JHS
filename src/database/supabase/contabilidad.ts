import { supabaseClient } from './Client';

// Contabilidad manual de la cofradía (gastos de tienda y movimientos del balance).
// Antes se guardaba en localStorage, así que solo la veía el navegador que la apuntó.
// Ahora vive en Supabase (tablas gastos_tienda y movimientos_contables, solo admin por RLS).

export interface GastoTiendaRow {
  id: string;
  concepto: string;
  importe: number;
  fecha: string;
  categoria: string;
}

export interface MovimientoRow {
  id: string;
  tipo: 'ingreso' | 'gasto';
  concepto: string;
  persona: string;
  importe: number;
  fecha: string;
  categoria: string;
}

const LEGACY_GASTOS = 'jhs_gastos_tienda';
const LEGACY_MOVIMIENTOS = 'jhs_movimientos';

function leerLegacy<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

/** Sube a la base de datos lo que hubiera en localStorage de este navegador (una sola vez). */
async function migrarLegacy(): Promise<void> {
  const gastos = leerLegacy<GastoTiendaRow>(LEGACY_GASTOS);
  if (gastos.length) {
    const { error } = await supabaseClient.from('gastos_tienda').upsert(
      gastos.map(({ id, concepto, importe, fecha, categoria }) => ({ id, concepto, importe, fecha, categoria })),
      { onConflict: 'id', ignoreDuplicates: true },
    );
    if (!error) localStorage.removeItem(LEGACY_GASTOS);
  }
  const movs = leerLegacy<MovimientoRow>(LEGACY_MOVIMIENTOS);
  if (movs.length) {
    const { error } = await supabaseClient.from('movimientos_contables').upsert(
      movs.map(({ id, tipo, concepto, persona, importe, fecha, categoria }) => ({
        id, tipo, concepto, persona: persona ?? '', importe, fecha, categoria,
      })),
      { onConflict: 'id', ignoreDuplicates: true },
    );
    if (!error) localStorage.removeItem(LEGACY_MOVIMIENTOS);
  }
}

const num = <T extends { importe: number | string }>(r: T) => ({ ...r, importe: Number(r.importe) });

export const contabilidad = {
  async cargar(): Promise<{ gastos: GastoTiendaRow[]; movimientos: MovimientoRow[]; error?: string }> {
    await migrarLegacy();
    const [g, m] = await Promise.all([
      supabaseClient.from('gastos_tienda').select('id, concepto, importe, fecha, categoria').order('fecha', { ascending: false }),
      supabaseClient.from('movimientos_contables').select('id, tipo, concepto, persona, importe, fecha, categoria').order('fecha'),
    ]);
    const error = g.error?.message ?? m.error?.message;
    return {
      gastos: (g.data ?? []).map(num) as GastoTiendaRow[],
      movimientos: (m.data ?? []).map(num) as MovimientoRow[],
      error,
    };
  },

  async crearGasto(datos: Omit<GastoTiendaRow, 'id'>): Promise<{ data?: GastoTiendaRow; error?: string }> {
    const { data, error } = await supabaseClient
      .from('gastos_tienda').insert(datos).select('id, concepto, importe, fecha, categoria').single();
    return error ? { error: error.message } : { data: num(data) as GastoTiendaRow };
  },

  async borrarGasto(id: string): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('gastos_tienda').delete().eq('id', id);
    return error ? { error: error.message } : {};
  },

  async crearMovimiento(datos: Omit<MovimientoRow, 'id'>): Promise<{ data?: MovimientoRow; error?: string }> {
    const { data, error } = await supabaseClient
      .from('movimientos_contables').insert(datos).select('id, tipo, concepto, persona, importe, fecha, categoria').single();
    return error ? { error: error.message } : { data: num(data) as MovimientoRow };
  },

  async borrarMovimiento(id: string): Promise<{ error?: string }> {
    const { error } = await supabaseClient.from('movimientos_contables').delete().eq('id', id);
    return error ? { error: error.message } : {};
  },
};
