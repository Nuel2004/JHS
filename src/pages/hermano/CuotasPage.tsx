import { useTitulo } from '@/hooks/useTitulo';
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { refrescarHermano } from '@/hooks/useSincronizarSesion';
import { useAuthStore } from '@/stores/authStore';
import { SectionLabel, GoldenDivider } from '@/components/landing/Helpers';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Clock, CreditCard, Home, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { invocarFuncion } from '@/database/supabase/Client';
import { mensajeDe } from '@/lib/utils';
import { CONTACTO } from '@/lib/contacto';
import { COFRADIA } from '@/config/cofradia';

export default function CuotasPage() {
  useTitulo("Mis cuotas");
  const { sessionHermano } = useAuthStore();
  const hermano = sessionHermano!.hermano;
  const activo = hermano.estado === 'activo';
  // Sin bautismo no se puede ser hermano cofrade (la Edge Function también lo comprueba)
  const puedePagar = hermano.bautizado;
  const anioActual = new Date().getFullYear();
  const [loadingStripe, setLoadingStripe] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const vieneDePago = searchParams.get('pagado') === '1';

  // Al volver de Stripe el webhook puede tardar unos segundos: se consulta hasta ver la cuota activa
  useEffect(() => {
    if (!vieneDePago) return;
    let intentos = 0;
    let cancelado = false;
    const comprobar = async () => {
      const h = await refrescarHermano();
      if (cancelado) return;
      if (h?.estado === 'activo') {
        toast.success('¡Cuota pagada! Ya eres Hermano Cofrade.');
        setSearchParams({}, { replace: true });
      } else if (++intentos < 8) {
        setTimeout(comprobar, 2000);
      } else {
        toast('Pago recibido. Tu cuota se activará en unos minutos.', { icon: '⏳' });
        setSearchParams({}, { replace: true });
      }
    };
    comprobar();
    return () => { cancelado = true; };
  }, [vieneDePago, setSearchParams]);

  const handlePagarStripe = async () => {
    setLoadingStripe(true);
    try {
      const { url } = await invocarFuncion<{ url?: string }>('create-checkout-session', { type: 'cuota' });
      if (!url) throw new Error('No se recibió URL de pago');
      window.location.assign(url);
    } catch (err) {
      toast.error(`Error al iniciar el pago: ${mensajeDe(err)}`);
    } finally {
      setLoadingStripe(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <SectionLabel>Gestión económica</SectionLabel>
      <h1 className="font-display text-4xl text-primary mt-1 mb-2">Mis cuotas</h1>
      <p className="font-body text-sm text-primary/75 mb-2">
        La cuota anual de hermandad es de <span className="text-primary font-medium">{COFRADIA.cuotaAnual} €</span>.
        Su pago te activa como Hermano Cofrade durante todo el año litúrgico.
      </p>
      <GoldenDivider className="justify-start" />

      {/* Estado cuota actual */}
      <Card className={`mt-8 rounded-none shadow-none border ${activo ? 'border-secondary/30 bg-secondary/5' : 'border-amber-400/30 bg-amber-50/50'}`}>
        <CardContent className="pt-5 pb-5 flex items-center gap-4">
          {activo
            ? <CheckCircle2 className="text-secondary shrink-0" size={22} />
            : <Clock className="text-amber-500 shrink-0" size={22} />
          }
          <div>
            <p className="font-serif text-sm text-primary font-medium">
              {activo ? `Cuota ${anioActual}: Pagada` : `Cuota ${anioActual}: Pendiente`}
            </p>
            <p className="font-body text-xs text-primary/75 mt-0.5">
              {activo
                ? 'Estás activo como Hermano Cofrade. ¡Gracias!'
                : 'Abona tu cuota para activarte y participar en la procesión.'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Métodos de pago */}
      {!activo && !puedePagar && (
        <div className="mt-6 border border-secondary/30 bg-muted/30 px-5 py-4 font-body text-sm text-primary/80 space-y-2">
          <p className="font-serif text-base text-primary">Para ser hermano cofrade hay que estar bautizado</p>
          <p>
            En tus datos consta que no estás bautizado, así que de momento no puedes pagar la cuota.
            Si lo estás, <Link to="/contacto" className="underline underline-offset-2 text-primary">escríbenos</Link> y
            la junta actualizará tus datos con tu fe de bautismo.
          </p>
          <p>Mientras tanto puedes comprar la palma en la <Link to="/mi/tienda" className="underline underline-offset-2 text-primary">tienda</Link>.</p>
        </div>
      )}

      {!activo && puedePagar && (
        <div className="mt-6 space-y-3">
          <p className="font-serif text-[10px] tracking-widest uppercase text-primary/75">Cómo pagar</p>

          <button
            type="button"
            onClick={handlePagarStripe}
            disabled={loadingStripe}
            className="w-full text-left px-5 py-4 border border-secondary/20 hover:border-secondary/50
                       hover:bg-secondary/5 transition-all flex items-center gap-4 disabled:opacity-60"
          >
            {loadingStripe
              ? <Loader2 size={18} className="text-secondary shrink-0 animate-spin" />
              : <CreditCard size={18} className="text-secondary shrink-0" />
            }
            <div>
              <p className="font-serif text-sm text-primary">Pago online con tarjeta</p>
              <p className="font-body text-[11px] text-primary/75">Procesado de forma segura mediante Stripe</p>
            </div>
          </button>

          <button type="button" className="w-full text-left px-5 py-4 border border-secondary/20 hover:border-secondary/50
                             hover:bg-secondary/5 transition-all flex items-center gap-4">
            <Home size={18} className="text-secondary shrink-0" />
            <div>
              <p className="font-serif text-sm text-primary">Pago en domicilio</p>
              <p className="font-body text-[11px] text-primary/75">Un representante de la hermandad pasará a cobrarte</p>
            </div>
          </button>
        </div>
      )}

      {/* Info adicional */}
      <div className="mt-10 pt-6 border-t border-secondary/10">
        <p className="font-serif text-[10px] tracking-widest uppercase text-primary/75 mb-3">Información</p>
        <ul className="font-body text-xs text-primary/75 space-y-2 list-none p-0">
          <li>La cuota anual es de {COFRADIA.cuotaAnual} € por hermano.</li>
          <li>El pago activa tu cuenta como Hermano Cofrade.</li>
          <li>Puedes elegir tu puesto en la procesión una vez activado.</li>
          {CONTACTO.email && <li>Para dudas: <a href={`mailto:${CONTACTO.email}`} className="text-secondary">{CONTACTO.email}</a></li>}
        </ul>
      </div>
    </div>
  );
}