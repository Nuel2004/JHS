// Webhook de Stripe. Desplegar con --no-verify-jwt (lo valida la firma de Stripe).
import Stripe from 'npm:stripe@17';
import { clienteServicio } from '../_shared/comun.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);

Deno.serve(async (req) => {
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;
  const body = await req.text();
  const signature = req.headers.get('stripe-signature') ?? '';

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
  } catch {
    return new Response('Firma inválida', { status: 400 });
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as Stripe.Checkout.Session;
    // Con métodos de pago diferidos, "completed" llega antes de cobrar: esperar a "paid"
    if (session.payment_status !== 'paid') {
      return new Response(JSON.stringify({ received: true, pendiente: true }), { status: 200 });
    }

    const { type, hermano_id, pedido_id, pedido_ids } = session.metadata ?? {};
    const hermanoId = Number(hermano_id);
    const pagoId = typeof session.payment_intent === 'string' ? session.payment_intent : null;
    const supabase = clienteServicio();

    if (type === 'cuota' && Number.isInteger(hermanoId)) {
      const { error } = await supabase
        .from('hermanos')
        .update({ estado: 'activo', es_cofrade: true })
        .eq('id', hermanoId);
      if (error) {
        console.error('Error al activar cuota:', error.message);
        return new Response('Error en cuota', { status: 500 });
      }
    } else if (type === 'pedidos' || type === 'carrito' || type === 'pedido') {
      let ids: number[] = [];
      try {
        ids = pedido_ids ? (JSON.parse(pedido_ids) as number[]) : [Number(pedido_id)];
      } catch {
        console.error('pedido_ids no es JSON válido:', pedido_ids);
        return new Response('pedido_ids inválido', { status: 400 });
      }
      let consulta = supabase
        .from('pedidos')
        .update({ estado: 'pagado', pago_id: pagoId })
        .in('id', ids)
        .eq('estado', 'pendiente');
      if (Number.isInteger(hermanoId)) consulta = consulta.eq('hermano_id', hermanoId);
      const { error } = await consulta;
      if (error) {
        console.error('Error al actualizar pedidos:', error.message);
        return new Response('Error en pedidos', { status: 500 });
      }
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
