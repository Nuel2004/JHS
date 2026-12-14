# Montar la web para otra cofradía

Modelo: **una instalación por cofradía** (su propio proyecto de Supabase, su cuenta de Stripe y su despliegue en Vercel).
Así los datos de cada hermandad están separados del todo y cada una cobra en su propia cuenta.
Tiempo estimado: medio día con el contenido ya preparado.

## 1. Lo que hay que pedir a la cofradía
- Nombre oficial, siglas, apodo popular, año de fundación, localidad, provincia, parroquia.
- Email, teléfono y WhatsApp de contacto; enlaces de Instagram y Facebook.
- Cuota anual de hermano.
- Logo/escudo, fotos de imágenes titulares, pasos y procesión (con permiso de uso).
- Texto de historia, recorrido de la procesión (calles y horario) y productos de la tienda.
- Quién será el responsable del tratamiento de datos (para privacidad y aviso legal) y su CIF.
- Su cuenta de Stripe (la abren ellos; nunca cobrar con la tuya).

## 2. Código (un fork o rama por cliente)
1. `src/config/cofradia.ts`: todos los datos generales (nombre, siglas, contacto, redes, cuota).
2. `src/index.css`: colores de marca (`--color-primary`, `--color-secondary`…).
3. Contenido propio de cada hermandad:
   - `src/components/landing/Hero.tsx` (titular y descripción)
   - `src/components/landing/HistoriaSection.tsx` (historia)
   - `src/components/landing/GpsSection.tsx` (coordenadas del recorrido)
   - `public/images/` (fotos), `public/sitemap.xml` y `public/robots.txt` (dominio)
   - `index.html` (título, descripción SEO, Open Graph y datos estructurados)
4. Revisar `PrivacidadPage` y `AvisoLegalPage` con los datos del responsable.

## 3. Supabase (proyecto nuevo)
1. Crear proyecto en la región UE.
2. SQL Editor: ejecutar el esquema base y después, en orden, las migraciones de `supabase/migrations/`.
3. Secretos de funciones: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL`, `CUOTA_ANUAL_CENTIMOS`.
4. Desplegar las 5 Edge Functions (comandos en el README).
5. Crear el usuario superadmin de la cofradía y borrar cualquier cuenta de prueba.

## 4. Stripe (cuenta de la cofradía)
- Webhook apuntando a `https://<proyecto>.supabase.co/functions/v1/stripe-webhook` con
  `checkout.session.completed` y `checkout.session.async_payment_succeeded`.

## 5. Vercel
- Proyecto nuevo desde el repo/rama del cliente.
- Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CUOTA_ANUAL_EUR`.
- Dominio: `nombrecofradia.es` del cliente o subdominio tuyo.

## 6. Entrega
- Prueba completa: registro, alta de hermano, pago de cuota en modo test, pedido de tienda, GPS en directo.
- Pasar Stripe a modo real, formar al administrador (1 h) y firmar el contrato de encargado del tratamiento (RGPD).
