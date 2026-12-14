import { Link } from 'react-router-dom';
import { useTitulo } from '@/hooks/useTitulo';
import { COFRADIA } from '@/config/cofradia';

// Requisitos confirmados por la junta (dic 2026): hay que estar bautizado; no hay edad mínima.
// Menores de 14 años: el alta la hace su padre, madre o tutor (consentimiento de datos, LOPDGDD art. 7).

const PASOS = [
  {
    titulo: 'Crea tu cuenta',
    texto: 'Nombre, contacto, fecha de nacimiento y dirección, y una foto de tu fe de bautismo para que la junta la revise. Son unos cinco minutos.',
  },
  {
    titulo: `Paga la cuota anual de ${COFRADIA.cuotaAnual} €`,
    texto: 'Desde tu área de hermano, con tarjeta, o pide que un representante de la hermandad pase por tu casa a cobrarla.',
  },
  {
    titulo: 'Ya eres hermano cofrade',
    texto: 'Con la cuota al día ya puedes acompañar al Señor el Domingo de Ramos y todo lo que viene a continuación.',
  },
];

const INCLUYE = [
  'Elegir tu puesto en la procesión del Domingo de Ramos',
  'Comprar la túnica, la medalla y la palma en la tienda de la cofradía',
  'Contactar con la costurera para la túnica',
  'Pagar y consultar tus cuotas desde el móvil',
];

export default function HazteHermanoPage() {
  useTitulo('Hazte hermano', `Cómo hacerse hermano de la Cofradía Jesús Salvador de los Hombres de ${COFRADIA.localidad}: crea tu cuenta y paga la cuota anual de ${COFRADIA.cuotaAnual} €.`);

  return (
    <>
      <section className="max-w-6xl mx-auto px-6 py-12 md:py-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] items-start">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl md:text-5xl leading-tight text-primary mb-5">Hazte hermano de la Burrita</h1>
          <p className="font-body text-lg leading-relaxed text-primary/80 mb-3">
            Ser hermano es acompañar al Señor en su entrada en Jerusalén cada Domingo de Ramos por las calles de {COFRADIA.localidad},
            y formar parte de la cofradía el resto del año.
          </p>
          <p className="font-body text-lg leading-relaxed text-primary/80">
            La cuota es de <strong className="text-primary">{COFRADIA.cuotaAnual} € al año</strong> y todo se hace desde la web.
          </p>
          <p className="font-body text-lg leading-relaxed text-primary/80 mt-3">
            Puede ser hermano cualquier persona bautizada, sin edad mínima: también los niños.
          </p>

          <h2 className="font-display text-2xl text-primary mt-12 mb-6">Cómo hacerse hermano</h2>
          <ol className="space-y-6">
            {PASOS.map((p, i) => (
              <li key={p.titulo} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4">
                <span aria-hidden="true" className="size-10 rounded-full bg-primary text-primary-foreground font-display text-lg flex items-center justify-center">{i + 1}</span>
                <div>
                  <h3 className="font-display text-xl text-primary mb-1">{p.titulo}</h3>
                  <p className="font-body text-base leading-relaxed text-primary/80">{p.texto}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <Link to="/registro"
              className="inline-flex items-center justify-center min-h-12 px-8 bg-primary text-primary-foreground font-serif text-base hover:bg-primary/90">
              Crear mi cuenta
            </Link>
            <Link to="/login"
              className="inline-flex items-center justify-center min-h-12 px-8 border border-secondary/60 text-primary font-serif text-base hover:bg-secondary/10">
              Ya tengo cuenta
            </Link>
          </div>
        </div>

        <figure className="m-0 hidden lg:block">
          <img src="/images/burrita-600.webp" width={600} height={600} loading="lazy"
            alt={`Imagen de ${COFRADIA.nombre} sobre la borrica, con la palma dorada`}
            className="w-full aspect-[4/5] object-cover object-[55%_20%]" />
        </figure>
      </section>

      <section className="bg-muted/40 border-y border-secondary/15">
        <div className="max-w-6xl mx-auto px-6 py-12 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl text-primary mb-4">Qué tienes como hermano cofrade</h2>
            <ul className="space-y-3 font-body text-base text-primary/80">
              {INCLUYE.map((t) => (
                <li key={t} className="flex gap-3"><span aria-hidden="true" className="text-secondary">✦</span>{t}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl text-primary mb-4">Qué necesitas</h2>
            <ul className="space-y-3 font-body text-base text-primary/80">
              <li className="flex gap-3"><span aria-hidden="true" className="text-secondary">✦</span>Un correo electrónico y un teléfono de contacto</li>
              <li className="flex gap-3"><span aria-hidden="true" className="text-secondary">✦</span>Estar bautizado, y una foto o escaneo de tu fe de bautismo</li>
              <li className="flex gap-3"><span aria-hidden="true" className="text-secondary">✦</span>Si es menor de 14 años, que haga el alta su padre, madre o tutor</li>
              <li className="flex gap-3"><span aria-hidden="true" className="text-secondary">✦</span>Tarjeta para pagar online, o estar en casa cuando pase el cobrador</li>
            </ul>
            <p className="font-body text-sm text-primary/75 mt-6">
              La cofradía solo usa tus datos para gestionar tu pertenencia a la hermandad.
              Lo explicamos en la <Link to="/privacidad" className="underline underline-offset-2 text-primary">política de privacidad</Link>.
              ¿Tienes dudas? <Link to="/contacto" className="underline underline-offset-2 text-primary">Escríbenos</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
