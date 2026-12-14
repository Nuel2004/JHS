import { useTitulo } from '@/hooks/useTitulo';
import { LibroPalabra } from '@/components/palabra/LibroPalabra';
import { proximoDomingoDeRamos, fechaLarga } from '@/config/palabra';

export default function PalabraPage() {
  useTitulo("Libro de la Palabra", "Versículo del día y pasajes de la Entrada de Jesús en Jerusalén, el misterio que procesiona la Burrita de Montijo el Domingo de Ramos.");
  const { fecha, dias } = proximoDomingoDeRamos();
  return (
    <section className="oscuro bg-primary text-primary-foreground min-h-[calc(100svh-5rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 mb-8">
          <h1 className="font-display text-4xl md:text-5xl leading-tight">Libro de la Palabra</h1>
          <p className="font-body text-secondary">
            {dias === 0
              ? 'Hoy es Domingo de Ramos. ¡Hosanna!'
              : `Faltan ${dias} días para el Domingo de Ramos (${fechaLarga.format(fecha)})`}
          </p>
        </div>
        <LibroPalabra />
        <p className="mt-6 font-body text-sm text-primary-foreground/75">
          Pasa las hojas con las flechas del teclado o deslizando el dedo. Las cintas cambian de colección.
        </p>
      </div>
    </section>
  );
}
