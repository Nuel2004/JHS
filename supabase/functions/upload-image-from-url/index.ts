// Descarga una imagen de una URL y la guarda en Storage. Solo admin.
import { clienteServicio, cors, esAdmin, json, mensajeError, obtenerLlamante } from '../_shared/comun.ts';

const BUCKETS = ['noticias', 'productos'];
const MAX_BYTES = 5 * 1024 * 1024;
const EXT: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif',
};

function urlSegura(texto: string): URL | null {
  try {
    const u = new URL(texto);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    // Evitar que la función se use para llamar a direcciones internas
    if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return null;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) return null;
    return u;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);

  const admin = clienteServicio();
  try {
    const llamante = await obtenerLlamante(req, admin);
    if (!esAdmin(llamante)) return json(req, { error: 'No autorizado' }, 403);

    const { url, bucket = 'noticias' } = await req.json();
    if (!BUCKETS.includes(bucket)) return json(req, { error: 'Bucket no permitido' }, 400);
    const destino = urlSegura(String(url ?? ''));
    if (!destino) return json(req, { error: 'URL no válida (solo https públicas)' }, 400);

    const imageRes = await fetch(destino, { redirect: 'follow', signal: AbortSignal.timeout(10_000) });
    if (!imageRes.ok) return json(req, { error: 'No se pudo descargar la imagen' }, 400);

    const contentType = (imageRes.headers.get('content-type') ?? '').split(';')[0].trim();
    const ext = EXT[contentType];
    if (!ext) return json(req, { error: 'El enlace no es una imagen (JPG, PNG, WEBP, GIF o AVIF)' }, 400);

    const declarado = Number(imageRes.headers.get('content-length') ?? '0');
    if (declarado > MAX_BYTES) return json(req, { error: 'La imagen pasa de 5 MB' }, 400);
    const buffer = await imageRes.arrayBuffer();
    if (buffer.byteLength > MAX_BYTES) return json(req, { error: 'La imagen pasa de 5 MB' }, 400);

    const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error: uploadError } = await admin.storage
      .from(bucket)
      .upload(path, buffer, { contentType, upsert: false });
    if (uploadError) throw uploadError;

    const { data } = admin.storage.from(bucket).getPublicUrl(path);
    return json(req, { url: data.publicUrl });
  } catch (err) {
    console.error('upload-image-from-url:', mensajeError(err));
    return json(req, { error: mensajeError(err) }, 500);
  }
});
