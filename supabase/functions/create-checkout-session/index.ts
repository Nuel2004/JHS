// Crea la sesión de pago de Stripe. Los importes SIEMPRE salen de la base de datos,
// nunca del navegador, y el hermano sale del token de sesión.
// body: { type: 'cuota' } | { type: 'pedidos', pedido_ids: number[] }
import Stripe from 'npm:stripe@17';
import { clienteServicio, cors, json, mensajeError, obtenerLlamante, origenPermitido } from '../_shared/comun.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);
const CUOTA_CENTIMOS = Number(Deno.env.get('CUOTA_ANUAL_CENTIMOS') ?? '1000');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);

  const admin = clienteServicio();
  try {
    const llamante = await obtenerLlamante(req, admin);
    if (!llamante) return json(req, { error: 'Inicia sesión para pagar' }, 401);

    const body = await req.json();
    const origin = origenPermitido(req);
    const metadata: Record<string, string> = { hermano_id: String(llamante.hermanoId) };
    let line_items: Stripe.Checkout.SessionCreateParams.LineItem[];
    let success_url: string;
    let cancel_url: string;

    if (body.type === 'cuota') {
      if (llamante.estado === 'activo') return json(req, { error: 'Tu cuota ya está pagada' }, 400);
      // Para ser hermano cofrade hay que estar bautizado (decisión de la junta, dic 2026).
      // Sin bautismo se puede tener cuenta y comprar palmas, pero no pagar la cuota.
      const { data: datosHermano } = await admin
        .from('hermanos').select('bautizado').eq('id', llamante.hermanoId).single();
      if (!datosHermano?.bautizado) {
        return json(req, { error: 'Para ser hermano cofrade hay que estar bautizado. Si lo estás, escríbenos y actualizamos tus datos.' }, 403);
      }
      metadata.type = 'cuota';
      line_items = [{
        price_data: {
          currency: 'eur',
          product_data: { name: 'Cuota anual · Cofradía JHS Montijo' },
          unit_amount: CUOTA_CENTIMOS,
        },
        quantity: 1,
      }];
      success_url = `${origin}/mi/cuotas?pagado=1`;
      cancel_url = `${origin}/mi/cuotas`;
    } else if (body.type === 'pedidos' || body.type === 'carrito' || body.type === 'pedido') {
      // 'carrito' y 'pedido' se aceptan por compatibilidad con versiones anteriores del front
      const ids: number[] = (Array.isArray(body.pedido_ids)
        ? body.pedido_ids
        : body.pedido_id != null ? [body.pedido_id]
        : Array.isArray(body.items) ? body.items.map((i: { pedido_id: number }) => i.pedido_id) : []
      ).map(Number).filter(Number.isInteger);
      if (ids.length === 0 || ids.length > 50) return json(req, { error: 'Pedidos no válidos' }, 400);

      const { data: pedidos, error } = await admin
        .from('pedidos')
        .select('id, hermano_id, cantidad, estado, productos(nombre, precio)')
        .in('id', ids);
      if (error) throw error;
      if (!pedidos || pedidos.length !== new Set(ids).size) return json(req, { error: 'Pedido no encontrado' }, 404);

      for (const p of pedidos) {
        if (p.hermano_id !== llamante.hermanoId) return json(req, { error: 'Pedido no encontrado' }, 404);
        if (p.estado !== 'pendiente') return json(req, { error: 'Ese pedido ya está pagado' }, 400);
      }

      line_items = pedidos.map((p) => {
        const producto = Array.isArray(p.productos) ? p.productos[0] : p.productos;
        if (!producto) throw new Error('Producto del pedido no encontrado');
        return {
          price_data: {
            currency: 'eur',
            product_data: { name: producto.nombre },
            unit_amount: Math.round(Number(producto.precio) * 100),
          },
          quantity: p.cantidad,
        };
      });
      metadata.type = 'pedidos';
      metadata.pedido_ids = JSON.stringify(pedidos.map((p) => p.id));
      success_url = `${origin}/mi/pedidos?pagado=1`;
      cancel_url = `${origin}/mi/tienda`;
    } else {
      return json(req, { error: 'Tipo de pago no válido' }, 400);
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      success_url,
      cancel_url,
      locale: 'es',
      metadata,
    });

    if (!session.url) return json(req, { error: 'Stripe no devolvió la URL de pago' }, 502);
    return json(req, { url: session.url });
  } catch (err) {
    console.error('create-checkout-session:', mensajeError(err));
    return json(req, { error: 'No se pudo iniciar el pago. Inténtalo de nuevo.' }, 500);
  }
});
