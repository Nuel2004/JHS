import { useEffect } from 'react';
import { COFRADIA } from '@/config/cofradia';

// Título y descripción con los que arranca index.html (los de la portada)
const TITULO_INICIAL = typeof document !== 'undefined' ? document.title : '';
const descripcionMeta = () => document.querySelector<HTMLMetaElement>('meta[name="description"]');
const DESCRIPCION_INICIAL = typeof document !== 'undefined' ? descripcionMeta()?.content ?? '' : '';

/**
 * Pone el título de la pestaña (y, si se da, la descripción para buscadores) de cada página.
 * Sin título vuelve a los de la portada.
 */
export function useTitulo(titulo: string | null, descripcion?: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · ${COFRADIA.nombreCorto} de los Hombres, ${COFRADIA.localidad}` : TITULO_INICIAL;
    const meta = descripcionMeta();
    if (meta) meta.content = descripcion ?? DESCRIPCION_INICIAL;
  }, [titulo, descripcion]);
}
