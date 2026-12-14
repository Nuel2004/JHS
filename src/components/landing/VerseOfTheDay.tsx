import { Link } from 'react-router-dom';
import { useVersiculos } from '@/hooks/useVersiculos';
import { versiculoDelDia } from '@/config/palabra';
import { COFRADIA } from '@/config/cofradia';
import '@/components/palabra/libro.css';

/** Versículo del día en la portada, como una hoja del Libro de la Palabra */
export function VerseOfTheDay() {
  const { versiculos } = useVersiculos();
  const v = versiculoDelDia(versiculos);
  if (!v) return null;

  return (
    <section className="oscuro bg-primary py-16 md:py-20 px-4 sm:px-6">
      <div className="libro max-w-3xl mx-auto">
        <div className="libro-hoja rounded-sm !min-h-0 !px-7 !py-10 md:!px-14 md:!py-12 shadow-[0_30px_60px_-24px_#000a]">
          <p className="libro-rubrica"><span>Versículo de hoy</span><span>{v.referencia}</span></p>
          <blockquote className="libro-verso">{v.texto}</blockquote>
          {v.nota && <p className="libro-nota">{v.nota}</p>}
          {COFRADIA.traduccionBiblia && <p className="mt-6 text-[13px] text-[#6c5d48] font-body">Texto: {COFRADIA.traduccionBiblia}</p>}
        </div>
        <div className="mt-6 flex justify-center">
          <Link to="/palabra"
            className="inline-flex items-center min-h-11 px-6 border border-secondary/70 text-primary-foreground hover:bg-secondary/15 font-body rounded-sm">
            Abrir el Libro de la Palabra
          </Link>
        </div>
      </div>
    </section>
  );
}
