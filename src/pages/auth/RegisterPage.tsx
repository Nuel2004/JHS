import { useTitulo } from '@/hooks/useTitulo';
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { hermanoRepository } from "@/database/repositories";
import type { Genero } from "@/interfaces/Hermano";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionLabel } from "@/components/landing/Helpers";
import { cn } from "@/lib/utils";
import { Loader2, Paperclip, X } from "lucide-react";
import { COFRADIA } from '@/config/cofradia';

export default function RegisterPage() {
  useTitulo("Crear cuenta");
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [bautizado, setBautizado] = useState<boolean | null>(null);
    const [fotoBautismo, setFotoBautismo] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false);

    const [formData, setFormData] = useState({
        nombre: "",
        apellidos: "",
        email: "",
        password: "",
        telefono: "",
        direccion: "",
        fecha_nacimiento: "",
        genero: "" as "Mujer" | "Hombre" | "Otro" | "",
    });

    const set = (key: keyof typeof formData) =>
        (e: React.ChangeEvent<HTMLInputElement>) =>
            setFormData(prev => ({ ...prev, [key]: e.target.value }));

    const handleBautizadoChange = (val: boolean) => {
        setBautizado(val);
        if (!val) setFotoBautismo(null);
    };

    const handleSubmit = async (e: { preventDefault(): void }) => {
        e.preventDefault();
        if (!formData.genero) { toast.error("Selecciona un género"); return; }
        if (bautizado === null) { toast.error("Indica si estás bautizado"); return; }
        if (bautizado && !fotoBautismo) { toast.error("Adjunta una fotografía de tu fe de bautismo"); return; }
        if (!aceptaPrivacidad) { toast.error("Debes aceptar la política de privacidad"); return; }

        const camposTexto = [
            [formData.nombre.trim(), 'El nombre es obligatorio'],
            [formData.apellidos.trim(), 'Los apellidos son obligatorios'],
            [formData.email.trim(), 'El email es obligatorio'],
            [formData.telefono.trim(), 'El teléfono es obligatorio'],
            [formData.direccion.trim(), 'La dirección es obligatoria'],
            [formData.fecha_nacimiento.trim(), 'La fecha de nacimiento es obligatoria'],
            [formData.password, 'La contraseña es obligatoria'],
        ] as const;
        for (const [valor, mensaje] of camposTexto) {
            if (!valor) { toast.error(mensaje); return; }
        }

        setLoading(true);

        const resultado = await hermanoRepository.registrar({
            ...formData,
            genero: formData.genero as "Mujer" | "Hombre" | "Otro",
            bautizado,
            foto_bautismo: fotoBautismo,
            quiere_ser_hermano: true,
        });

        if (resultado.success) {
            toast.success("¡Cuenta creada correctamente!");
            navigate("/login");
        } else {
            toast.error(resultado.error || "Error al registrar");
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center py-8 md:py-12 px-4 sm:px-6">
            <Link
                to="/"
                className="font-serif text-[10px] tracking-widest text-secondary uppercase mb-8 hover:text-secondary/70 transition-colors"
            >
                ← Volver al inicio
            </Link>

            <Card className="w-full max-w-2xl bg-muted/30 border-secondary/20 rounded-none shadow-none">
                <CardHeader className="text-center border-b border-secondary/10 pb-8">
                    <div className="flex justify-center">
                        <SectionLabel>Nuevo Miembro</SectionLabel>
                    </div>
                    <CardTitle role="heading" aria-level={1} className="font-display text-3xl text-primary mt-2">
                        Crea tu cuenta
                    </CardTitle>
                </CardHeader>

                <CardContent className="pt-8">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Datos personales */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="registro-1" className="text-[10px] uppercase tracking-widest text-primary/75">Nombre *</Label>
                                <Input id="registro-1" required className="bg-background border-secondary/30 rounded-none" value={formData.nombre} onChange={set("nombre")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registro-2" className="text-[10px] uppercase tracking-widest text-primary/75">Apellidos *</Label>
                                <Input id="registro-2" required className="bg-background border-secondary/30 rounded-none" value={formData.apellidos} onChange={set("apellidos")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registro-3" className="text-[10px] uppercase tracking-widest text-primary/75">Género *</Label>
                                <Select onValueChange={v => setFormData(prev => ({ ...prev, genero: v as Genero }))}>
                                    <SelectTrigger id="registro-3" className="w-full bg-white border-secondary/30 rounded-none h-10">
                                        <SelectValue placeholder="Seleccionar..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Mujer">Mujer</SelectItem>
                                        <SelectItem value="Hombre">Hombre</SelectItem>
                                        <SelectItem value="Otro">Otro</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registro-4" className="text-[10px] uppercase tracking-widest text-primary/75">Fecha de nacimiento *</Label>
                                <Input id="registro-4" required type="date" className="bg-background border-secondary/30 rounded-none" value={formData.fecha_nacimiento} onChange={set("fecha_nacimiento")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registro-5" className="text-[10px] uppercase tracking-widest text-primary/75">Email *</Label>
                                <Input id="registro-5" required type="email" autoComplete="email" className="bg-background border-secondary/30 rounded-none" value={formData.email} onChange={set("email")} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="registro-6" className="text-[10px] uppercase tracking-widest text-primary/75">Teléfono *</Label>
                                <Input id="registro-6" required type="tel" className="bg-background border-secondary/30 rounded-none" value={formData.telefono} onChange={set("telefono")} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="registro-7" className="text-[10px] uppercase tracking-widest text-primary/75">Dirección *</Label>
                            <Input id="registro-7" required className="bg-background border-secondary/30 rounded-none" placeholder={`Calle, número, ${COFRADIA.localidad}...`} value={formData.direccion} onChange={set("direccion")} />
                        </div>

                        {/* Bautizado */}
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase tracking-widest text-primary/75">¿Estás bautizado? *</Label>
                            <div className="grid grid-cols-2 gap-3">
                                {([true, false] as const).map((val) => (
                                    <button
                                        key={String(val)}
                                        type="button"
                                        onClick={() => handleBautizadoChange(val)}
                                        className={cn(
                                            "p-3 border cursor-pointer transition-all select-none text-center w-full",
                                            bautizado === val
                                                ? "border-secondary bg-secondary/5"
                                                : "border-secondary/20 hover:border-secondary/40"
                                        )}
                                    >
                                        <p className="font-serif text-primary text-sm">{val ? "Sí" : "No"}</p>
                                    </button>
                                ))}
                            </div>
                            {bautizado === false && (
                                <p className="font-body text-sm text-primary/80 border-l-2 border-secondary pl-3">
                                    Puedes crear la cuenta igualmente y comprar la palma en la tienda. Para hacerte
                                    hermano cofrade y pagar la cuota hace falta estar bautizado.
                                </p>
                            )}

                            {/* Input foto bautismo — solo visible si bautizado = true */}
                            {bautizado === true && (
                                <div className="mt-3 border border-dashed border-secondary/30 p-4 bg-secondary/3">
                                    <p className="font-body text-[10px] uppercase tracking-widest text-primary/75 mb-2">
                                        Fe de bautismo *
                                    </p>
                                    <p className="font-body text-[11px] text-primary/75 mb-3">
                                        Adjunta una fotografía o escaneo de tu fe de bautismo para que podamos verificarla.
                                    </p>

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*,.pdf"
                                        className="hidden"
                                        aria-label="Subir fotografía o escaneo de fe de bautismo"
                                        onChange={(e) => setFotoBautismo(e.target.files?.[0] ?? null)}
                                    />

                                    {fotoBautismo ? (
                                        <div className="flex items-center gap-2">
                                            <Paperclip size={12} className="text-secondary shrink-0" />
                                            <span className="font-body text-xs text-primary/75 truncate flex-1">
                                                {fotoBautismo.name}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => { setFotoBautismo(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                                                className="text-primary/75 hover:text-red-500 transition-colors"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex items-center gap-2 border border-secondary/30 px-3 py-2 font-body text-[10px] tracking-widest uppercase text-secondary hover:bg-secondary/5 transition-colors"
                                        >
                                            <Paperclip size={11} />
                                            Seleccionar archivo
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="registro-8" className="text-[10px] uppercase tracking-widest text-primary/75">Contraseña *</Label>
                            <Input id="registro-8" required type="password" autoComplete="new-password" minLength={8} className="bg-background border-secondary/30 rounded-none" value={formData.password} onChange={set("password")} />
                            <p className="text-[10px] text-primary/75">Mínimo 8 caracteres</p>
                        </div>

                        <label className="flex items-start gap-3 cursor-pointer font-body text-[11px] leading-relaxed text-primary/75">
                            <input
                                type="checkbox"
                                required
                                checked={aceptaPrivacidad}
                                onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                                className="mt-0.5 size-4 accent-[var(--color-secondary)] shrink-0"
                            />
                            <span>
                                He leído y acepto la{" "}
                                <Link to="/privacidad" target="_blank" className="text-secondary underline underline-offset-2">política de privacidad</Link>.
                                Entiendo que mis datos de hermano y la fe de bautismo revelan creencias religiosas y
                                que la Cofradía solo los usará para gestionar mi pertenencia a ella.
                            </span>
                        </label>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-none py-6 uppercase tracking-widest font-serif text-xs"
                        >
                            {loading ? <Loader2 size={14} className="animate-spin" /> : "Finalizar Registro"}
                        </Button>

                        <p className="text-center font-body text-[11px] text-primary/75">
                            ¿Ya tienes cuenta?{" "}
                            <Link to="/login" className="text-secondary underline underline-offset-2">Inicia sesión</Link>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
