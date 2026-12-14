import { useTitulo } from '@/hooks/useTitulo';
import { SectionLabel, GoldenDivider } from '@/components/landing/Helpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Mail, Phone, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { CONTACTO } from '@/lib/contacto';
import { COFRADIA } from '@/config/cofradia';

export default function ContactoPage() {
  useTitulo("Contacto", "Escribe a la Cofradía Jesús Salvador de los Hombres de Montijo o ven a vernos a la parroquia de San Pedro Apóstol.");
  const [form, setForm] = useState({ nombre: '', email: '', mensaje: '' });

  const handleWhatsApp = () => {
    const texto = encodeURIComponent(
      `Hola, soy ${form.nombre || 'un interesado'}. ${form.mensaje || 'Me gustaría obtener más información sobre la hermandad.'}`
    );
    window.open(`https://wa.me/${CONTACTO.whatsapp}?text=${texto}`, '_blank', 'noopener');
  };

  const handleEmail = () => {
    const asunto = encodeURIComponent(`Contacto desde la web — Hermandad ${COFRADIA.siglas}`);
    const cuerpo = encodeURIComponent(`Nombre: ${form.nombre}\nEmail: ${form.email}\n\n${form.mensaje}`);
    window.location.href = `mailto:${CONTACTO.email}?subject=${asunto}&body=${cuerpo}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <SectionLabel>Hermandad de {COFRADIA.localidad}</SectionLabel>
      <h1 className="font-display text-5xl text-primary mt-1 mb-2">Contacto</h1>
      <p className="font-body text-sm text-primary/75 mb-2">
        Estamos aquí para ayudarte. Escríbenos y te responderemos lo antes posible.
      </p>
      <GoldenDivider className="justify-start" />

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Formulario */}
        <div>
          <p className="font-serif text-[10px] tracking-widest uppercase text-primary/75 mb-5">
            Escríbenos
          </p>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="contacto-1" className="text-[10px] uppercase tracking-widest text-primary/75">Tu nombre</Label>
              <Input id="contacto-1" className="rounded-none border-secondary/30 bg-background focus-visible:ring-secondary/40"
                value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contacto-2" className="text-[10px] uppercase tracking-widest text-primary/75">Tu email</Label>
              <Input id="contacto-2" type="email" className="rounded-none border-secondary/30 bg-background focus-visible:ring-secondary/40"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contacto-3" className="text-[10px] uppercase tracking-widest text-primary/75">Mensaje</Label>
              <textarea id="contacto-3"
                rows={4}
                aria-label="Mensaje de contacto"
                className="w-full px-3 py-2 text-sm font-body bg-background border border-secondary/30
                           text-primary placeholder:text-primary/75 focus:outline-none focus:ring-1 focus:ring-secondary/40 resize-none"
                value={form.mensaje}
                onChange={(e) => setForm({ ...form, mensaje: e.target.value })}
              />
            </div>
            <div className="flex gap-3 pt-2">
              {CONTACTO.email && <Button onClick={handleEmail}
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-none font-serif text-[10px] tracking-widest uppercase px-6 py-5 gap-2">
                <Mail size={12} /> Enviar email
              </Button>}
              {CONTACTO.whatsapp && <Button onClick={handleWhatsApp} variant="outline"
                className="border-secondary/40 text-secondary hover:bg-secondary/10 rounded-none font-serif text-[10px] tracking-widest uppercase px-6 py-5 gap-2">
                <MessageCircle size={12} /> WhatsApp
              </Button>}
            </div>
          </div>
        </div>

        {/* Info de contacto */}
        <div className="space-y-8">
          <p className="font-serif text-[10px] tracking-widest uppercase text-primary/75">Información</p>

          {[
            { icon: MapPin, label: 'Dirección', value: CONTACTO.direccion },
            { icon: Mail, label: 'Email', value: CONTACTO.email },
            { icon: Phone, label: 'Teléfono', value: CONTACTO.telefono },
          ].filter((d): d is typeof d & { value: string } => !!d.value).map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-4">
              <div className="size-8 border border-secondary/30 flex items-center justify-center text-secondary shrink-0 mt-0.5">
                <Icon size={14} />
              </div>
              <div>
                <p className="font-serif text-[10px] tracking-widest uppercase text-primary/75 mb-1">{label}</p>
                <p className="font-body text-sm text-primary/75 whitespace-pre-line">{value}</p>
              </div>
            </div>
          ))}

          <div className="mt-6 pt-6 border-t border-secondary/10">
            <p className="font-body text-xs text-primary/75 italic">
              También puedes pasarte por la sacristía los domingos tras la misa de 12h.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
