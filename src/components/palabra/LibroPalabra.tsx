import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useVersiculos } from '@/hooks/useVersiculos';
import { COLECCIONES, CINTA_HOY, CINTA_GUARDADOS, versiculoDelDia, fechaLarga, type Coleccion } from '@/config/palabra';
import { COFRADIA, NOMBRE_COMPLETO } from '@/config/cofradia';
import type { Versiculo } from '@/interfaces/Versiculo';
import './libro.css';

const CINTAS: Coleccion[] = [CINTA_HOY, ...COLECCIONES, CINTA_GUARDADOS];
const CLAVE_GUARDADOS = 'jhs-libro-guardados-v1';

function leerGuardados(): string[] {
  try { return JSON.parse(localStorage.getItem(CLAVE_GUARDADOS) ?? '[]'); } catch { return []; }
}

type Hoja = { v?: Versiculo; etiqueta: string; col: Coleccion };

function PaginaVerso({ hoja }: { hoja: Hoja }) {
  if (!hoja.v) {
    return (
      <>
        <p className="libro-rubrica"><span>{hoja.col.titulo}</span></p>
        <p className="libro-vacio">Aún no has guardado ningún versículo. Abre cualquier página y pulsa «Guardar».</p>
      </>
    );
  }
  return (
    <>
      <p className="libro-rubrica"><span>{hoja.v.referencia}</span><span>{hoja.etiqueta}</span></p>
      <blockquote className="libro-verso">{hoja.v.texto}</blockquote>
      {hoja.v.nota && <p className="libro-nota">{hoja.v.nota}</p>}
    </>
  );
}

function Cintas({ activa, onElegir }: { activa: string; onElegir: (id: string) => void }) {
  return (
    <>
      {CINTAS.map((c) => (
        <button key={c.id} type="button" className="libro-cinta" style={{ '--c': c.color } as React.CSSProperties}
          aria-pressed={c.id === activa} aria-label={c.titulo} onClick={() => onElegir(c.id)}>
          <span>{c.cinta}</span>
        </button>
      ))}
    </>
  );
}

