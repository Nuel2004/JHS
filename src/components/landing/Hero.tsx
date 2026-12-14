import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { COFRADIA } from '@/config/cofradia';
import { proximoDomingoDeRamos } from '@/config/palabra';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
});

/** Línea que cambia con el año litúrgico: cuenta atrás en Cuaresma y aviso el mismo Domingo de Ramos */
function AvisoLiturgico() {
  const { dias } = proximoDomingoDeRamos();
  if (dias === 0) {
    return (
      <a href="#procesion" className="inline-block font-body text-base text-secondary underline underline-offset-4 decoration-secondary/50 hover:decoration-secondary">
        Hoy sale la Burrita: sigue el recorrido en directo
      </a>
    );
  }
  if (dias > 46) return null; // fuera de Cuaresma
  return <p className="font-body text-base text-secondary">Faltan {dias} días para el Domingo de Ramos</p>;
}

export function Hero() {
  return (
    <section id="inicio" className="relative bg-background overflow-hidden lg:min-h-[100svh] lg:grid lg:grid-cols-2">
      {/* Imagen titular: el Señor entra en Jerusalén sobre la borrica */}
      <m.figure
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative m-0 h-[62svh] min-h-[340px] lg:h-auto lg:order-2"
      >
        <picture>
          <source type="image/webp"
            srcSet="/images/burrita-600.webp 600w, /images/burrita-900.webp 900w, /images/burrita-1365.webp 1365w"
            sizes="(min-width: 1024px) 50vw, 100vw" />
          <img src="/images/burrita.jpg" width={1365} height={1365} fetchPriority="high"
            alt={`Imagen de ${COFRADIA.nombre} sobre la borrica, con la palma dorada en la mano, entre ramas de palmera y flores de retama`}
            className="absolute inset-0 w-full h-full object-cover object-[55%_12%] lg:object-[60%_35%]" />
        </picture>
        {/* Funde la foto con el fondo para que el texto no quede cortado */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent lg:hidden" />
        <div className="hidden lg:block absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-background to-transparent" />
      </m.figure>

      <div className="relative z-10 flex items-center px-6 sm:px-10 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pr-12 pb-16 pt-4 lg:pt-28 lg:pb-20">
        <div className="max-w-xl">
          <m.p {...fadeUp(0.15)} className="font-body text-base text-primary/75 mb-5">
            {COFRADIA.localidad} · Domingo de Ramos desde {COFRADIA.anioFundacion}
          </m.p>

          <m.h1 {...fadeUp(0.25)} className="font-display text-[clamp(2.6rem,6vw,4.75rem)] leading-[1.05] text-primary mb-6">
            {COFRADIA.nombreCorto}
            <br />
            <span className="text-secondary italic">de los Hombres</span>
          </m.h1>

          <m.blockquote {...fadeUp(0.35)} className="font-display italic text-xl md:text-2xl text-primary/85 leading-snug mb-2">
            «Bendito el que viene en nombre del Señor»
          </m.blockquote>
          <m.p {...fadeUp(0.38)} className="font-body text-sm text-primary/75 mb-8">Mateo 21, 9</m.p>

          <m.p {...fadeUp(0.45)} className="font-body text-base md:text-lg leading-[1.8] text-primary/75 mb-10">
            Desde {COFRADIA.anioFundacion} la {COFRADIA.apodo ? `«${COFRADIA.apodo}»` : 'cofradía'} abre la Semana Santa de {COFRADIA.localidad}.
            Hazte hermano, sigue el paso en directo el Domingo de Ramos y paga tu cuota desde el móvil.
          </m.p>

          <m.div {...fadeUp(0.55)} className="flex flex-col sm:flex-row gap-3 mb-8">
            <Link to="/hazte-hermano">
              <Button className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 rounded-none font-serif text-sm px-9 py-6 h-auto">
                Hacerse hermano
              </Button>
            </Link>
            <a href="#historia">
              <Button variant="outline"
                className="w-full sm:w-auto bg-transparent border-secondary/60 text-primary hover:bg-secondary/10 hover:border-secondary rounded-none font-serif text-sm px-9 py-6 h-auto">
                Conocer la historia
              </Button>
            </a>
          </m.div>

          <m.div {...fadeUp(0.65)}><AvisoLiturgico /></m.div>
        </div>
      </div>
    </section>
  );
}
