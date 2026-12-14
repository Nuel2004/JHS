import { useTitulo } from '@/hooks/useTitulo';
import { SectionLabel } from '@/components/landing/Helpers';
import { COFRADIA, NOMBRE_COMPLETO } from '@/config/cofradia';

export default function PrivacidadPage() {
  useTitulo("Política de privacidad");
  return (
    <div className="max-w-3xl mx-auto px-6 md:px-8 py-16">
      <SectionLabel>Privacidad</SectionLabel>
      <h1 className="font-display text-3xl md:text-4xl text-primary mt-2 mb-10">
        Política de Privacidad
      </h1>

      <div className="space-y-8 font-body text-sm text-primary/75 leading-relaxed">

        <section>
          <h2 className="font-display text-lg text-primary mb-3">1. Responsable del tratamiento</h2>
          <ul className="space-y-1 pl-4 border-l-2 border-secondary/20">
            <li><span className="text-primary font-serif">Identidad:</span> {NOMBRE_COMPLETO}</li>
            <li><span className="text-primary font-serif">Localidad:</span> {COFRADIA.localidad}, {COFRADIA.provincia} (España)</li>
            <li><span className="text-primary font-serif">Contacto:</span> disponible en <a href="/contacto" className="text-secondary underline underline-offset-2">la sección Contacto</a></li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg text-primary mb-3">2. Datos que recopilamos</h2>
          <p>En el proceso de registro y uso de la plataforma se recogen los siguientes datos:</p>
          <ul className="mt-3 space-y-1 list-disc list-inside pl-2">
            <li>Nombre y apellidos</li>
            <li>Dirección de correo electrónico, teléfono y dirección postal</li>
            <li>Género y fecha de nacimiento</li>
            <li>Si estás bautizado y, en ese caso, la fe de bautismo (imagen o PDF) para verificar tu condición de cofrade</li>
            <li>Pedidos de la tienda y estado de la cuota (los datos de la tarjeta los gestiona Stripe; la Cofradía no los ve ni los guarda)</li>
            <li>Datos de navegación básicos mediante cookies técnicas de sesión</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg text-primary mb-3">3. Finalidad del tratamiento</h2>
          <p>Los datos recogidos se utilizan exclusivamente para:</p>
          <ul className="mt-3 space-y-1 list-disc list-inside pl-2">
            <li>Gestionar el alta y la cuenta del hermano en la Cofradía</li>
            <li>Verificar la condición de cofrade activo</li>
            <li>Enviar comunicaciones relacionadas con la actividad de la Cofradía</li>
            <li>Gestionar pedidos de la tienda y el pago de cuotas</li>
            <li>Coordinar la procesión mediante seguimiento GPS voluntario</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-lg text-primary mb-3">4. Base legal</h2>
          <p>
            El tratamiento se basa en la relación asociativa entre el hermano y la Cofradía
            (art. 6.1.b del RGPD) y, para las comunicaciones y el seguimiento GPS voluntario, en tu
            <strong className="text-primary/90"> consentimiento</strong> (art. 6.1.a).
          </p>
          <p className="mt-3">
            Pertenecer a una cofradía y la fe de bautismo revelan <strong className="text-primary/90">creencias
            religiosas</strong>, que son una categoría especial de datos. La Cofradía, como entidad religiosa
            sin ánimo de lucro, los trata solo respecto a sus miembros y sin comunicarlos fuera de ella sin tu
            consentimiento (art. 9.2.d del RGPD). La fe de bautismo se guarda en un almacenamiento privado al que
            solo acceden tú y la Junta de Gobierno, y se elimina cuando te das de baja.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-primary mb-3">5. Conservación de datos</h2>
          <p>
            Los datos se conservarán mientras el hermano mantenga su cuenta activa o hasta que
            solicite su baja. Una vez solicitada, los datos serán eliminados o anonimizados en un
            plazo máximo de 30 días, salvo obligación legal de conservación.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-primary mb-3">6. Cesión a terceros</h2>
          <p>
            Los datos <strong className="text-primary/90">no se ceden a terceros</strong> con fines comerciales.
            Únicamente se comparten con proveedores de servicios técnicos necesarios para el
            funcionamiento de la plataforma (Supabase para la base de datos y autenticación, Stripe
            para el procesamiento de pagos, Vercel para el alojamiento web), todos ellos con las
            garantías adecuadas conforme al RGPD. Algunos de estos proveedores pueden tratar datos fuera
            del Espacio Económico Europeo; en ese caso lo hacen al amparo de las cláusulas contractuales tipo
            de la Comisión Europea o del Marco de Privacidad de Datos UE-EE. UU.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg text-primary mb-3">7. Derechos del interesado</h2>
          <p>Puedes ejercer en cualquier momento los siguientes derechos:</p>
          <ul className="mt-3 space-y-1 list-disc list-inside pl-2">
            <li><strong className="text-primary/90">Acceso:</strong> conocer qué datos tenemos sobre ti</li>
            <li><strong className="text-primary/90">Rectificación:</strong> corregir datos inexactos</li>
            <li><strong className="text-primary/90">Supresión:</strong> solicitar la eliminación de tus datos</li>
            <li><strong className="text-primary/90">Oposición y limitación:</strong> oponerte al tratamiento o pedir que se limite</li>
            <li><strong className="text-primary/90">Retirar el consentimiento</strong> en cualquier momento, sin que afecte a lo tratado antes</li>
            <li><strong className="text-primary/90">Portabilidad:</strong> recibir tus datos en formato estructurado</li>
          </ul>
          <p className="mt-3">
            Para ejercer estos derechos, contacta a través de la{' '}
            <a href="/contacto" className="text-secondary underline underline-offset-2">sección Contacto</a>.
            También tienes derecho a presentar una reclamación ante la{' '}
            <strong className="text-primary/90">Agencia Española de Protección de Datos (AEPD)</strong> en{' '}
            <span className="text-primary/75">www.aepd.es</span>.
          </p>
        </section>

        <p className="text-xs text-primary/75 pt-4 border-t border-secondary/10">
          Última actualización: diciembre de 2026
        </p>
      </div>
    </div>
  );
}
