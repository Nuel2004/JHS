import { useEffect, useState } from 'react';
import { versiculoRepository } from '@/database/repositories';
import { VERSICULOS_MUESTRA } from '@/config/palabra';
import type { Versiculo } from '@/interfaces/Versiculo';

// Caché del módulo: la portada y /palabra comparten una sola petición.
let cache: Promise<Versiculo[]> | null = null;

function cargar(): Promise<Versiculo[]> {
  cache ??= versiculoRepository.obtenerPublicados().then(({ data }) =>
    // Mientras la tabla esté vacía o falle, se usan los de muestra
    data && data.length ? data : VERSICULOS_MUESTRA,
  );
  return cache;
}

/** Versículos publicados. Empieza con los de muestra para que nunca haya un hueco. */
export function useVersiculos(): { versiculos: Versiculo[]; cargando: boolean } {
  const [versiculos, setVersiculos] = useState<Versiculo[]>(VERSICULOS_MUESTRA);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let vivo = true;
    cargar().then((v) => { if (vivo) { setVersiculos(v); setCargando(false); } });
    return () => { vivo = false; };
  }, []);
  return { versiculos, cargando };
}

/** Para el panel de admin: tras guardar, la web vuelve a pedir los versículos */
export function invalidarVersiculos() { cache = null; }