/** Libro interactivo de versículos: cintas = colecciones, se pasan las hojas con animación. */
export function LibroPalabra() {
  const { versiculos } = useVersiculos();
  const [col, setCol] = useState(() => {
    const h = typeof location !== 'undefined' ? location.hash.slice(1) : '';
    return CINTAS.some((c) => c.id === h) ? h : 'hoy';
  });
  const [pos, setPos] = useState(0);
  const [guardados, setGuardados] = useState<string[]>(leerGuardados);
  const [pliego, setPliego] = useState<{ hoja: Hoja; atras: boolean; clave: number } | null>(null);
  const inicioToque = useRef<number | null>(null);

  const coleccion = CINTAS.find((c) => c.id === col)!;
  const hoy = useMemo(() => new Date(), []);

  const lista = useMemo<Versiculo[]>(() => {
    if (col === 'hoy') { const v = versiculoDelDia(versiculos, hoy); return v ? [v] : []; }
    if (col === 'guardados') return guardados.map((r) => versiculos.find((v) => v.referencia === r)).filter((v): v is Versiculo => !!v);
    return versiculos.filter((v) => v.coleccion === col);
  }, [col, versiculos, guardados, hoy]);

  const p = Math.max(0, Math.min(pos, lista.length - 1));
  const actual = lista[p];
  const hojaDe = (v: Versiculo | undefined, c: Coleccion): Hoja => ({
    v, col: c,
    etiqueta: c.id === 'hoy' ? `Hoy, ${fechaLarga.format(hoy)}` : (COLECCIONES.find((x) => x.id === v?.coleccion)?.titulo ?? c.titulo),
  });
  const hojaActual = hojaDe(actual, coleccion);

  // Pasa la hoja: la hoja de antes se queda encima y gira mientras debajo ya está la nueva
  const pasar = useCallback((atras: boolean, cambio: () => void) => {
    setPliego({ hoja: hojaActual, atras, clave: Date.now() });
    cambio();
  }, [hojaActual]);

  const ir = useCallback((d: number) => {
    const n = p + d;
    if (n < 0 || n >= lista.length) return;
    pasar(d < 0, () => setPos(n));
  }, [p, lista.length, pasar]);

  const elegirColeccion = (id: string) => {
    if (id === col) return;
    pasar(false, () => { setCol(id); setPos(0); });
    history.replaceState(null, '', id === 'hoy' ? location.pathname : `#${id}`);
  };

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'ArrowLeft') ir(-1);
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [ir]);

  const guardado = !!actual && guardados.includes(actual.referencia);
  const alternarGuardado = () => {
    if (!actual) return;
    const nuevos = guardado ? guardados.filter((r) => r !== actual.referencia) : [...guardados, actual.referencia];
    setGuardados(nuevos);
    try { localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(nuevos)); } catch { /* sin almacenamiento */ }
    toast.success(guardado ? 'Quitado de tus guardados' : 'Guardado en la cinta «Guardados»');
  };

  const copiar = async () => {
    if (!actual) return;
    const texto = `«${actual.texto}» (${actual.referencia})\n— ${NOMBRE_COMPLETO}, ${COFRADIA.localidad}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text: texto }); return; }
      await navigator.clipboard.writeText(texto);
      toast.success('Copiado. Ya puedes pegarlo en WhatsApp.');
    } catch { /* el usuario canceló o el navegador no deja copiar */ }
  };

  const btn = 'min-h-11 px-5 border border-secondary/60 text-primary-foreground hover:bg-secondary/15 rounded-sm disabled:opacity-40 disabled:pointer-events-none';

  return (
    <div className="libro">
      <div className="libro-tapa"
        onPointerDown={(e) => { inicioToque.current = e.clientX; }}
        onPointerUp={(e) => {
          if (inicioToque.current == null) return;
          const dx = e.clientX - inicioToque.current; inicioToque.current = null;
          if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
        }}>

        <section className="libro-hoja libro-izq libro-indice" aria-label="Índice de la colección">
          <div className="libro-cintas" role="group" aria-label="Colecciones"><Cintas activa={col} onElegir={elegirColeccion} /></div>
          <h2>{coleccion.titulo}</h2>
          <p className="libro-desc">{coleccion.descripcion}</p>
          <ol>
            {lista.length ? lista.map((v, i) => (
              <li key={v.id}>
                <button type="button" aria-current={i === p} onClick={() => i !== p && pasar(i < p, () => setPos(i))}>
                  <b>{v.referencia}</b><i>{v.texto}</i>
                </button>
              </li>
            )) : <li className="libro-vacio">Todavía vacío.</li>}
          </ol>
          <span className="libro-folio">{coleccion.cinta}</span>
        </section>

        <section className="libro-hoja libro-der" aria-live="polite">
          <div className="libro-cintas libro-solo-movil" role="group" aria-label="Colecciones"><Cintas activa={col} onElegir={elegirColeccion} /></div>
          <PaginaVerso hoja={hojaActual} />
          {COFRADIA.traduccionBiblia && <p className="libro-traduccion">Texto: {COFRADIA.traduccionBiblia}</p>}
          <span className="libro-folio">{lista.length ? `${p + 1} de ${lista.length}` : ''}</span>
        </section>

        {pliego && (
          <div key={pliego.clave} className={`libro-pliego${pliego.atras ? ' atras' : ''}`} aria-hidden="true"
            onAnimationEnd={() => setPliego(null)}>
            <div className="libro-hoja libro-der"><PaginaVerso hoja={pliego.hoja} /></div>
            <div className="reves" />
          </div>
        )}
      </div>

      {lista.length > 1 && (
        <label className="libro-solo-movil mt-4 flex-col gap-1 text-sm text-primary-foreground/70 font-body">
          Ir a un versículo
          <select className="min-h-11 bg-primary text-primary-foreground border border-secondary/60 rounded-sm px-3 text-base"
            value={p} onChange={(e) => { const i = +e.target.value; pasar(i < p, () => setPos(i)); }}>
            {lista.map((v, i) => <option key={v.id} value={i}>{v.referencia}</option>)}
          </select>
        </label>
      )}

      <div className="mt-5 flex flex-wrap gap-3 justify-between font-body">
        <div className="flex gap-3">
          <button type="button" className={btn} onClick={() => ir(-1)} disabled={p <= 0}>‹ Anterior</button>
          <button type="button" className={`${btn} bg-secondary text-primary border-secondary hover:bg-secondary/85 font-semibold`}
            onClick={() => ir(1)} disabled={p >= lista.length - 1}>Siguiente ›</button>
        </div>
        <div className="flex flex-wrap gap-3">
          {col !== 'hoy' && <button type="button" className={btn} onClick={() => elegirColeccion('hoy')}>Versículo de hoy</button>}
          <button type="button" className={btn} onClick={alternarGuardado} disabled={!actual} aria-pressed={guardado}>{guardado ? 'Guardado' : 'Guardar'}</button>
          <button type="button" className={btn} onClick={copiar} disabled={!actual}>Compartir</button>
        </div>
      </div>
    </div>
  );
}
