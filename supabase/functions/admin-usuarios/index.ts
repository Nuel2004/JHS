// Operaciones de cuentas que necesitan service_role. Solo para admin/superadmin.
// body: { accion: 'crear', datos: {...} } | { accion: 'eliminar', hermano_id }
import { clienteServicio, cors, esAdmin, json, mensajeError, obtenerLlamante } from '../_shared/comun.ts';

const ROLES = ['hermano', 'admin', 'superadmin'];
const ESTADOS = ['pendiente_pago', 'activo', 'baja'];
const GENEROS = ['Mujer', 'Hombre', 'Otro'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);

  const admin = clienteServicio();
  try {
    const llamante = await obtenerLlamante(req, admin);
    if (!esAdmin(llamante)) return json(req, { error: 'No autorizado' }, 403);
    const esSuper = llamante!.rol === 'superadmin';

    const body = await req.json();

    if (body.accion === 'crear') {
      if (!esSuper) return json(req, { error: 'Solo el superadmin puede crear cuentas' }, 403);
      const d = body.datos ?? {};
      const email = String(d.email ?? '').trim().toLowerCase();
      if (!email || String(d.password ?? '').length < 8) {
        return json(req, { error: 'Email y contraseña (mínimo 8 caracteres) obligatorios' }, 400);
      }
      if (!ROLES.includes(d.rol) || !ESTADOS.includes(d.estado) || !GENEROS.includes(d.genero)) {
        return json(req, { error: 'Rol, estado o género no válido' }, 400);
      }

      const { data: creado, error: authError } = await admin.auth.admin.createUser({
        email, password: d.password, email_confirm: true,
      });
      if (authError || !creado.user) throw authError ?? new Error('No se pudo crear el usuario');

      const { error: dbError } = await admin.from('hermanos').insert([{
        auth_id: creado.user.id,
        email,
        nombre: String(d.nombre ?? '').trim(),
        apellidos: String(d.apellidos ?? '').trim(),
        genero: d.genero,
        direccion: String(d.direccion ?? '').trim(),
        fecha_nacimiento: d.fecha_nacimiento,
        telefono: String(d.telefono ?? '').trim(),
        rol: d.rol,
        estado: d.estado,
        es_cofrade: d.estado === 'activo',
        bautizado: !!d.bautizado,
        foto_bautismo_url: null,
      }]);
      if (dbError) {
        await admin.auth.admin.deleteUser(creado.user.id);
        throw dbError;
      }
      return json(req, { ok: true });
    }

    if (body.accion === 'eliminar') {
      if (!esSuper) return json(req, { error: 'Solo el superadmin puede eliminar cuentas' }, 403);
      const id = Number(body.hermano_id);
      if (!Number.isInteger(id)) return json(req, { error: 'hermano_id no válido' }, 400);
      if (id === llamante!.hermanoId) return json(req, { error: 'No puedes eliminar tu propia cuenta' }, 400);

      const { data: h } = await admin.from('hermanos').select('id, auth_id').eq('id', id).maybeSingle();
      if (!h) return json(req, { error: 'Hermano no encontrado' }, 404);

      const { error: dbError } = await admin.from('hermanos').delete().eq('id', id);
      if (dbError) throw dbError;
      if (h.auth_id) {
        const { data: archivos } = await admin.storage.from('bautismos').list(h.auth_id);
        if (archivos?.length) {
          await admin.storage.from('bautismos').remove(archivos.map((a) => `${h.auth_id}/${a.name}`));
        }
        const { error: authError } = await admin.auth.admin.deleteUser(h.auth_id);
        if (authError) throw authError;
      }
      return json(req, { ok: true });
    }

    return json(req, { error: 'Acción no válida' }, 400);
  } catch (err) {
    console.error('admin-usuarios:', mensajeError(err));
    return json(req, { error: mensajeError(err) }, 500);
  }
});
