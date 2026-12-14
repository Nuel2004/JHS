// Alta pública de hermanos. Sustituye a la creación de usuarios desde el navegador.
// Recibe multipart/form-data: campos del formulario + "foto_bautismo" opcional.
// Desplegar con: supabase functions deploy registrar-hermano --no-verify-jwt
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { clienteServicio, cors, json, mensajeError } from '../_shared/comun.ts';

const GENEROS = ['Mujer', 'Hombre', 'Otro'];
const TIPOS_FOTO: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'application/pdf': 'pdf',
};
const MAX_FOTO = 5 * 1024 * 1024;

const texto = (f: FormData, k: string, max = 200) => String(f.get(k) ?? '').trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);

  const admin = clienteServicio();
  let authIdCreado: string | null = null;

  try {
    const form = await req.formData();
    const email = texto(form, 'email', 254).toLowerCase();
    const password = String(form.get('password') ?? '');
    const datos = {
      nombre: texto(form, 'nombre', 80),
      apellidos: texto(form, 'apellidos', 120),
      telefono: texto(form, 'telefono', 20),
      direccion: texto(form, 'direccion', 200),
      fecha_nacimiento: texto(form, 'fecha_nacimiento', 10),
      genero: texto(form, 'genero', 10),
    };
    const bautizado = form.get('bautizado') === 'true';
    const quiereSerHermano = form.get('quiere_ser_hermano') === 'true';
    const foto = form.get('foto_bautismo');

    // Validación en servidor (la del navegador se puede saltar)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(req, { error: 'El email no es válido' }, 400);
    if (password.length < 8) return json(req, { error: 'La contraseña debe tener al menos 8 caracteres' }, 400);
    for (const [campo, valor] of Object.entries(datos)) {
      if (!valor) return json(req, { error: `Falta el campo ${campo.replace('_', ' ')}` }, 400);
    }
    if (!GENEROS.includes(datos.genero)) return json(req, { error: 'Género no válido' }, 400);
    const nacimiento = new Date(datos.fecha_nacimiento);
    if (Number.isNaN(nacimiento.getTime()) || nacimiento > new Date()) {
      return json(req, { error: 'Fecha de nacimiento no válida' }, 400);
    }

    let archivo: File | null = null;
    if (bautizado && foto instanceof File && foto.size > 0) {
      if (!TIPOS_FOTO[foto.type]) return json(req, { error: 'La fe de bautismo debe ser JPG, PNG, WEBP, HEIC o PDF' }, 400);
      if (foto.size > MAX_FOTO) return json(req, { error: 'La fe de bautismo no puede pasar de 5 MB' }, 400);
      archivo = foto;
    }

    // Crear usuario de Auth
    let creado = await admin.auth.admin.createUser({ email, password, email_confirm: true });

    // Email ya en Auth: si no tiene ficha de hermano es un registro a medias.
    // Solo se limpia si la contraseña coincide (demuestra que es su dueño).
    if (creado.error) {
      const msg = creado.error.message.toLowerCase();
      if (!msg.includes('already')) throw creado.error;
      const { data: existente } = await admin.from('hermanos').select('id').eq('email', email).maybeSingle();
      if (existente) return json(req, { error: 'Ya existe una cuenta con este email' }, 409);

      const publico = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data: login } = await publico.auth.signInWithPassword({ email, password });
      if (!login?.user) return json(req, { error: 'Ya existe una cuenta con este email' }, 409);
      await admin.auth.admin.deleteUser(login.user.id);
      creado = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (creado.error) throw creado.error;
    }

    const user = creado.data.user;
    if (!user) throw new Error('No se pudo crear el usuario');
    authIdCreado = user.id;

    // Fe de bautismo: bucket PRIVADO; se guarda la ruta, no una URL pública
    let fotoRuta: string | null = null;
    if (archivo) {
      fotoRuta = `${user.id}/bautismo.${TIPOS_FOTO[archivo.type]}`;
      const { error } = await admin.storage
        .from('bautismos')
        .upload(fotoRuta, archivo, { upsert: true, contentType: archivo.type });
      if (error) throw error;
    }

    const { error: dbError } = await admin.from('hermanos').insert([{
      auth_id: user.id,
      email,
      ...datos,
      rol: 'hermano',
      estado: quiereSerHermano ? 'pendiente_pago' : 'baja',
      es_cofrade: false,
      bautizado,
      foto_bautismo_url: fotoRuta,
    }]);
    if (dbError) throw dbError;

    return json(req, { ok: true });
  } catch (err) {
    if (authIdCreado) await admin.auth.admin.deleteUser(authIdCreado).catch(() => {});
    console.error('registrar-hermano:', mensajeError(err));
    return json(req, { error: mensajeError(err) }, 500);
  }
});
