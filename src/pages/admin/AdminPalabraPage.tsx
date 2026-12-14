import { useTitulo } from '@/hooks/useTitulo';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, EyeOff, Loader2 } from 'lucide-react';
import { versiculoRepository } from '@/database/repositories';
import { invalidarVersiculos } from '@/hooks/useVersiculos';
import { COLECCIONES } from '@/config/palabra';
import type { Versiculo, VersiculoCreate } from '@/interfaces/Versiculo';
import { SectionLabel } from '@/components/landing/Helpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const VACIO: VersiculoCreate = { coleccion: COLECCIONES[0].id, referencia: '', texto: '', nota: '', orden: 0, publicado: true };
const campo = 'w-full rounded-none border border-secondary/30 bg-background px-3 py-2 text-sm';

export default function AdminPalabraPage() {
  useTitulo("Libro de la Palabra · Administración");
  const [versiculos, setVersiculos] = useState<Versiculo[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<VersiculoCreate>(VACIO);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const cargar = () => {
    versiculoRepository.obtenerTodos().then(({ data, error }) => {
      if (error) toast.error(error);
      setVersiculos(data ?? []);
      setLoading(false);
    });
  };
  useEffect(() => { cargar(); }, []);

  const nuevo = () => {
    const ultimo = Math.max(0, ...versiculos.filter((v) => v.coleccion === VACIO.coleccion).map((v) => v.orden));
    setForm({ ...VACIO, orden: ultimo + 1 }); setEditandoId(null); setMostrarForm(true);
  };
  const editar = (v: Versiculo) => {
    setForm({ coleccion: v.coleccion, referencia: v.referencia, texto: v.texto, nota: v.nota ?? '', orden: v.orden, publicado: v.publicado });
    setEditandoId(v.id); setMostrarForm(true);
  };
  const cancelar = () => { setForm(VACIO); setEditandoId(null); setMostrarForm(false); };

  const guardar = async () => {
    if (!form.referencia.trim() || !form.texto.trim()) { toast.error('La cita y el texto son obligatorios'); return; }
    setGuardando(true);
    const datos = { ...form, nota: form.nota?.trim() || null };
    const { error } = editandoId ? await versiculoRepository.editar(editandoId, datos) : await versiculoRepository.crear(datos);
    setGuardando(false);
    if (error) { toast.error(error); return; }
    toast.success(editandoId ? 'Versículo actualizado' : 'Versículo añadido');
    invalidarVersiculos(); cancelar(); cargar();
  };

  const eliminar = async (v: Versiculo) => {
    if (!confirm(`¿Eliminar ${v.referencia}?`)) return;
    const { error } = await versiculoRepository.eliminar(v.id);
    if (error) toast.error(error); else { toast.success('Versículo eliminado'); invalidarVersiculos(); cargar(); }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <SectionLabel>Gestión</SectionLabel>
          <h1 className="font-display text-4xl text-primary mt-1">Libro de la Palabra</h1>
        </div>
        {!mostrarForm && (
          <Button onClick={nuevo} className="bg-primary text-primary-foreground rounded-none font-serif text-[11px] tracking-widest uppercase px-5 py-4 gap-2">
            <Plus size={12} /> Nuevo versículo
          </Button>
        )}
      </div>
      <p className="font-body text-sm text-primary/75 mb-8 max-w-2xl">
        Cada colección es una cinta del libro. El versículo del día sale de todas las colecciones; en Semana Santa, solo de «Entrada en Jerusalén».
        Mientras no haya ninguno publicado, la web enseña unos de muestra.
      </p>

      {mostrarForm && (
        <div className="mb-8 border border-secondary/20 p-6 space-y-4 bg-muted/20 max-w-3xl">
          <p className="font-serif text-base text-primary font-medium">{editandoId ? 'Editar versículo' : 'Nuevo versículo'}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="v-col">Colección</Label>
              <select id="v-col" className={campo} value={form.coleccion} onChange={(e) => setForm({ ...form, coleccion: e.target.value })}>
                {COLECCIONES.map((c) => <option key={c.id} value={c.id}>{c.titulo}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="v-ref">Cita</Label>
              <Input id="v-ref" placeholder="Mateo 21, 9" className="rounded-none border-secondary/30 bg-background"
                value={form.referencia} onChange={(e) => setForm({ ...form, referencia: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="v-orden">Orden en la colección</Label>
              <Input id="v-orden" type="number" className="rounded-none border-secondary/30 bg-background"
                value={form.orden} onChange={(e) => setForm({ ...form, orden: Number(e.target.value) })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-texto">Texto</Label>
            <textarea id="v-texto" rows={4} className={campo} value={form.texto} onChange={(e) => setForm({ ...form, texto: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="v-nota">Nota para la hermandad (opcional)</Label>
            <textarea id="v-nota" rows={2} className={campo} placeholder="Qué tiene que ver este pasaje con nuestro paso"
              value={form.nota ?? ''} onChange={(e) => setForm({ ...form, nota: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-primary">
            <input type="checkbox" checked={form.publicado} onChange={(e) => setForm({ ...form, publicado: e.target.checked })} />
            Publicado en la web
          </label>
          <div className="flex gap-3">
            <Button onClick={guardar} disabled={guardando} className="bg-primary text-primary-foreground rounded-none gap-2">
              {guardando && <Loader2 size={14} className="animate-spin" />} {editandoId ? 'Guardar cambios' : 'Añadir versículo'}
            </Button>
            <Button variant="outline" onClick={cancelar} className="rounded-none bg-transparent">Cancelar</Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-secondary" /></div>
      ) : (
        <div className="space-y-10">
          {COLECCIONES.map((c) => {
            const lista = versiculos.filter((v) => v.coleccion === c.id);
            return (
              <section key={c.id}>
                <h2 className="font-display text-2xl text-primary mb-3 flex items-center gap-3">
                  <span className="inline-block w-3 h-6" style={{ background: c.color }} aria-hidden="true" />
                  {c.titulo} <span className="font-body text-sm text-primary/75">{lista.length}</span>
                </h2>
                {lista.length === 0 ? (
                  <p className="font-body text-sm text-primary/75 border border-dashed border-secondary/30 p-4">Sin versículos. Pulsa «Nuevo versículo» para añadir el primero.</p>
                ) : (
                  <ul className="divide-y divide-secondary/15 border-y border-secondary/15">
                    {lista.map((v) => (
                      <li key={v.id} className="py-3 flex gap-4 items-start">
                        <span className="font-body text-xs text-primary/75 w-6 pt-1 tabular-nums">{v.orden}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-serif text-primary font-semibold flex items-center gap-2">
                            {v.referencia}
                            {!v.publicado && <span className="inline-flex items-center gap-1 text-xs font-body text-primary/75"><EyeOff size={12} /> Oculto</span>}
                          </p>
                          <p className="font-body text-sm text-primary/75">{v.texto}</p>
                          {v.nota && <p className="font-body text-sm italic text-primary/75 mt-1">{v.nota}</p>}
                        </div>
                        <button type="button" onClick={() => editar(v)} aria-label={`Editar ${v.referencia}`} className="p-2 text-primary/75 hover:text-secondary"><Pencil size={15} /></button>
                        <button type="button" onClick={() => eliminar(v)} aria-label={`Eliminar ${v.referencia}`} className="p-2 text-primary/75 hover:text-destructive"><Trash2 size={15} /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
