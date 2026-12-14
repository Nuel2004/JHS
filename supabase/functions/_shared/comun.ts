import { createClient, type SupabaseClient } from 'jsr:@supabase/supabase-js@2';

// Orígenes que pueden llamar a las funciones desde el navegador.
// SITE_URL (secreto de la función) es la web de producción; se admiten varias separadas por comas.
const ORIGENES = (Deno.env.get('SITE_URL') ?? 'https://www.cofradiajhsmontijo.es,https://jhs-woad.vercel.app')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
const ORIGENES_DEV = ['http://localhost:5173', 'http://127.0.0.1:5173'];

export function origenPermitido(req: Request): string {
  const origin = (req.headers.get('origin') ?? '').replace(/\/$/, '');
  if (ORIGENES.includes(origin) || ORIGENES_DEV.includes(origin)) return origin;
  return ORIGENES[0];
}

export function cors(req: Request): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origenPermitido(req),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), 'Content-Type': 'application/json' },
  });
}

// Claves nuevas (sb_secret_ / sb_publishable_) si existen; si no, las legacy.
function claveNueva(variable: string): string | undefined {
  try {
    return (JSON.parse(Deno.env.get(variable) ?? '{}') as Record<string, string>)['default'];
  } catch {
    return undefined;
  }
}
export const CLAVE_SECRETA = claveNueva('SUPABASE_SECRET_KEYS') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
export const CLAVE_PUBLICA = claveNueva('SUPABASE_PUBLISHABLE_KEYS') ?? Deno.env.get('SUPABASE_ANON_KEY')!;

/** Cliente con privilegios de servicio: solo existe en el servidor. */
export function clienteServicio(): SupabaseClient {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    CLAVE_SECRETA,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export interface Llamante {
  authId: string;
  hermanoId: number;
  rol: 'hermano' | 'admin' | 'superadmin';
  estado: string;
}

/** Comprueba el JWT de la petición y devuelve el hermano que llama, o null. */
export async function obtenerLlamante(req: Request, admin: SupabaseClient): Promise<Llamante | null> {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: hermano } = await admin
    .from('hermanos')
    .select('id, rol, estado')
    .eq('auth_id', data.user.id)
    .maybeSingle();
  if (!hermano) return null;
  return { authId: data.user.id, hermanoId: hermano.id, rol: hermano.rol, estado: hermano.estado };
}

export const esAdmin = (l: Llamante | null) => !!l && (l.rol === 'admin' || l.rol === 'superadmin');

export function mensajeError(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
